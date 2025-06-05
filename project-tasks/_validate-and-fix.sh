#!/bin/bash

# Self-healing validator for the Wittgenstein task system
# This script checks for issues and attempts to fix them

echo "🔧 Wittgenstein Task System - Validation & Auto-Fix"
echo "=================================================="
echo ""

FIXES_APPLIED=0

# Function to apply a fix
apply_fix() {
    local description="$1"
    local command="$2"
    echo "🔨 Applying fix: $description"
    if eval "$command"; then
        echo "✅ Fixed: $description"
        ((FIXES_APPLIED++))
    else
        echo "❌ Failed to fix: $description"
    fi
    echo ""
}

# 1. Check and fix file permissions
echo "🔍 Checking file permissions..."
if [ ! -x "project-tasks/_check-status.sh" ]; then
    apply_fix "Make status checker executable" "chmod +x project-tasks/_check-status.sh"
fi

if [ ! -x "project-tasks/_startup-check.sh" ]; then
    apply_fix "Make startup checker executable" "chmod +x project-tasks/_startup-check.sh"
fi

if [ ! -x "project-tasks/_validate-and-fix.sh" ]; then
    apply_fix "Make validator executable" "chmod +x project-tasks/_validate-and-fix.sh"
fi

# 2. Check and fix missing directories
echo "🔍 Checking project structure..."
required_dirs=("src/types" "src/tractatus" "src/handlers" "src/utils" "src/schemas" "tests/unit" "tests/integration" "tests/philosophy")

for dir in "${required_dirs[@]}"; do
    if [ ! -d "$dir" ]; then
        apply_fix "Create missing directory: $dir" "mkdir -p $dir"
    fi
done

# 3. Check and fix dependencies
echo "🔍 Checking dependencies..."
if [ ! -d "node_modules" ]; then
    if command -v npm &> /dev/null; then
        apply_fix "Install npm dependencies" "npm install"
    else
        echo "❌ npm not available - cannot install dependencies"
    fi
fi

# 4. Check TypeScript compilation
echo "🔍 Checking TypeScript..."
if command -v npm &> /dev/null; then
    if ! npm run typecheck &>/dev/null; then
        echo "⚠️  TypeScript compilation errors detected"
        echo "   This may be normal during development"
        echo "   Run: npm run typecheck"
    else
        echo "✅ TypeScript compiles successfully"
    fi
fi

# 5. Validate task file integrity
echo "🔍 Checking task files..."
required_task_files=(
    "project-tasks/_manager.md"
    "project-tasks/_dependencies.json"
    "project-tasks/foundation/01-types.md"
    "project-tasks/foundation/02-interfaces.md"
    "project-tasks/testing/03-convert-tests.md"
    "project-tasks/testing/04-test-philosophy.md"
    "project-tasks/implementation/05-core-engine.md"
    "project-tasks/implementation/06-utilities.md"
    "project-tasks/implementation/07-handlers.md"
    "project-tasks/integration/08-mcp-server.md"
    "project-tasks/integration/09-validation.md"
    "project-tasks/completion/10-final-testing.md"
    "project-tasks/completion/11-documentation.md"
)

missing_tasks=()
for task_file in "${required_task_files[@]}"; do
    if [ ! -f "$task_file" ]; then
        missing_tasks+=("$task_file")
    fi
done

if [ ${#missing_tasks[@]} -gt 0 ]; then
    echo "❌ Missing task files:"
    for missing in "${missing_tasks[@]}"; do
        echo "   - $missing"
    done
    echo "⚠️  This requires manual fixing"
else
    echo "✅ All task files present"
fi

# 6. Check entry points
echo "🔍 Checking entry points..."
entry_files=("START_HERE.md" "project-tasks/CLAUDE_ONBOARDING.md" "CLAUDE.md")

for entry_file in "${entry_files[@]}"; do
    if [ ! -f "$entry_file" ]; then
        echo "❌ Missing entry point: $entry_file"
    else
        echo "✅ Entry point exists: $entry_file"
    fi
done

# 7. Validate JSON syntax
echo "🔍 Checking JSON files..."
json_files=("package.json" "project-tasks/_dependencies.json" "tsconfig.json")

for json_file in "${json_files[@]}"; do
    if [ -f "$json_file" ]; then
        if command -v node &> /dev/null; then
            if node -e "JSON.parse(require('fs').readFileSync('$json_file', 'utf8'))" 2>/dev/null; then
                echo "✅ Valid JSON: $json_file"
            else
                echo "❌ Invalid JSON: $json_file"
            fi
        fi
    fi
done

# 8. Summary and recommendations
echo ""
echo "📊 Validation Summary:"
echo "====================="
echo "Fixes applied: $FIXES_APPLIED"

if [ $FIXES_APPLIED -gt 0 ]; then
    echo "✅ Applied $FIXES_APPLIED automatic fixes"
fi

echo ""
echo "🎯 Next Steps:"
echo "============="
echo "1. Run the status checker:"
echo "   bash project-tasks/_check-status.sh"
echo ""
echo "2. Follow the recommended task"
echo ""

# Test the status checker
echo "🧪 Testing status checker..."
if [ -x "project-tasks/_check-status.sh" ]; then
    echo "✅ Status checker is ready to run"
else
    echo "❌ Status checker still not executable"
    echo "   Manual fix: chmod +x project-tasks/_check-status.sh"
fi

echo ""
echo "🚀 Validation complete!"
echo "Run: npm start   # or bash project-tasks/_check-status.sh"