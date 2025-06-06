# 🧠 Wittgenstein MCP Server - Master Task Manager

**🚀 ENTRY POINT FOR ANY CLAUDE INSTANCE**

> **Quick Start:** Run `claude "Execute project-tasks/_check-status.sh"` to see current status

## 🎯 Primary Goal
Build an MCP server implementing Wittgenstein's Tractatus method for hierarchical logical analysis.

## 📊 Current Task Status

### Phase Overview
| Phase | Tasks | Status | Details |
|-------|--------|--------|---------|
| Foundation | 2 tasks | ✅ Complete | Task 01: ✅ Completed, Task 02: ✅ Completed |
| Testing | 2 tasks | 🟡 In Progress | Task 03: ✅ Completed, Task 04: ❌ Not Started |
| Implementation | 3 tasks | ✅ Complete | All implementation tasks completed |
| Integration | 2 tasks | ✅ Complete | All integration tasks completed |
| Completion | 3 tasks | ✅ Complete | All completion tasks completed |
| Transformation | 2 tasks | 🟡 In Progress | Task 13: ❌ Not Started, Task 16: ❌ Not Started |

### 🔄 Task Dependency Flow
```
✅ 01-types → ✅ 02-interfaces
                    ↓
               ✅ 03-convert-tests → ❌ 04-test-philosophy
                    ↓
               ✅ 05-core-engine → ✅ 06-utilities → ✅ 07-handlers
                                                           ↓
                                                    ✅ 08-mcp-server → ✅ 09-validation
                                                                              ↓
                                                                      ✅ 10-final-testing → ✅ 11-documentation → ✅ 12-sequential-replacement
                                                                                                                                            ↓
                                                                                                                                     🚨 13-architecture-transformation
                                                                                                                                                        ↓
                                                                                                                                                 ❌ 16-philosophy-to-clarity
```

## 🚦 For New Claude Instances

### Step 1: Verify Current Status
```bash
# Check implementation status
ls -la src/types/       # Should have index.ts
ls -la src/tractatus/   # Should be empty
ls -la src/handlers/    # Should be empty

# Check test status  
npm test 2>&1 | grep -E "(todo|skip)" | wc -l  # Shows placeholder test count

# Check task tracking
cat project-tasks/_dependencies.json | grep -E "(completed|pending)"
```

### Step 2: Find Next Task
The **next task** to work on is: **`13-architecture-transformation`** (Transform to Thinking Assistant)

```bash
# 🚨 CRITICAL TRANSFORMATION TASK
claude "Execute project-tasks/transformation/13-architecture-transformation.md"
```

**⚠️ WARNING**: This is a major architectural transformation that converts the tool from a content generator to a thinking assistant. Read the full task before proceeding.

### Step 3: Task Execution Pattern
For each task:
1. Read the task file completely
2. Check prerequisites 
3. Implement step by step
4. Run validation commands
5. Update task status in both the .md file and _dependencies.json
6. Move to next task in dependency chain

## 📋 Master Task List

### Foundation Phase
1. **✅ Task 01: Type Definitions** (`foundation/01-types.md`)
   - Status: Completed
   - Created: `src/types/index.ts` with Proposition, TractSession, etc.
   
2. **❌ Task 02: Interface Extensions** (`foundation/02-interfaces.md`)
   - Status: Not Started
   - Todo: Add error classes, formatters, MCP types

### Testing Phase  
3. **❌ Task 03: Convert Tests** (`testing/03-convert-tests.md`)
   - Status: Not Started
   - Todo: Convert all .todo() to real tests

4. **❌ Task 04: Philosophy Tests** (`testing/04-test-philosophy.md`)
   - Status: Not Started
   - Todo: Add Wittgensteinian principle tests

### Implementation Phase
5. **❌ Task 05: Core Engine** (`implementation/05-core-engine.md`)
   - Status: Not Started
   - Todo: Build TractactusEngine class

6. **❌ Task 06: Utilities** (`implementation/06-utilities.md`)
   - Status: Not Started
   - Todo: SilenceDetector, NumberingSystem, Formatter

7. **❌ Task 07: MCP Handlers** (`implementation/07-handlers.md`)
   - Status: Not Started
   - Todo: Three MCP tool implementations

### Integration Phase
8. **❌ Task 08: MCP Server** (`integration/08-mcp-server.md`)
   - Status: Not Started
   - Todo: Wire up MCP server with handlers

9. **❌ Task 09: Validation** (`integration/09-validation.md`)
   - Status: Not Started
   - Todo: Test with Claude Code

### Completion Phase
10. **❌ Task 10: Final Testing** (`completion/10-final-testing.md`)
    - Status: Not Started
    - Todo: Achieve 80%+ coverage

11. **✅ Task 11: Documentation** (`completion/11-documentation.md`)
    - Status: Completed
    - Created: Complete documentation
    
12. **✅ Task 12: Sequential Replacement** (`usage/12-sequential-replacement.md`)
    - Status: Completed
    - Created: Drop-in replacement guide

### Transformation Phase
13. **🚨 Task 13: Architecture Transformation** (`transformation/13-architecture-transformation.md`)
    - Status: **PENDING - CRITICAL**
    - Todo: Transform from content generator to thinking assistant
    - **Priority: HIGHEST** - Fundamental architecture change

14. **Task 14: Test Suite Transformation** (`transformation/14-test-suite-transformation.md`)
    - Status: Completed
    - Transformed tests for thinking assistant pattern

15. **Task 15: Final Integration** (`transformation/15-final-integration.md`)
    - Status: Completed  
    - Integrated thinking assistant pattern

16. **🎯 Task 16: Philosophy-to-Clarity Transformation** (`transformation/16-philosophy-to-clarity.md`)
    - Status: **PENDING**
    - Todo: Make interface natural while keeping philosophical rigor
    - **Priority: HIGH** - Addresses all user feedback about being "too philosophical"

## 🛠️ Helper Commands

### Check Overall Progress
```bash
# Count completed vs pending tasks
cat project-tasks/_dependencies.json | jq '.tasks | group_by(.status) | map({status: .[0].status, count: length})'
```

### Validate Current Implementation
```bash
# Run all validation checks
npm run typecheck         # Should pass
npm test                  # Shows .todo() tests
npm run build            # May fail until implementation complete
```

### Find Blocking Issues
```bash
# Check for TypeScript errors
npm run typecheck 2>&1 | grep -E "error TS"

# Check for missing imports
grep -r "from '.*'" src/ | grep -E "(tractatus|handlers|utils)" | grep -v "types"
```

## 🚨 Common Issues & Solutions

### "Cannot find module" errors
- Check if the required file has been created
- Verify import paths match actual file locations

### Tests failing unexpectedly  
- Run `npm test -- --reporter=verbose` for details
- Check if .todo() tests need conversion

### MCP tools not discoverable
- Ensure handlers are registered in src/index.ts
- Check tool schemas are defined

## 📝 Important Notes

1. **Task Status Auto-Update**: Each task file contains validation commands that check if the task is truly complete
2. **Strict Dependencies**: Never skip ahead - each task builds on previous ones
3. **Test-First**: Convert tests before implementing features
4. **Philosophical Accuracy**: Maintain Wittgenstein's principles throughout

## 🔄 Recovery Protocol

If you're a new Claude instance and things seem broken:

1. **Reset Check**: 
   ```bash
   git status  # Check for uncommitted changes
   npm ci      # Clean install dependencies
   ```

2. **Status Audit**:
   ```bash
   # Run the status checker script
   claude "Create and run project-tasks/_check-status.sh"
   ```

3. **Start Fresh**: Begin with the first ❌ task in the dependency chain

---

**Remember**: This task system is designed to be self-healing. Each task validates its own completion and updates status accordingly. Trust the process and follow the dependency chain!