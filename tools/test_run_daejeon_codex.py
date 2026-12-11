"""Supervisor tests: no Codex login, network or model calls required."""
import concurrent.futures
import subprocess
import tempfile
import threading
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch
import run_daejeon_codex as runner

class SupervisorTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root=Path(self.temp.name)
        self.repo=self.root/"repo"
        self.repo.mkdir()
        def git(*args):
            subprocess.run(["git","-C",str(self.repo),*args],check=True,
                           stdout=subprocess.DEVNULL)
        git("init","-b","main")
        git("config","user.email","fixture@example.test")
        git("config","user.name","Test Fixture")
        (self.repo/"README").write_text("base")
        git("add","README")
        git("commit","-m","base")
        self.state=self.root/"state"
        self.state.mkdir()
        (self.state/"worktrees").mkdir()
        runner.STOP.clear()
        self.addCleanup(runner.STOP.clear)

    def test_12_distinct_worktrees_and_simultaneous_worker_turns(self):
        self.assertEqual(len(runner.ZONES),12)
        jobs=[(z,a,*runner.prepare(self.repo,self.state,z,"main")) for z,a in runner.ZONES]
        self.assertEqual(len({str(w) for _,_,w,_ in jobs}),12)
        self.assertEqual(len({b for _,_,_,b in jobs}),12)
        barrier=threading.Barrier(12,timeout=30)
        def fake_agent(worktree,command,prompt,output,deadline,stop_file,turn_seconds):
            zone=worktree.name
            barrier.wait()
            p=worktree/runner.owned(zone)[0]/"fixture.json"
            p.parent.mkdir(parents=True,exist_ok=True)
            p.write_text('{"fixture":true}')
            # Each agent finishes one valid slice; stop all after the barrier.
            barrier.wait()
            runner.STOP.set()
            return 0
        args=SimpleNamespace(model=None,deadline=None,refs=self.root,push=False,turn_minutes=1)
        with patch.object(runner,"run_agent",side_effect=fake_agent):
            with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
                results=[pool.submit(runner.worker,self.state,z,a,w,b,args) for z,a,w,b in jobs]
                self.assertTrue(all(f.result(timeout=90) for f in results))
        for z,_,w,b in jobs:
            self.assertEqual(runner.git(w,"rev-list","--count","main..HEAD"),"1")
            self.assertEqual(runner.changed(w),[])
            self.assertTrue((w/runner.owned(z)[0]/"fixture.json").is_file())
            self.assertEqual(runner.git(w,"branch","--show-current"),b)
        self.assertEqual(runner.git(self.repo,"rev-list","--count","main"),"1")

    def test_scope_rejects_shared_and_other_zone_files(self):
        z=runner.ZONES[0][0]
        with self.assertRaises(RuntimeError):
            runner.check_scope(self.repo,z,["world.js"])
        with self.assertRaises(RuntimeError):
            runner.check_scope(self.repo,z,[runner.owned(runner.ZONES[1][0])[0]+"map.json"])
        runner.check_scope(self.repo,z,[runner.owned(z)[0]+"map.json"])

if __name__=="__main__":
    unittest.main()
