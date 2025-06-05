#!/bin/bash

# Ultra-robust startup checker for new Claude instances
# This script handles all common failure modes

echo "🚀 Wittgenstein MCP - Startup Check"
echo "===================================="
echo ""

# Function to handle errors gracefully
handle_error() {
    echo "❌ Error: $1"
    echo "💡 Try: $2"
    echo ""
}

# 1. Check current directory
echo "📍 Directory Check:"
current_dir=$(pwd)
project_name=$(basename "$current_dir")

if [[ "$project_name" == "wittgenstein-thinking" ]]; then
    echo "✅ In correct project directory"
else
    handle_error "Not in wittgenstein-thinking directory" "cd to the project root"
    echo "Current directory: $current_dir"
fi
echo ""

# 2. Check Git status
echo "📦 Git Status:"
if command -v git &> /dev/null; then
    if [ -d .git ]; then
        # Check for uncommitted changes
        if git diff --quiet && git diff --cached --quiet; then
            echo "✅ Git working directory clean"
        else
            echo "⚠️  Uncommitted changes detected"
            echo "   Run: git status"
        fi
        
        # Show current branch
        branch=$(git branch --show-current 2>/dev/null || echo "unknown")
        echo "   Branch: $branch"
    else
        handle_error "Not a git repository" "git init"
    fi
else
    handle_error "Git not installed" "Install git first"
fi
echo ""

# 3. Check Node/npm environment
echo "🔧 Environment Check:"
node_ok=true
npm_ok=true

if command -v node &> /dev/null; then
    echo "✅ Node.js: $(node --version)"
else
    handle_error "Node.js not found" "Install Node.js 18+"
    node_ok=false
fi

if command -v npm &> /dev/null; then
    echo "✅ npm: $(npm --version)"
else
    handle_error "npm not found" "Install npm"
    npm_ok=false
fi

# Check package.json exists
if [ -f "package.json" ]; then
    echo "✅ package.json found"
else
    handle_error "package.json missing" "Run: npm init"
fi

# Check node_modules
if [ -d "node_modules" ]; then
    echo "✅ Dependencies installed"
else
    echo "⚠️  Dependencies not installed"
    echo "   Run: npm install"
fi
echo ""

# 4. Check project structure
echo "📁 Project Structure:"
required_dirs=("src" "tests" "project-tasks")
missing_dirs=()

for dir in "${required_dirs[@]}"; do
    if [ -d "$dir" ]; then
        echo "✅ $dir/ exists"
    else
        echo "❌ $dir/ missing"
        missing_dirs+=("$dir")
    fi
done

if [ ${#missing_dirs[@]} -gt 0 ]; then
    echo "⚠️  Missing directories: ${missing_dirs[*]}"
fi
echo ""

# 5. Check task system
echo "📋 Task System Status:"
if [ -f "project-tasks/_manager.md" ]; then
    echo "✅ Task manager found"
else
    handle_error "Task manager missing" "Check project-tasks folder"
fi

if [ -f "project-tasks/_check-status.sh" ]; then
    if [ -x "project-tasks/_check-status.sh" ]; then
        echo "✅ Status checker ready"
    else
        echo "⚠️  Status checker not executable"
        echo "   Run: chmod +x project-tasks/_check-status.sh"
    fi
else
    handle_error "Status checker missing" "Check project-tasks folder"
fi
echo ""

# 6. Quick implementation check
echo "🏗️  Implementation Status:"
if [ -f "src/types/index.ts" ]; then
    echo "✅ Types defined (Task 01)"
else
    echo "❌ Types not defined (Task 01)"
fi

if [ -d "src/tractatus" ] && [ "$(ls -A src/tractatus 2>/dev/null)" ]; then
    echo "✅ Core engine started"
else
    echo "❌ Core engine not implemented"
fi

if [ -d "src/handlers" ] && [ "$(ls -A src/handlers 2>/dev/null)" ]; then
    echo "✅ MCP handlers started"
else
    echo "❌ MCP handlers not implemented"
fi
echo ""

# 7. Final recommendations
echo "📌 Recommended Actions:"
echo "====================="

# Priority 1: Fix critical issues
if [ "$node_ok" = false ] || [ "$npm_ok" = false ]; then
    echo "1. Install Node.js and npm first"
    echo ""
    exit 1
fi

# Priority 2: Install dependencies
if [ ! -d "node_modules" ]; then
    echo "1. Install dependencies:"
    echo "   npm install"
    echo ""
fi

# Priority 3: Make scripts executable
if [ -f "project-tasks/_check-status.sh" ] && [ ! -x "project-tasks/_check-status.sh" ]; then
    echo "2. Make status checker executable:"
    echo "   chmod +x project-tasks/_check-status.sh"
    echo ""
fi

# Priority 4: Run task system
echo "3. Check task status and continue development:"
echo "   bash project-tasks/_check-status.sh"
echo ""
echo "4. Read the task manager for overview:"
echo "   cat project-tasks/_manager.md"
echo ""

# Show a clear next step
echo "🎯 NEXT STEP:"
echo "============"
if [ -f "project-tasks/_check-status.sh" ] && [ -x "project-tasks/_check-status.sh" ]; then
    echo "Run: bash project-tasks/_check-status.sh"
else
    echo "Run: chmod +x project-tasks/_check-status.sh && bash project-tasks/_check-status.sh"
fi
echo ""
echo "This will show you exactly which task to work on next!"