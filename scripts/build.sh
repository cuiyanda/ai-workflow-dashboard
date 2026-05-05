#!/bin/bash
set -e

echo "📦 Building React frontend..."
cd "$(dirname "$0")/../frontend"
npm install
npm run build

echo "✅ Frontend built → ai_workflow/static/"
echo ""
echo "📦 Installing Python package..."
cd ..

# Resolve python/pip
if command -v python3 &>/dev/null; then
  PYTHON=python3
elif command -v python &>/dev/null; then
  PYTHON=python
else
  echo "❌ Cannot find python3. Please install Python 3.10+."
  exit 1
fi

# Upgrade pip first (editable pyproject.toml installs require pip >= 21.3)
echo "   Upgrading pip..."
$PYTHON -m pip install --upgrade pip --quiet

# Install package
$PYTHON -m pip install -e .

echo ""
echo "✅ Done!"
echo ""

# Detect user bin path and check if it's in PATH
USER_BIN=$($PYTHON -m site --user-base)/bin
if [[ ":$PATH:" != *":$USER_BIN:"* ]]; then
  echo "⚠️  '$USER_BIN' is not in your PATH."
  echo "   Add this line to your ~/.zshrc (or ~/.bashrc):"
  echo ""
  echo "   export PATH=\"$USER_BIN:\$PATH\""
  echo ""
  echo "   Then run: source ~/.zshrc"
  echo ""
  echo "   Or run directly now:"
  echo "   python3 -m ai_workflow start"
else
  echo "   Run: ai-workflow start"
fi
