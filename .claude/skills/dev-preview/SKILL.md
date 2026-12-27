---
name: dev-preview
description: Start this site on the local dev server so the user can check it in a browser from a separate pane. Use when opening a branch worktree for a PR's verification steps, or when showing a change on screen.
disable-model-invocation: true
---

# dev-preview

This skill covers everything from starting the dev server to handing over the URL. At PreToolUse,
`.claude/hooks/check-dev-server.sh` checks dependencies and login, and blocks `astro dev` if the checks fail.
The checks themselves are in `.claude/scripts/dev-preflight.sh`; both the hook and this procedure call it.

## 1. Choose the directory

```bash
git worktree list
```

- If there is a PR to verify, start in the worktree of its branch
- If there is only one worktree other than main, use it. If there are several and you cannot decide, ask the user
- If none of these apply, use the original checkout (main)

## 2. Check before starting

```bash
bash .claude/scripts/dev-preflight.sh <dir>
```

If it fails, follow the fix given in the output. Ask the user to do the Cloudflare login. Permissions deny
`wrangler`, so Claude does not run it.

Starting with `CF_REMOTE_BINDINGS=false` replaces KV (`SESSION`) with a local one. `/api/contact` does not
work locally, logged in or not, because there are no API keys (`TELEGRAM_BOT_TOKEN` etc.).

## 3. Start

Assign port 4321 to main, and ports from 4322 upward to worktrees. Check whether a port is in use with `ss -tln | grep :<port>`.

Inside tmux (`$TMUX` is not empty), start in the adjacent pane. `-d` keeps focus on Claude's pane.

```bash
tmux split-window -h -d -P -F '#{pane_id}' -c <dir> "npx astro dev --port <port>"
```

Note the pane ID it prints. Server logs appear in that pane, and the user can stop the server with Ctrl-C.

Outside tmux, start it in the background.

```bash
cd <dir> && npx astro dev --background --port <port>
```

## 4. Hand over the URL

Wait until `curl -s -o /dev/null -w '%{http_code}' http://localhost:<port>/` returns 200, then
give the user the URL of the page to check. Include the name of the worktree you started it in and whether you
started it with `CF_REMOTE_BINDINGS=false`.

## 5. Stop

Stop it once the user has finished checking. Also stop it before removing the worktree.

```bash
tmux kill-pane -t <pane ID>             # if started in tmux
cd <dir> && npx astro dev stop          # if started with --background
```
