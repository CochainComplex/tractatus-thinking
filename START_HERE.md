# 🚨 START HERE - Wittgenstein MCP Task System

**If you're a new Claude Code instance, this is your entry point!**

## 🎯 Quick Orientation (15 seconds)

You're working on a **Wittgenstein MCP Server** project with a task management system.

### Your First Commands:
```bash
# 1. Ensure you're in the right directory
pwd
# Should show: /home/awarth/Devstuff/wittgenstein-thinking

# 2. Check task system status
ls project-tasks/
# Should show: _manager.md, _check-status.sh, and task folders

# 3. Run the status checker
bash project-tasks/_check-status.sh
```

## 🔍 If Something Goes Wrong

### Can't find project-tasks folder?
```bash
find . -name "_manager.md" -type f 2>/dev/null
```

### Script won't run?
```bash
chmod +x project-tasks/_check-status.sh
bash project-tasks/_check-status.sh
```

### Need to understand the project?
```bash
cat project-tasks/_manager.md
```

## 📋 Task System Overview

The project uses an **11-task system** organized in 5 phases:
1. Foundation (Tasks 01-02) - Type system
2. Testing (Tasks 03-04) - Test preparation  
3. Implementation (Tasks 05-07) - Core features
4. Integration (Tasks 08-09) - MCP setup
5. Completion (Tasks 10-11) - Polish

## 🚀 Your Next Action

Run this command to see what to do next:
```bash
bash project-tasks/_check-status.sh
```

The output will tell you EXACTLY which task to work on.

---
**Remember**: The task system is self-guiding. Trust the status checker!