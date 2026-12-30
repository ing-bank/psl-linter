---
name: update-dependencies
description: Update all npm dependencies, GitHub Actions and the workflow Node.js version to their latest (LTS) versions, run npm audit fix, then verify with lint, test and build. Use when asked to update, upgrade or bump dependencies, actions or Node.
---

# Update dependencies to latest

Uses `npm-check-updates` (`ncu`) to bump version ranges in `package.json` (including major versions), `npm audit fix` for leftover vulnerabilities, and updates GitHub Actions and the Node.js version in `.github/workflows`.

## Steps

1. Ensure the working tree is clean (`git status --short`). If not, ask the user before continuing.
2. Preview npm updates: `npx --yes npm-check-updates`
3. Apply: `npx --yes npm-check-updates -u`, then `npm install` to refresh the lockfile.
4. Fix leftover vulnerabilities: `npm audit fix` (never `--force` without asking the user).
5. Update GitHub Actions in `.github/workflows/*.yml`:
   - List every `uses: owner/repo@ref`.
   - Find the latest release: `gh api repos/<owner>/<repo>/releases/latest --jq .tag_name`.
   - Bump to the latest major tag (e.g. `@v6`), keeping the existing tag style. Check release notes for major bumps (changed inputs, required runner versions).
6. Update the Node.js version used in the workflows (`node-version`):
   - Use the latest **Active LTS** (even-numbered) release, never an odd-numbered "Current" release. Check https://nodejs.org/en/about/previous-releases or `https://nodejs.org/dist/index.json`.
   - Node in CI only runs the build, lint and tests; it does not determine the runtime of the shipped code. VS Code extensions run on the Node bundled with VS Code's Electron, so there is no hard dependency between the CI Node version and VS Code.
   - Keep `@types/node` on the major of the **oldest runtime consumers support** (`engines.node` in `package.json`), not necessarily the CI Node version. Never use APIs newer than that runtime. If unsure, ask the user.
   - Keep all workflows on the same Node version.
7. Verify: `npm run lint && npm test && npm run compile`
8. If something fails:
   - Read the changelog/release notes of the offending package and fix the code for breaking changes.
   - If a fix is not reasonable, hold that package back (`git checkout package.json package-lock.json`, then rerun `npx npm-check-updates -u --reject <pkg>` and `npm install`) and report it.
   - Peer dependency conflicts (e.g. `typescript` newer than `typescript-eslint` supports, `@eslint/js` newer than `eslint`) mean the package must be held back.
9. Run `npm audit` and report remaining vulnerabilities.
10. If `package.json` dependencies changed (any `dependencies`/`devDependencies` version bump), update `CHANGELOG.md` (Keep a Changelog format, entries are bullets like `* Updated dependencies ...`). Skip if nothing changed.
    - If `## [Unreleased]` is empty: bump the patch version with `npm version patch --no-git-tag-version` (updates `package.json` and `package-lock.json` without committing or tagging) and add a new `## [X.Y.Z] - YYYY-MM-DD` section for that version (today's date), directly below `## [Unreleased]`, containing the entry.
    - If `## [Unreleased]` already has content: do **not** bump the version; add an additional entry to the `## [Unreleased]` section.
11. Summarize: packages and actions updated (old → new, flag major bumps), Node version change, new package version (if bumped), changelog entry, anything held back and why, and the audit result. Do not commit unless asked.
