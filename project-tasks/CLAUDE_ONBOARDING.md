# 🤖 Claude Code Instance Onboarding

**Time Required**: 2 minutes

## Step 1: Verify You're Ready (30 seconds)

Run these commands in order:

```bash
# Check where you are
pwd
# Expected: /home/awarth/Devstuff/wittgenstein-thinking

# If not in the right place:
cd /home/awarth/Devstuff/wittgenstein-thinking

# Run the startup checker
bash project-tasks/_startup-check.sh
```

## Step 2: Understand the Project (30 seconds)

This is a **Wittgenstein MCP Server** implementing the Tractatus method for hierarchical logical analysis.

Quick facts:
- 11 tasks total across 5 phases
- Currently on Task 02 (Task 01 is complete)
- Uses TypeScript with strict TDD
- Creates 3 MCP tools for philosophical analysis

## Step 3: Check Current Status (30 seconds)

```bash
# Make scripts executable (if needed)
chmod +x project-tasks/*.sh

# Run the task status checker
bash project-tasks/_check-status.sh
```

This will show:
- What's implemented ✅
- What's pending ❌
- Your next task to execute

## Step 4: Start Working (30 seconds)

The status checker will tell you exactly what to do. For example:
```
🎯 Next Action:
Continue with Task 02: Interface Extensions
Run: claude "Execute project-tasks/foundation/02-interfaces.md"
```

Simply read and execute the recommended task file.

## 🚨 Common Issues & Quick Fixes

### "Command not found" errors
```bash
# Check if in right directory
ls project-tasks/
# Should see: _manager.md, _check-status.sh, etc.
```

### "Permission denied" errors
```bash
chmod +x project-tasks/*.sh
```

### "Module not found" errors
```bash
npm install
```

### Don't know what task to work on?
```bash
# This ALWAYS tells you the next task:
bash project-tasks/_check-status.sh
```

## 📋 Task Execution Pattern

For EVERY task:
1. Read the task file completely
2. Check prerequisites listed in the task
3. Implement step by step
4. Run validation commands
5. Update status when complete

## 🎯 Current Status Summary

Based on the last check:
- **Task 01**: ✅ Types defined
- **Task 02**: ❌ Next to implement (error classes, formatters)
- **Tasks 03-11**: ❌ Waiting on dependencies

## 💡 Golden Rules

1. **Always run status check first** - It's your source of truth
2. **Follow task order** - Dependencies matter
3. **Validate completion** - Each task has verification steps
4. **Update status** - Mark tasks complete in .md and .json files

## 🚀 Your First Command

Run this now:
```bash
bash project-tasks/_check-status.sh
```

Then execute whatever task it recommends!

---

**Remember**: The system is designed to guide you. Trust the status checker and follow the task chain.