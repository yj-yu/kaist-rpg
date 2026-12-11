# Continuous Daejeon development with 12 Codex workers

This runner launches twelve real independent Codex CLI processes, one per Git
worktree and neighborhood group. It does not run on GitHub merely by being
committed. Start it on a trusted WSL/Linux machine with sufficient RAM, disk,
network access and a signed-in Codex CLI. Usage limits or API charges apply.

## Setup

Install Git, Python 3, Node.js and the official Codex CLI (if not installed).
Sign in using `codex login`, and verify `codex exec --help`. Ensure Git
push access to yj-yu/kaist-rpg using normal Git credentials; never put secrets
in the repo. Use a fresh checkout if possible:

```bash
git clone https://github.com/yj-yu/kaist-rpg.git
cd kaist-rpg
git fetch origin daejeon/city-chunk-import
git switch --track origin/daejeon/city-chunk-import
mkdir -p "$HOME/kaist-reference-maps"
git clone --depth 1 https://github.com/yj-yu/gwanak-rpg.git "$HOME/kaist-reference-maps/gwanak-rpg"
git clone https://github.com/yj-yu/koreaworld-rpg.git "$HOME/kaist-reference-maps/koreaworld-rpg"
git -C "$HOME/kaist-reference-maps/koreaworld-rpg" checkout --detach 1bead1e4679fa0e8941d913acea26faf318873a3
python3 tools/run_daejeon_codex.py --dry-run
```

## Start and monitor

```bash
python3 tools/run_daejeon_codex.py --push
```

To stop at a specific time, append `--until 2026-12-12T15:00:00+09:00`
(change the date if already passed). To keep running after detaching the
terminal, run inside an existing tmux session, or use:

```bash
mkdir -p "$HOME/kaist-codex-daejeon"
nohup python3 tools/run_daejeon_codex.py --push > "$HOME/kaist-codex-daejeon/supervisor.log" 2>&1 < /dev/null &
tail -f "$HOME/kaist-codex-daejeon/events.jsonl"
```

This is an alternative to the foreground command, not a second supervisor.
The machine must stay on; WSL must remain running. Each successful productive
turn is followed immediately by a new turn. Empty/error turns back off up to
five minutes to avoid burning quota. Each turn is bounded to 45 minutes by
default. Incomplete edits are kept for inspection, never discarded.
Stop safely using `touch "$HOME/kaist-codex-daejeon/STOP"`.
After all processes exit and dirty worktrees are reviewed, remove STOP to resume.
Logs and agent traces are private local files; inspect for sensitive content
before sharing.

## Coordination and limits

Each worker owns only content/tools/tests/docs under
`daejeon/zones/<zone-id>/` and pushes only its dedicated
`codex/daejeon-<zone-id>` branch. All workers share a starting commit but
have separate working directories. Git metadata writes are serialized.
The supervisor rejects unrelated files, unexpected Git history changes,
invalid syntax and oversized assets. It runs available importer and
zone Python tests before committing. These checks are not full gameplay CI.
Agent-generated changes still need review; do not run against sensitive
files or credentials, and do not use unrestricted sandbox mode.

The shared runtime renderer, city manifest, municipal boundary/ownership,
road joins and deployment require a separate integration pass through PR #62
or its successor. Workers must emit evidence and zone-local adapters; they
must not compete for the same shared files. Review and merge worker branches
only after validating their provenance and data redistribution licenses.
No automatic merge or push to main is performed. Existing branches are
resumed rather than overwritten; manually review/rebase them when their
base changes. The twelve neighborhood groups are work assignments, not
official administrative polygons or guaranteed city coverage.

There is no guarantee all 12 model calls can execute simultaneously under
account concurrency limits or that any city-wide completion deadline will
be met. The official CLI uses workspace-write sandbox and no interactive
approval prompts; network access within the agent may be restricted.
Local reference repositories supply source material without granting agents
unrestricted network access. The supervisor is a local development helper,
not an isolation boundary against malicious code.
