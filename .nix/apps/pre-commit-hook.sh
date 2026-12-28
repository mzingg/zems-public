#!/usr/bin/env bash
# Auto-format staged files with treefmt (the single formatter — Java included),
# then run the commitGate profile (checkstyle, PMD, tests) when Java/frontend
# files are staged. Installed by flake.nix's shellHook as a symlink at
# .git/hooks/pre-commit. Edits here apply on the next `nix develop` entry.
#
# Default output is a compact checklist; tool output is captured and only
# replayed when a step fails. Set PRE_COMMIT_VERBOSE=1 to stream tool output
# live instead.
#
# Bypass with `git commit --no-verify` when the failure is genuinely
# unrelated to the staged change.

set -e

VERBOSE=${PRE_COMMIT_VERBOSE:-0}

run_step() {
  local label="$1"
  shift
  if [ "$VERBOSE" = "1" ]; then
    if "$@"; then
      printf '  [ OK ] %s\n' "$label"
    else
      local rc=$?
      printf '  [FAIL] %s\n' "$label"
      return $rc
    fi
  else
    local log rc
    log=$(mktemp)
    if "$@" >"$log" 2>&1; then
      printf '  [ OK ] %s\n' "$label"
      rm -f "$log"
    else
      rc=$?
      printf '  [FAIL] %s\n' "$label"
      echo
      echo "--- $label output ---"
      cat "$log"
      echo "--- end $label output ---"
      rm -f "$log"
      return $rc
    fi
  fi
}

# 1. Collect currently staged files. --no-renames matters: git's default rename
#    detection reports a moved file as a rename (R), which --diff-filter=ACM
#    drops, so a pure `git mv` (an issue promotion to delivered/) reached none
#    of the steps below, the issue-tracker lint included. Without detection the
#    move is a delete plus an add, and the new path is listed.
STAGED_FILES=$(git diff --cached --name-only --no-renames --diff-filter=ACM)
if [ -z "$STAGED_FILES" ]; then exit 0; fi

REPO_ROOT=$(git rev-parse --show-toplevel)

echo "Pre-commit checks:"

# 1b. Refuse generated/build output. .gitignore already covers these, so reaching
#     here means someone forced the add (git add -f) — which is how junk actually
#     lands in a repo that is otherwise clean.
STAGED_JUNK=$(echo "$STAGED_FILES" | grep -E '(^|/)(target|node_modules|dist)/|\.flattened-pom\.xml$|\.log$|^result(-|$)' || true)
if [ -n "$STAGED_JUNK" ]; then
  echo "  [FAIL] no generated files staged"
  echo
  echo "These are build output and must not be committed:"
  echo "$STAGED_JUNK" | sed 's/^/  /'
  echo
  echo "Unstage them with 'git restore --staged <file>'."
  exit 1
fi
echo "  [ OK ] no generated files staged"

# 2. Format ALL staged files with treefmt — the single formatter, Java included.
#    The pinned formatter version is printed on every run (Playwright-style).
echo "  formatter: $(prettier-banner)"
step_treefmt() { echo "$STAGED_FILES" | xargs treefmt --; }
run_step "treefmt" step_treefmt

# 2b. Refuse unwanted style in new or changed lines of public texts. The public mirror
#     has this hook but not the checker.
if [ -f "$REPO_ROOT/80_ops/prose_style/check.py" ]; then
  step_prose_style() {
    cd "$REPO_ROOT" && echo "$STAGED_FILES" |
      xargs -d '\n' python3 80_ops/prose_style/check.py --changed --public
  }
  if ! run_step "prose style" step_prose_style; then
    echo
    echo "Fix the sentences above by hand, or run"
    echo "  python3 80_ops/prose_style/fix.py --changed <file>"
    echo "Rerun with 'git commit --no-verify' only if the failure is unrelated."
    exit 1
  fi
fi

# 3. Run the commitGate profile from the root when Java or frontend files
#    are staged. The profile bundles checkstyle, PMD, and npm run lint, then
#    tests via the verify lifecycle (formatting already ran in step 2).
#    `-fae` (--fail-at-end) keeps the reactor going through independent
#    modules after a failure so a single commit attempt surfaces every
#    gate violation at once, instead of forcing fix-retry-fix iterations.
#    `-T 1C` runs reactor modules in parallel (~1 thread per CPU core)
#    on top of surefire's in-module test parallelism.
STAGED_JAVA=$(echo "$STAGED_FILES" | grep '\.java$' || true)
STAGED_FRONTEND=$(echo "$STAGED_FILES" | grep -E '\.(ts|tsx|js|jsx|cjs|mjs)$|(^|/)package(-lock)?\.json$' || true)
if [ -n "$STAGED_JAVA" ] || [ -n "$STAGED_FRONTEND" ]; then
  step_commitgate() {
    cd "$REPO_ROOT" && mvn -B -T 1C -fae -PcommitGate verify
  }
  if ! run_step "commitGate verify" step_commitgate; then
    echo
    echo "Pre-commit verification failed."
    echo "Fix the violations above, or rerun with 'git commit --no-verify' to bypass."
    echo "Re-run the commit with PRE_COMMIT_VERBOSE=1 to stream tool output live."
    exit 1
  fi
fi

# 3b. Lint the issue tracker when issue or story files are staged. lint_issue.py is a
#     standalone stdlib script (no external deps) that exits non-zero on any
#     error-severity finding; rules are documented in
#     .claude/skills/issue-tracker/references/lint-rules.md.
#     It deliberately lints the whole 95_changes/ tree rather than just the
#     staged files, because the cross-reference rules (dependency resolution,
#     cycles, delivered-depends-on-undelivered) need the full issue graph.
STAGED_TRACKER_FILES=$(echo "$STAGED_FILES" | grep -E '^95_changes/.*\.(issue|story)\.md$' || true)
if [ -n "$STAGED_TRACKER_FILES" ]; then
  step_issue_lint() {
    cd "$REPO_ROOT" && python3 .claude/skills/issue-tracker/scripts/lint_issue.py 95_changes/
  }
  if ! run_step "issue-tracker lint" step_issue_lint; then
    echo
    echo "Pre-commit verification failed."
    echo "Fix the issue-file violations above, or rerun with 'git commit --no-verify' to bypass."
    exit 1
  fi
fi

# 3c. Run the tracker-script unittests when a script under
#     .claude/skills/issue-tracker/scripts/ is staged.
STAGED_TRACKER_SCRIPTS=$(echo "$STAGED_FILES" | grep -E '^\.claude/skills/issue-tracker/scripts/.*\.py$' || true)
if [ -n "$STAGED_TRACKER_SCRIPTS" ]; then
  step_tracker_script_tests() {
    cd "$REPO_ROOT" && python3 -m unittest discover -s .claude/skills/issue-tracker/scripts -p 'test_*.py'
  }
  if ! run_step "issue-tracker script tests" step_tracker_script_tests; then
    echo
    echo "Pre-commit verification failed."
    echo "Fix the failing tracker-script tests above, or rerun with 'git commit --no-verify' to bypass."
    exit 1
  fi
fi

# 3d. Run the token-ledger unittests when a script under 80_ops/token_ledger/ is
#     staged. ledger.jsonl alone does not trigger them, so a retro commit stays fast.
STAGED_LEDGER_SCRIPTS=$(echo "$STAGED_FILES" | grep -E '^80_ops/token_ledger/.*\.py$' || true)
if [ -n "$STAGED_LEDGER_SCRIPTS" ]; then
  step_token_ledger_tests() {
    cd "$REPO_ROOT" && python3 -m unittest discover -s 80_ops/token_ledger -p 'test_*.py'
  }
  if ! run_step "token-ledger tests" step_token_ledger_tests; then
    echo
    echo "Pre-commit verification failed."
    echo "Fix the failing token-ledger tests above, or rerun with 'git commit --no-verify' to bypass."
    exit 1
  fi
fi

# 3e. Run the prose-style unittests when a script or a TOML file under
#     80_ops/prose_style/ is staged.
STAGED_PROSE_STYLE=$(echo "$STAGED_FILES" | grep -E '^80_ops/prose_style/.*\.(py|toml)$' || true)
if [ -n "$STAGED_PROSE_STYLE" ]; then
  step_prose_style_tests() {
    cd "$REPO_ROOT" && python3 -m unittest discover -s 80_ops/prose_style -p 'test_*.py'
  }
  if ! run_step "prose-style tests" step_prose_style_tests; then
    echo
    echo "Pre-commit verification failed."
    echo "Fix the failing prose-style tests above, or rerun with 'git commit --no-verify' to bypass."
    exit 1
  fi
fi

# 3f. Run the promote unittests when a script under 80_ops/promote/ is staged.
STAGED_PROMOTE_SCRIPTS=$(echo "$STAGED_FILES" | grep -E '^80_ops/promote/.*\.py$' || true)
if [ -n "$STAGED_PROMOTE_SCRIPTS" ]; then
  step_promote_tests() {
    cd "$REPO_ROOT" && python3 -m unittest discover -s 80_ops/promote -p 'test_*.py'
  }
  if ! run_step "promote tests" step_promote_tests; then
    echo
    echo "Pre-commit verification failed."
    echo "Fix the failing promote tests above, or rerun with 'git commit --no-verify' to bypass."
    exit 1
  fi
fi

# 4. Re-stage originally-staged files that were rewritten by treefmt, so the
#    commit picks up the formatted versions. Files rewritten outside the staged
#    set are left as unstaged modifications.
echo "$STAGED_FILES" | while IFS= read -r file; do
  if [ -f "$file" ]; then git add "$file"; fi
done
