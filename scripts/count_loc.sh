#!/bin/bash
set -e

EXCLUDE_DIRS="node_modules,__pycache__,.venv,venv,dist,build,.git,.terraform,.next,terraform,.gitlab-ci.yml,scripts,docs,diagrams,ui"
EXCLUDE_EXT="svg,json,md,css,yml,ps1,toml,yaml"

echo "📊 Counting Lines of Code..."
echo "================================"
echo ""

# Check if cloc is installed
if command -v cloc &> /dev/null; then
    echo "Using cloc for detailed analysis..."
    echo ""

    # Run cloc excluding common directories
    cloc . \
        --exclude-dir=${EXCLUDE_DIRS} \
        --exclude-ext=${EXCLUDE_EXT} \
        --by-file-by-lang

    echo ""
    echo "Summary by language:"
    cloc . \
        --exclude-dir=${EXCLUDE_DIRS} \
        --exclude-ext=${EXCLUDE_EXT}
else
    echo "⚠️  cloc not found, using basic counting method..."
    echo "(Install cloc for detailed analysis: sudo apt-get install cloc)"
    echo ""
fi

echo ""
echo "✅ Done!"

