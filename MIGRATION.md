# Migration Guide: tractatus → tractatus_thinking

## Overview

The `tractatus` package has been renamed to `tractatus_thinking` to provide better clarity about the tool's purpose and distinguish it from other tractatus-related packages. This guide helps existing users migrate from the previous `tractatus` naming.

## What's Changed

### Package Name
- **Old**: `tractatus`
- **New**: `tractatus_thinking`

### Server Name
- **Old**: `tractatus`  
- **New**: `tractatus_thinking`

### Tool Name (Unchanged)
- **Still**: `tractatus_thinking` - The tool name remains the same!

### Functionality (Unchanged)
- ALWAYS DO All operations work identically
- ALWAYS DO Same philosophical principles
- ALWAYS DO Same API and parameters
- ALWAYS DO Same output formats

## Migration Steps

### 1. Update Package Installation

If you installed globally:
```bash
# Uninstall old package
npm uninstall -g tractatus

# Install new package  
npm install -g tractatus_thinking
```

If you installed locally:
```bash
# Update package.json dependency
# Change: "tractatus": "^3.1.0"
# To: "tractatus_thinking": "^3.1.0"

# Then reinstall
npm install
```

### 2. Update MCP Configuration

#### Claude Desktop Configuration

Update your `claude_desktop_config.json`:

**Before:**
```json
{
  "mcpServers": {
    "tractatus": {
      "command": "node",
      "args": ["/path/to/tractatus/dist/index.js"]
    }
  }
}
```

**After:**
```json
{
  "mcpServers": {
    "tractatus_thinking": {
      "command": "node",
      "args": ["/path/to/tractatus_thinking/dist/index.js"]
    }
  }
}
```

#### Claude Code Configuration

If using Claude Code, reinstall with the new name:
```bash
claude mcp uninstall tractatus
claude mcp add . --scope local  # From the tractatus_thinking directory
```

### 3. Update Your Scripts

If you have scripts or automation using the old name:

**Before:**
```bash
tractatus
```

**After:**
```bash
tractatus_thinking
```

### 4. Update Import Statements (If Using as Library)

If you're importing the package in your code:

**Before:**
```typescript
import { TractusThinkHandler } from 'tractatus';
```

**After:**
```typescript
import { TractusThinkHandler } from 'tractatus_thinking';
```

## Tool Usage (No Changes Needed!)

The `tractatus_thinking` tool works exactly the same:

```typescript
// This remains unchanged!
tractatus_thinking({
  operation: "start",
  concept: "What is knowledge?",
  style: "analytical"
})
```

## Why the Change?

**Enhanced Clarity**: The name "tractatus_thinking" is:
- More descriptive of the tool's purpose (thinking methodology)
- Avoids confusion with other tractatus-related packages
- Still maintains the philosophical reference
- Makes the thinking aspect explicit

**Same Philosophical Rigor**: Despite the name change, you get:
- Complete Wittgensteinian logical analysis
- All silence boundaries and safeguards  
- Full Tractus numbering system (1, 1.1, 1.11)
- Same rigorous philosophical approach to concept decomposition

## Compatibility Notes

### Version Compatibility
- `tractatus_thinking@3.1.0` is functionally equivalent to `tractatus@3.1.0`
- All sessions and data structures remain compatible
- No breaking changes in functionality

### Philosophical Integrity
- The tool still implements Wittgenstein's Tractatus Logico-Philosophicus method
- All philosophical principles are preserved
- Documentation still references the same philosophical foundations

## Quick Reference

| Component | Old Name | New Name |
|-----------|----------|----------|
| Package | tractatus | tractatus_thinking |
| Server | tractatus | tractatus_thinking |
| Command | tractatus | tractatus_thinking |
| Tool | tractatus_thinking | tractatus_thinking (unchanged) |
| Operations | All unchanged | All unchanged |

---

# Previous Migration: wittgenstein-thinking → tractatus

## Overview

The `wittgenstein-thinking` package was previously renamed to `tractatus` to make it more approachable while preserving all philosophical depth and functionality. This guide helps users understand the previous migration.

## What's Changed

### Package Name
- **Old**: `wittgenstein-thinking`
- **New**: `tractatus`

### Server Name
- **Old**: `wittgenstein-thinking`  
- **New**: `tractatus`

### Tool Name (Unchanged)
- **Still**: `tractatus_thinking` - The tool name remains the same!

### Functionality (Unchanged)
- ALWAYS DO All operations work identically
- ALWAYS DO Same philosophical principles
- ALWAYS DO Same API and parameters
- ALWAYS DO Same output formats

## Migration Steps

### 1. Update Package Installation

If you installed globally:
```bash
# Uninstall old package
npm uninstall -g wittgenstein-thinking

# Install new package  
npm install -g tractatus
```

If you installed locally:
```bash
# Update package.json dependency
# Change: "wittgenstein-thinking": "^3.0.0"
# To: "tractatus": "^3.0.0"

# Then reinstall
npm install
```

### 2. Update MCP Configuration

#### Claude Desktop Configuration

Update your `claude_desktop_config.json`:

**Before:**
```json
{
  "mcpServers": {
    "wittgenstein-thinking": {
      "command": "node",
      "args": ["/path/to/wittgenstein-thinking/dist/index.js"]
    }
  }
}
```

**After:**
```json
{
  "mcpServers": {
    "tractatus": {
      "command": "node",
      "args": ["/path/to/tractatus/dist/index.js"]
    }
  }
}
```

#### Claude Code Configuration

If using Claude Code, reinstall with the new name:
```bash
claude mcp uninstall wittgenstein-thinking
claude mcp add . --scope local  # From the tractatus directory
```

### 3. Update Your Scripts

If you have scripts or automation using the old name:

**Before:**
```bash
wittgenstein-thinking
```

**After:**
```bash
tractatus
```

### 4. Update Import Statements (If Using as Library)

If you're importing the package in your code:

**Before:**
```typescript
import { TractusThinkHandler } from 'wittgenstein-thinking';
```

**After:**
```typescript
import { TractusThinkHandler } from 'tractatus';
```

## Tool Usage (No Changes Needed!)

The `tractatus_thinking` tool works exactly the same:

```typescript
// This remains unchanged!
tractatus_thinking({
  operation: "start",
  concept: "What is knowledge?",
  style: "analytical"
})
```

## Compatibility Notes

### Version Compatibility
- `tractatus@3.0.0` is functionally equivalent to `wittgenstein-thinking@3.0.0`
- All sessions and data structures remain compatible
- No breaking changes in functionality

### Philosophical Integrity
- The tool still implements Wittgenstein's Tractatus Logico-Philosophicus method
- All philosophical principles are preserved
- Documentation still references the philosophical foundations

## Why the Change?

**Improved Accessibility**: The name "tractatus" is:
- Shorter and easier to type
- Less intimidating for new users
- Still references the philosophical method
- Maintains uniqueness in the ecosystem

**Same Power**: Despite the simpler name, you get:
- Complete Wittgensteinian logical analysis
- All silence boundaries and safeguards
- Full Tractatus numbering system (1, 1.1, 1.11)
- Same rigorous philosophical approach

## Troubleshooting

### Issue: "Command not found: tractatus"
**Solution**: Ensure you've installed the new package globally:
```bash
npm install -g tractatus
```

### Issue: "MCP tool not found"
**Solution**: Update your MCP configuration to use the new server name "tractatus"

### Issue: "Cannot find module 'tractatus'"
**Solution**: Update your package.json dependencies and run `npm install`

### Issue: Sessions from old version
**Solution**: All sessions are fully compatible - no action needed

## Getting Help

- **Documentation**: See the updated [README.md](./README.md)
- **Issues**: Report problems at the [GitHub repository](https://github.com/your-repo/tractatus/issues)
- **Philosophy Guide**: Unchanged at [.claude/wittgenstein-philosophy.md](./.claude/wittgenstein-philosophy.md)

## Quick Reference

| Component | Old Name | New Name |
|-----------|----------|----------|
| Package | wittgenstein-thinking | tractatus |
| Server | wittgenstein-thinking | tractatus |
| Command | wittgenstein-thinking | tractatus |
| Tool | tractatus_thinking | tractatus_thinking (unchanged) |
| Operations | All unchanged | All unchanged |

---

*The philosophical depth remains while the entry point becomes more approachable. Welcome to Tractatus!*