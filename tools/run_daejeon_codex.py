#!/usr/bin/env python3
"""Run 12 independent Codex CLI workers in isolated Daejeon Git worktrees.

Start on a trusted local Linux/WSL machine with Git, Python 3 and authenticated
Codex CLI. No CI runner or remote execution is started by checking in this file.
"""
import argparse
import ast
import concurrent.futures
import datetime as dt
import json
import os
from pathlib import Path
import shutil
import signal
import subprocess
import threading
import time

ZONES = [
    ("01-yuseong", "Yuseong center, Bongmyeong, Gung/Eoeun edge; preserve surveyed KAIST assets"),
    ("02-noeun", "Noeun, Jijok, Banseok, Jukdong"),
    ("03-daedeok-research", "Doryong, Sinseong, Jangdong, Daedeok research and Expo"),
    ("04-techno", "Gwanpyeong, Jeonmin, Munji, Techno Valley"),
    ("05-dunsan", "Dunsan, Tanbang, City Hall, government complex"),
    ("06-wolpyeong", "Wolpyeong, Galma, Mannyeon, Gapcheon banks"),
    ("07-doan", "Doan, Gwanjeo, Wonsinheung, Gasoowon"),
    ("08-old-center", "Daeheung, Eunhaeng, Seonhwa, Seongsimdang"),
    ("09-station", "Daejeon Station, Jungang Market, Soje, In-dong"),
    ("10-east", "Yongjeon, Gayang, Jangdae east-side connections"),
    ("11-daedeok", "Songchon, Jungni, Ojeong, Sintanjin and northern Daedeok"),
    ("12-south-fringe", "Southern Jung-gu, Dong-gu and uncovered municipal outskirts"),
]
STOP = threading.Event()
PRINT_LOCK = threading.Lock()
GIT_LOCK = threading.Lock()

def git(cwd, *args, capture=True):
    return subprocess.check_output(["git", "-C", str(cwd), *args], text=True).strip() if capture else subprocess.run(
        ["git", "-C", str(cwd), *args], check=True)

def log(root, zone, event, **fields):
    record = {"time": dt.datetime.now(dt.timezone.utc).isoformat(), "zone": zone, "event": event, **fields}
    with PRINT_LOCK:
        print(json.dumps(record, ensure_ascii=False), flush=True)
        with (root/"events.jsonl").open("a", encoding="utf-8") as f:
            f.write(json.dumps(record, ensure_ascii=False)+"\n")

def owned(zone):
    return tuple(f"{p}/daejeon/zones/{zone}/" for p in ("content", "tools", "tests", "docs"))

def changed(worktree):
    raw = subprocess.check_output(["git","-C",str(worktree),"status","--porcelain=v1","-z","--no-renames","--untracked-files=all"])
    return [os.fsdecode(s[3:]) for s in raw.split(b"\0") if s]

def check_scope(worktree, zone, paths):
    for name in paths:
        if not name.startswith(owned(zone)):
            raise RuntimeError("Out-of-scope change; inspect manually: "+name)
        path = worktree/name
        if path.is_symlink():
            raise RuntimeError("Symlink changes require review: "+name)
        if path.is_file() and path.stat().st_size > 10*1024*1024:
            raise RuntimeError("Oversized file requires review: "+name)

def validate(worktree, zone, paths):
    check_scope(worktree, zone, paths)
    for name in paths:
        path = worktree/name
        if not path.is_file():
            continue
        if path.suffix == ".py":
            ast.parse(path.read_text(encoding="utf-8"), filename=name)
        elif path.suffix == ".json":
            json.loads(path.read_text(encoding="utf-8"))
        elif path.suffix in (".js",".mjs",".cjs"):
            subprocess.run(["node","--check",str(path)],check=True,cwd=worktree)
    git(worktree,"diff","--check")
    # Existing source decoder tests remain mandatory when present.
    if (worktree/"tools/test_import_daejeon_chunks.py").exists():
        subprocess.run(["python3","-m","unittest","discover","-s","tools","-p","test_import_daejeon_chunks.py"],cwd=worktree,check=True)
    tests = worktree/f"tests/daejeon/zones/{zone}"
    if tests.exists() and any(tests.glob("test_*.py")):
        subprocess.run(["python3","-m","unittest","discover","-s",str(tests)],cwd=worktree,check=True)

def prompt(zone, area, refs):
    return f"""You are one of 12 independent KAIST RPG Daejeon engineering workers.
Your sole assigned geographic area is {area}. Zone ID: {zone}.
Read the repository and its instructions, current city importer, actual map source,
and reference projects at {refs}. Never claim a survey or test you did not perform.
Work on the next unfinished, independently useful implementation slice, not a plan.
Use actual VWorld/Overture/OSM geometry, official roads and DEM where available.
Follow KoreaWorld 500m streaming and LOD principles and Gwanak streetscape conventions.
Preserve the existing campus, Gung/Eoeun, save IDs and gameplay. Avoid fake geometry
and fake storefront names; label inferred heights/materials and record provenance.
Only edit these directories: {', '.join(owned(zone))}.
Shared runtime files are reserved for integration review: if integration is needed,
provide an executable zone adapter and a precise integration contract in your zone.
Do not edit other zones, commit, push, switch branches, install software, or bypass
sandbox restrictions. The supervisor handles commits and pushes after validation.
Use local reference data; if external data is inaccessible, implement and test
the import/adapter/audit path and explicitly document the limitation.
Read your zone's prior work and git log. Run focused tests and record actual commands,
results, remaining work and a reproducible next step in docs/daejeon/zones/{zone}/STATUS.md.
Do not repeatedly rewrite unchanged status. If genuinely complete or blocked, stop
without changing files and explain why. Keep each productive iteration small and
testable; finish after one slice so the supervisor can commit and invoke the next.
"""

def prepare(repo, root, zone, base):
    path = root/"worktrees"/zone
    branch = "codex/daejeon-"+zone
    if path.exists():
        if git(path,"branch","--show-current") != branch:
            raise RuntimeError("Wrong existing worktree branch: "+str(path))
    else:
        local = subprocess.run(["git","-C",str(repo),"show-ref","--verify","--quiet","refs/heads/"+branch]).returncode == 0
        remote = subprocess.run(["git","-C",str(repo),"show-ref","--verify","--quiet","refs/remotes/origin/"+branch]).returncode == 0
        if local:
            git(repo,"worktree","add",str(path),branch,capture=False)
        else:
            git(repo,"worktree","add","-b",branch,str(path),"origin/"+branch if remote else base,capture=False)
    if changed(path):
        raise RuntimeError("Dirty worktree; preserve and review it: "+str(path))
    return path,branch

def push(path, branch):
    # Serialize writes to shared Git metadata. Never force push or target main.
    with GIT_LOCK:
        git(path,"push","origin",f"HEAD:refs/heads/{branch}",capture=False)

def run_agent(worktree, command, text, output, deadline, stop_file, turn_seconds):
    with output.open("ab") as f:
        child = subprocess.Popen(command+[text],cwd=worktree,stdin=subprocess.DEVNULL,
                                 stdout=f,stderr=subprocess.STDOUT,start_new_session=True)
        until = min(time.monotonic()+turn_seconds, time.monotonic()+max(0, deadline-time.time())) if deadline else time.monotonic()+turn_seconds
        try:
            while child.poll() is None:
                if STOP.is_set() or stop_file.exists() or time.monotonic() >= until:
                    os.killpg(child.pid,signal.SIGTERM)
                    try:
                        child.wait(timeout=10)
                    except subprocess.TimeoutExpired:
                        os.killpg(child.pid,signal.SIGKILL)
                        child.wait()
                    return None
                time.sleep(2)
            return child.returncode
        finally:
            if child.poll() is None:
                os.killpg(child.pid,signal.SIGKILL)
                child.wait()

def worker(root, zone, area, worktree, branch, args):
    stop_file = root/"STOP"
    command = ["codex","exec","--json","--sandbox","workspace-write","--ask-for-approval","never"]
    if args.model:
        command += ["--model",args.model]
    delay = 15
    iteration = 0
    try:
        if args.push:
            push(worktree,branch)
        while not STOP.is_set() and not stop_file.exists() and (not args.deadline or time.time() < args.deadline):
            iteration += 1
            head = git(worktree,"rev-parse","HEAD")
            output = root/"logs"/zone/f"{time.time_ns()}.jsonl"
            output.parent.mkdir(parents=True,exist_ok=True)
            log(root,zone,"agent-start",iteration=iteration,head=head,trace=str(output))
            code = run_agent(worktree,command,prompt(zone,area,args.refs),output,args.deadline,stop_file,args.turn_minutes*60)
            if git(worktree,"rev-parse","HEAD") != head or git(worktree,"branch","--show-current") != branch:
                raise RuntimeError("Agent changed Git history/branch; review manually")
            paths = changed(worktree)
            if code != 0 and paths:
                raise RuntimeError("Interrupted or failed agent left changes; retained for review")
            if code == 0 and paths:
                validate(worktree,zone,paths)
                with GIT_LOCK:
                    git(worktree,"add","-A","--",*paths,capture=False)
                    git(worktree,"diff","--cached","--check")
                    git(worktree,"commit","-m",f"daejeon({zone}): verified iteration {iteration}",capture=False)
                if args.push:
                    push(worktree,branch)
                log(root,zone,"commit",sha=git(worktree,"rev-parse","HEAD"),files=paths,pushed=args.push)
                delay = 15
                continue  # no scheduled wait following productive work
            if code is None and (STOP.is_set() or stop_file.exists() or (args.deadline and time.time() >= args.deadline)):
                break
            log(root,zone,"idle-or-error",exit=code,retry_seconds=delay)
            # Back off when quota, failures or lack of productive work prevent progress.
            end=time.monotonic()+delay
            while time.monotonic()<end and not STOP.is_set() and not stop_file.exists():
                time.sleep(1)
            delay=min(delay*2,300)
    except Exception as e:
        log(root,zone,"blocked",error=str(e))
        return False
    log(root,zone,"stopped")
    return True

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--repo",type=Path,default=Path.cwd())
    p.add_argument("--state",type=Path,default=Path.home()/"kaist-codex-daejeon")
    p.add_argument("--base",default="origin/daejeon/city-chunk-import")
    p.add_argument("--refs",type=Path,default=Path.home()/"kaist-reference-maps")
    p.add_argument("--model")
    p.add_argument("--turn-minutes",type=int,default=45)
    p.add_argument("--until",help="ISO-8601 timestamp including timezone; omitted means until STOP")
    p.add_argument("--push",action="store_true",help="Push only 12 dedicated worker branches; no merge")
    p.add_argument("--dry-run",action="store_true")
    args=p.parse_args()
    if args.turn_minutes < 1:
        p.error("--turn-minutes must be positive")
    args.deadline=None
    if args.until:
        end=dt.datetime.fromisoformat(args.until)
        if end.tzinfo is None:
            p.error("--until must include timezone")
        args.deadline=end.timestamp()
        if args.deadline <= time.time() and not args.dry_run:
            p.error("--until is in the past")
    if args.dry_run:
        print(json.dumps([{"zone":z,"area":a,"branch":"codex/daejeon-"+z,"owned":owned(z)} for z,a in ZONES],ensure_ascii=False,indent=2))
        return 0
    if os.name != "posix":
        p.error("Run inside WSL/Linux")
    for exe in ("git","codex","python3","node"):
        if not shutil.which(exe):
            p.error(f"Missing executable: {exe}")
    repo=args.repo.resolve()
    root=args.state.resolve()
    if root == repo or repo in root.parents:
        p.error("--state must be outside the primary checkout")
    root.mkdir(parents=True,exist_ok=True)
    (root/"worktrees").mkdir(exist_ok=True)
    if (root/"STOP").exists():
        p.error("STOP exists; remove it explicitly to resume")
    import fcntl
    lock=(root/"supervisor.lock").open("a")
    try:
        fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
    except BlockingIOError:
        p.error("Another supervisor already owns this state directory")
    signal.signal(signal.SIGINT,lambda *_:STOP.set())
    signal.signal(signal.SIGTERM,lambda *_:STOP.set())
    git(repo,"fetch","origin","--prune",capture=False)
    base=git(repo,"rev-parse",args.base)
    jobs=[(z,a,*prepare(repo,root,z,base)) for z,a in ZONES]
    log(root,"supervisor","start",workers=len(jobs),base=base)
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
        results=[pool.submit(worker,root,z,a,w,b,args) for z,a,w,b in jobs]
        success=all([f.result() for f in results])
    log(root,"supervisor","exit",success=success)
    return 0 if success else 1

if __name__=="__main__":
    raise SystemExit(main())
