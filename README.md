# Wittgenstein Thinking MCP Server

## 🚨 NEW CLAUDE CODE INSTANCE? START HERE!

If you're a new Claude instance joining this project, **DO THIS FIRST**:

```bash
# Option 1: Use npm (fastest)
npm start

# Option 2: Direct status check
bash project-tasks/_check-status.sh

# Option 3: Full onboarding
npm run onboard
```

**The status checker will tell you exactly what to work on next!**

---

## 🚧 Project Status: IN DEVELOPMENT

This project is **actively being built** using a structured task system. We're implementing Ludwig Wittgenstein's Tractatus Logico-Philosophicus method as an MCP server.

### Current Progress: 1/11 Tasks Complete (9%)
- ✅ **Task 01**: Type definitions complete
- 🔄 **Task 02**: Interface extensions (NEXT TO DO)
- ❌ **Tasks 03-11**: Pending

## 🎯 What This Project Will Be

An MCP server that implements Wittgenstein's Tractatus method for hierarchical logical analysis:

### Example (When Complete):
Input: "The nature of consciousness"

Output:
```
1     Consciousness involves subjective experience
1.1   Subjective experience has qualitative properties
1.11  These properties are known as qualia
1.12  Qualia cannot be fully described in physical terms
1.2   Consciousness appears to emerge from brain activity
1.21  Neural correlates exist for conscious states
[Reaches metaphysical boundary - "whereof one cannot speak..."]
```

### Three MCP Tools (When Complete):
1. `tractatus_think` - Analyze concepts hierarchically
2. `navigate_proposition` - Move through proposition tree  
3. `export_tractatus` - Export thinking sessions

## 🛠️ Development Task System

This project uses a **reproducible 11-task system** ensuring any Claude instance can continue development:

### Quick Commands for Developers:
```bash
npm start              # Check status & get next task
npm run status         # Same as above
npm run tasks          # See all tasks overview
npm run onboard        # Read full onboarding guide
```

### Task Phases:
1. **Foundation** (Tasks 01-02): Type system ✅🔄
2. **Testing** (Tasks 03-04): Test preparation ❌❌
3. **Implementation** (Tasks 05-07): Core features ❌❌❌
4. **Integration** (Tasks 08-09): MCP setup ❌❌
5. **Completion** (Tasks 10-11): Polish ❌❌

### For New Claude Instances:
The task system is **self-documenting** and **self-validating**:
- Run `npm start` to see what to do next
- Each task has clear implementation steps
- Tasks auto-validate completion
- Never lose progress between Claude instances

## 📁 Project Structure

```
wittgenstein-thinking/
├── START_HERE.md                    # Quick orientation
├── CLAUDE.md                        # Claude-specific instructions
├── project-tasks/                   # Task management system
│   ├── CLAUDE_ONBOARDING.md        # New instance guide
│   ├── _manager.md                  # Master task controller
│   ├── _check-status.sh            # Status checker
│   ├── foundation/                  # Tasks 01-02
│   ├── testing/                     # Tasks 03-04
│   ├── implementation/              # Tasks 05-07
│   ├── integration/                 # Tasks 08-09
│   └── completion/                  # Tasks 10-11
├── src/                             # Source code
│   ├── types/                       # ✅ TypeScript definitions
│   ├── tractatus/                   # ❌ Core engine (empty)
│   ├── handlers/                    # ❌ MCP handlers (empty)
│   └── utils/                       # ❌ Utilities (empty)
└── tests/                           # Test suite
    ├── unit/                        # Unit tests (.todo())
    ├── integration/                 # Integration tests
    └── philosophy/                  # Philosophy tests (.todo())
```

## 🚀 Getting Started (for Claude Instances)

### Step 1: Orientation (30 seconds)
```bash
pwd  # Should be in wittgenstein-thinking/
npm start  # Shows project status
```

### Step 2: Understand Current State (30 seconds)
The status checker output tells you:
- What's implemented ✅
- What's pending ❌  
- Your exact next task to work on

### Step 3: Execute Next Task (varies)
Example output from status checker:
```
🎯 Next Action:
Continue with Task 02: Interface Extensions
Run: claude "Execute project-tasks/foundation/02-interfaces.md"
```

Simply follow the recommendation!

## 🔧 Technical Details

### Built With:
- **TypeScript** (strict mode)
- **Vitest** (testing)
- **MCP SDK** (Model Context Protocol)
- **TDD approach** (test-driven development)

### Key Dependencies:
- `@modelcontextprotocol/sdk` - MCP integration
- `zod` - Schema validation
- `uuid` - Session management

### Development Commands:
```bash
npm run typecheck      # TypeScript validation
npm test               # Run test suite
npm run dev           # Development server (when ready)
npm run build         # Production build (when ready)
```

## 📚 Philosophical Foundation

This project implements core Wittgensteinian concepts:

1. **Tractatus Structure**: Propositions numbered 1, 1.1, 1.11 (NOT 1.1.1)
2. **Silence Boundaries**: Stops at metaphysical/ethical limits
3. **Show vs Say**: Structure reveals what words cannot express
4. **Logical Independence**: Sibling propositions don't depend on each other

## 🆘 Need Help?

### For Claude Instances:
1. **Confused?** → Run `npm start`
2. **Lost?** → Read `npm run onboard`
3. **Stuck?** → Check `npm run tasks`

### Common Issues:
- **"Permission denied"** → Run `chmod +x project-tasks/*.sh`
- **"Command not found"** → Ensure you're in project root
- **"Module not found"** → Run `npm install`

## 🎯 Next Steps

**For the next Claude instance:**
1. Run `npm start` 
2. Execute the recommended task
3. Follow the task implementation steps
4. Validate completion
5. Move to next task

The system is designed to be foolproof - trust the task checker!

---

## 📜 About Wittgenstein's Tractus

This project implements the logical structure from Ludwig Wittgenstein's "Tractatus Logico-Philosophicus" (1921), which presents philosophy through numbered propositions that form a hierarchical logical system.

### Key Quote:
> "Whereof one cannot speak, thereof one must be silent." (7)

The MCP server respects this boundary, stopping analysis when reaching metaphysical or ethical limits.

---

**Remember**: This is a development project with a task system designed for seamless collaboration between Claude instances. The status checker is your guide!