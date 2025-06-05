#!/bin/bash

# Wittgenstein MCP Server - Status Checker
# This script checks the current implementation status and provides guidance

echo "🧠 Wittgenstein MCP Server - Status Check"
echo "=========================================="
echo ""

# Color codes
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check Node/npm
echo "📦 Environment Check:"
if command -v node &> /dev/null; then
    echo -e "${GREEN}✓${NC} Node.js: $(node --version)"
else
    echo -e "${RED}✗${NC} Node.js not found"
fi

if command -v npm &> /dev/null; then
    echo -e "${GREEN}✓${NC} npm: $(npm --version)"
else
    echo -e "${RED}✗${NC} npm not found"
fi
echo ""

# Check TypeScript compilation
echo "🔧 TypeScript Status:"
if npm run typecheck &> /dev/null; then
    echo -e "${GREEN}✓${NC} TypeScript compiles successfully"
else
    echo -e "${RED}✗${NC} TypeScript compilation errors"
fi
echo ""

# Check implementation status
echo "📁 Implementation Status:"

# Task 01: Types
if [ -f "src/types/index.ts" ]; then
    if grep -q "interface Proposition" src/types/index.ts; then
        echo -e "${GREEN}✓${NC} Task 01: Type definitions implemented"
    else
        echo -e "${YELLOW}⚠${NC} Task 01: Types file exists but incomplete"
    fi
else
    echo -e "${RED}✗${NC} Task 01: Type definitions missing"
fi

# Task 05: Core Engine
if [ -f "src/tractatus/engine.ts" ]; then
    echo -e "${GREEN}✓${NC} Task 05: Core engine implemented"
elif [ -d "src/tractatus" ]; then
    echo -e "${YELLOW}⚠${NC} Task 05: Tractatus directory exists but engine.ts missing"
else
    echo -e "${RED}✗${NC} Task 05: Core engine not started"
fi

# Task 06: Utilities
if [ -f "src/utils/silence-detector.ts" ] && [ -f "src/utils/numbering-system.ts" ]; then
    echo -e "${GREEN}✓${NC} Task 06: Utilities implemented"
elif [ -d "src/utils" ]; then
    echo -e "${YELLOW}⚠${NC} Task 06: Utils directory exists but files missing"
else
    echo -e "${RED}✗${NC} Task 06: Utilities not started"
fi

# Task 07: Handlers
handler_count=$(find src/handlers -name "*.ts" 2>/dev/null | wc -l)
if [ "$handler_count" -eq 3 ]; then
    echo -e "${GREEN}✓${NC} Task 07: All 3 MCP handlers implemented"
elif [ "$handler_count" -gt 0 ]; then
    echo -e "${YELLOW}⚠${NC} Task 07: $handler_count/3 handlers implemented"
else
    echo -e "${RED}✗${NC} Task 07: MCP handlers not started"
fi
echo ""

# Check test status
echo "🧪 Test Status:"
# Quick check for .todo tests without running full test suite
if [ -f "tests/unit/tractatus-engine.test.ts" ]; then
    # Count .todo() occurrences across all test files
    todo_files=$(find tests -name "*.test.ts" -type f)
    todo_count=0
    for file in $todo_files; do
        count=$(grep -c "\.todo(" "$file" 2>/dev/null || echo "0")
        todo_count=$((todo_count + count))
    done
    
    if [ "$todo_count" -gt 0 ]; then
        echo -e "${YELLOW}⚠${NC} Found $todo_count .todo() tests awaiting implementation"
    else
        echo -e "${GREEN}✓${NC} All tests implemented (no .todo() found)"
    fi
else
    echo -e "${RED}✗${NC} Test files not found"
fi
echo ""

# Check MCP integration
echo "🔌 MCP Integration:"
if [ -f "dist/index.js" ]; then
    echo -e "${GREEN}✓${NC} Built distribution exists"
else
    echo -e "${YELLOW}⚠${NC} No built distribution (run 'npm run build')"
fi

# Check if MCP tools are registered in index.ts
if grep -q "tractatus_think" src/index.ts 2>/dev/null; then
    echo -e "${GREEN}✓${NC} MCP tools registered in server"
else
    echo -e "${RED}✗${NC} MCP tools not registered in server"
fi
echo ""

# Determine next action
echo "🎯 Next Action:"
if [ ! -f "src/types/index.ts" ] || ! grep -q "interface Proposition" src/types/index.ts 2>/dev/null; then
    echo "Start with Task 01: Type Definitions"
    echo "Run: claude \"Execute project-tasks/foundation/01-types.md\""
elif ! grep -q "TractatusError" src/types/index.ts 2>/dev/null; then
    echo "Continue with Task 02: Interface Extensions"
    echo "Run: claude \"Execute project-tasks/foundation/02-interfaces.md\""
elif [ -f "tests/unit/tractatus-engine.test.ts" ] && grep -q "\.todo(" tests/**/*.test.ts 2>/dev/null; then
    echo "Continue with Task 03: Convert Tests"
    echo "Run: claude \"Execute project-tasks/testing/03-convert-tests.md\""
elif [ ! -f "src/tractatus/engine.ts" ]; then
    echo "Continue with Task 05: Core Engine"
    echo "Run: claude \"Execute project-tasks/implementation/05-core-engine.md\""
elif [ "$handler_count" -lt 3 ]; then
    echo "Continue with Task 07: MCP Handlers"
    echo "Run: claude \"Execute project-tasks/implementation/07-handlers.md\""
else
    echo "Continue with Task 08: MCP Server Integration"
    echo "Run: claude \"Execute project-tasks/integration/08-mcp-server.md\""
fi
echo ""

# Summary
echo "📊 Summary:"
completed=0
total=11

# Task 01: Types
[ -f "src/types/index.ts" ] && grep -q "interface Proposition" src/types/index.ts && ((completed++))
# Task 02: Extended interfaces
grep -q "TractatusError" src/types/index.ts 2>/dev/null && ((completed++))
# Task 03: Tests converted (check if no .todo)
[ -f "tests/unit/tractatus-engine.test.ts" ] && ! grep -q "\.todo(" tests/**/*.test.ts 2>/dev/null && ((completed++))
# Task 04: Philosophy tests added
[ -f "tests/philosophy/wittgenstein-principles.test.ts" ] && grep -q "describe.*Show vs Say" tests/philosophy/*.test.ts 2>/dev/null && ((completed++))
# Task 05: Core engine
[ -f "src/tractatus/engine.ts" ] && ((completed++))
# Task 06: Utilities
[ -f "src/utils/silence-detector.ts" ] && [ -f "src/utils/numbering-system.ts" ] && ((completed++))
# Task 07: Handlers
[ "$handler_count" -eq 3 ] && ((completed++))
# Task 08: MCP integration
grep -q "tractatus_think" src/index.ts 2>/dev/null && ((completed++))
# Tasks 09-11 would need their own checks

echo "Progress: $completed/$total tasks completed"
percent=$((completed * 100 / total))
echo "Completion: $percent%"

# Progress bar
echo -n "["
for i in {1..20}; do
    if [ $i -le $((percent / 5)) ]; then
        echo -n "="
    else
        echo -n "-"
    fi
done
echo "] $percent%"

echo ""
echo "For detailed task information, see: project-tasks/_manager.md"