#!/bin/bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE_ROOT="$(dirname "${SCRIPT_DIR}")"

echo "Setting up local development environment for psl-linter..."
echo ""

# Check if psl-parser directory exists
if [ ! -d "${WORKSPACE_ROOT}/psl-parser" ]; then
  echo "❌ Error: psl-parser not found at ${WORKSPACE_ROOT}/psl-parser"
  echo "Please ensure psl-parser is checked out as a sibling directory."
  exit 1
fi

# Step 1: Build psl-parser if not already built
if [ ! -d "${WORKSPACE_ROOT}/psl-parser/dist" ]; then
  echo "📦 Building psl-parser (dist/ not found)..."
  cd "${WORKSPACE_ROOT}/psl-parser"
  npm run build
  echo "✅ psl-parser built"
  echo ""
else
  echo "✓ psl-parser/dist already exists"
  echo ""
fi

# Step 2: Link and build psl-linter
echo "📦 Linking psl-parser in psl-linter and building..."
cd "${SCRIPT_DIR}"
npm run local-dev-setup
echo "✅ psl-linter built with local psl-parser"
echo ""

echo "🎉 Local development environment setup complete!"
echo ""
echo "To test changes:"
echo "  1. Make changes in psl-parser/src/"
echo "  2. Run 'npm run build' in psl-parser to rebuild its dist/"
echo "  3. Run 'npm run build' in psl-linter to rebuild with the new parser"
echo "  4. Test in vscode-psl or run 'npm test' in psl-linter"
echo ""
echo "To restore npm registry dependencies:"
echo "  Run 'npm ci' in this project"
