# Local Development Setup

This guide explains how to test changes to the psl-linter with local changes to the psl-parser without publishing to npm.

## Directory Structure

The local development setup assumes psl-linter and psl-parser are siblings:

```text
repos/
├── psl-linter/
└── psl-parser/
```

## Quick Start

Run the automated setup script:

```bash
cd psl-linter
./dev-setup.sh
```

This script will:

1. Check if psl-parser/dist exists (build it if needed)
2. Link psl-parser locally in psl-linter
3. Build psl-linter with the linked dependency

## Manual Setup (if you prefer)

If you want to understand or control each step:

```bash
# 1. Build the base parser
cd psl-parser
npm run build

# 2. Link parser in linter, then build linter
cd ../psl-linter
npm run local-dev-setup
```

## Development Workflow

After the initial setup, use this workflow when making changes.

### Changing Parser Code

```bash
cd psl-parser
npm run build              # Regenerates dist/
cd ../psl-linter
npm run build              # Rebuild linter with new parser
npm test                   # Run linter tests with new parser
```

### Changing Linter Code

```bash
cd psl-linter
npm run build              # Regenerates dist/
npm test                   # Test your changes
```

## How It Works

The setup uses `npm link` to create symlinks to the `dist/` folder of psl-parser:

- `npm link` creates a symlink in the global npm prefix pointing to `psl-parser/dist`
- `npm link ../psl-parser/dist` in psl-linter symlinks that global reference locally
- When you run `npm run build` in psl-parser, it regenerates the files in `dist/`
- These changes are immediately available to psl-linter via the symlink
- No need to change `package.json` or commit lock files

## Restoring Registry Dependencies

To restore the original npm registry dependencies (useful before committing or running tests):

```bash
npm ci                     # Removes local links and restores from package-lock.json
```

## Troubleshooting

### npm link permission denied (EACCES)

If you encounter `Error: EACCES: permission denied, mkdir '/usr/local/lib/node_modules/@profile-psl'`:

npm is trying to create a symlink in the global npm directory but you don't have write permissions. Fix this by configuring npm to use a directory you own:

```bash
mkdir -p ~/.npm-global/bin ~/.npm-global/lib/node_modules
npm config set prefix '~/.npm-global'
```

This is all you need for `npm link` to work. Optionally, add this to your shell profile for access to global CLI tools:

```bash
# Add to ~/.zshrc or ~/.bash_profile (optional)
export PATH=~/.npm-global/bin:$PATH
```

The PATH export is only needed if you want to run global npm packages from the command line. For local development with `npm run` scripts, the prefix configuration alone is sufficient.

### "Cannot find module" errors after changes

- Ensure you ran `npm run build` in psl-parser (not just editing the source)
- Run `npm run build` in psl-linter to rebuild with the new parser

### TypeScript errors that weren't there before

- Run `npm run check-types` (if available) or verify types in the dependency

### Need to debug the linking setup

Run the setup script with verbose output:

```bash
bash -x ./dev-setup.sh
```
