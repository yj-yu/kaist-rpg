#!/usr/bin/env bash
# Leave the action definitions in the checkout so their post-job hooks can run.
set -euo pipefail
site="${RUNNER_TEMP:?}/kaist-pages"
mkdir "$site"
tar -C "${GITHUB_WORKSPACE:?}" -cf - \
    --exclude='./.git' --exclude='./.github' --exclude='./.daejeon-build' \
    --exclude='./server' --exclude='./tests' --exclude='./tools' --exclude='./docs' \
    --exclude='./data' --exclude='./HANDOFF.md' --exclude='./CLAUDE.md' . \
    | tar -C "$site" -xf -
