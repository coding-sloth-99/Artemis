---
name: raise-pr
description: "Create and submit GitHub pull requests with well-structured descriptions. Use when: raising a PR, creating a pull request, pushing a branch, submitting work for review, opening a PR."
argument-hint: "Describe what the PR is for, or say 'raise PR' to auto-generate from commits"
---

# Raise Pull Request

Workflow for pushing a branch and creating a GitHub pull request with a comprehensive description using `gh` CLI.

## When to Use

- After completing work on a feature branch
- When the user says "raise PR", "create PR", "open PR", "push and PR", or "submit for review"

## Prerequisites

- GitHub CLI (`gh`) must be authenticated: `gh auth status`
- A GitHub remote must be configured: `git remote -v`
- Changes must be committed (use the [shipping-git-commits skill](../skills/shipping-git-commits.md) first)

## Procedure

### Step 1: Verify the Branch is Ready

```shell
# Ensure you're NOT on main
git branch --show-current

# Check that all changes are committed
git status

# Review the commits that will be in the PR
git log main..HEAD --oneline

# If main has advanced, rebase first
git fetch origin main
git rebase origin/main
```

**Stop if:**
- You're on `main` — create a branch first (see Step 1b)
- There are uncommitted changes — commit them first

### Step 1b: Create a Branch (if on main)

```shell
git checkout -b <type>/<short-description>
# Example: git checkout -b feat/graph-filtering
```

### Step 2: Push the Branch

```shell
# First push (sets upstream)
git push -u origin HEAD

# Subsequent pushes
git push
```

### Step 3: Scan for PR Context

Before writing the PR description, gather context by examining:

```shell
# List all commits in this branch vs main
git log main..HEAD --pretty=format:"%h %s" --reverse

# See all files changed across the branch
git diff main..HEAD --stat

# See the full diff for understanding the changes
git diff main..HEAD

# If the branch has many commits, get a summary
git diff main..HEAD --shortstat
```

**Also read these files for context:**
- Changed source files (to understand the feature/fix)
- Related test files
- `packages/shared/src/types.ts` and `schemas.ts` if API contracts changed
- `apps/server/src/routes/` if endpoints changed
- `apps/web/src/components/` if UI changed

### Step 4: Draft the PR Description

Use this template:

```markdown
## What

[1-2 sentence summary of what this PR does]

## Why

[Context: what problem it solves, what feature it enables, or what issue it addresses]

## Changes

- [Bullet list of key changes, grouped by area]
- [Be specific: "Added `POST /api/graphs/:id/clone` endpoint" not "added endpoint"]

## How to Test

1. [Step-by-step testing instructions]
2. [Include any setup: seed data, env vars, etc.]

## Notes

- [Any decisions, trade-offs, or known limitations]
- [Link to related issues: `Closes #123`]
```

### Step 5: Create the PR with `gh`

```shell
# Interactive (opens editor for description)
gh pr create --title "<type>(<scope>): <description>" --body-file -

# One-liner for small PRs
gh pr create \
  --title "feat(graph): add node clustering by department" \
  --body "## What
Adds ability to cluster graph nodes by department.

## Changes
- Added clustering toggle to graph controls
- Implemented fcose clustering layout option
- Added department grouping logic to GraphCanvas

## How to Test
1. Run \`pnpm dev\`
2. Open the graph view
3. Toggle the cluster button in the toolbar"
```

**PR Title Rules:**
- Same format as commit messages: `<type>(<scope>): <description>`
- If the PR has one commit, reuse the commit message
- If multiple commits, summarize the overall change

### Step 6: Verify

```shell
# Check the PR was created
gh pr view --web
# or
gh pr view
```

## Quick PR (Single Command)

For simple PRs where the commit messages tell the whole story:

```shell
# Auto-fill title/body from commits
gh pr create --fill
```

## Draft PRs

For work-in-progress:

```shell
gh pr create --draft --title "feat(web): [WIP] graph filtering UI" --body "Early draft — feedback welcome on the approach."
```

## End-to-End Example

Full workflow from branch creation to PR:

```shell
# 1. Create branch
git checkout -b feat/node-search

# 2. ... do work, make commits using shipping-git-commits skill ...

# 3. Push
git push -u origin HEAD

# 4. Create PR
gh pr create \
  --title "feat(search): add full-text node search" \
  --body "## What
Adds full-text search across node titles and content.

## Why
Users need to quickly find nodes in large graphs without manual browsing.

## Changes
- Added \`/api/search\` endpoint with PostgreSQL full-text search
- Created SearchService with tsvector queries
- Added CommandBar component with keyboard shortcut (Cmd+K)
- Wired search results to graph node focusing

## How to Test
1. \`pnpm dev\`
2. Press Cmd+K to open search
3. Type a node title — results should appear instantly
4. Click a result — graph should pan to that node"
```
