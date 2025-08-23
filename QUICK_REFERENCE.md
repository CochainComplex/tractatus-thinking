# MANDATORY Wittgenstein Thinking - Quick Reference Card

## IMPROVED Setup in 60 Seconds

### 1. Install (Choose One)

**Option A: Build from Source**
```bash
git clone https://gitlab.com/CochainComplex/tractatus-thinking.git
cd tractatus_thinking && npm install && npm run build
```

**Option B: NPM Global (once published)**
```bash
npm install -g tractatus_thinking
```

**Option C: NPX (no install needed)**
```bash
# Just configure Claude Desktop - npx handles the rest
```

### 2. Configure Claude Desktop

**Find config file:**
- Mac: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`
- Linux: `~/.config/Claude/claude_desktop_config.json`

**Add this configuration:**

For source build (use YOUR path):
```json
{
  "mcpServers": {
    "tractatus_thinking": {
      "command": "node",
      "args": ["/YOUR/ACTUAL/PATH/tractatus_thinking/dist/index.js"]
    }
  }
}
```

For npm global install:
```json
{
  "mcpServers": {
    "tractatus_thinking": {
      "command": "tractatus_thinking"
    }
  }
}
```

For npx (no install):
```json
{
  "mcpServers": {
    "tractatus_thinking": {
      "command": "npx",
      "args": ["-y", "tractatus_thinking@latest"]
    }
  }
}
```

### 3. Restart Claude & Look for 🔌

## 💬 Essential Commands

| What You Want | What to Say to Claude |
|--------------|----------------------|
| Start analysis | "Use Tractatus to analyze [concept]" |
| Add insight | "Add: [your proposition]" |
| See structure | "Show the full analysis" |
| Navigate | "Go to proposition 1.1" |
| Export | "Export as markdown" |
| Check logic | "Analyze the structure" |
| Fix mistake | "Undo the last change" |
| Revise | "Change 1.2 to say [new text]" |
| Reorganize | "Move 2.1 under proposition 1" |

##  Quick Examples

```
You: Use Tractatus to analyze "What is intelligence?"

Claude: 1. Intelligence is the capacity to acquire and apply knowledge
        1.1 Acquisition requires perception and memory
        1.2 Application requires reasoning and judgment
        1.3 Knowledge must be structured for use

You: Add that intelligence requires pattern recognition

Claude: 1.4 Intelligence identifies patterns in information
```

## 🔢 Numbering System
- `1` → Main idea
- `1.1` → Sub-point of 1
- `1.11` → Sub-point of 1.1 (NOT 1.1.1!)
- `2` → Second main idea

## Quick Reference Pro Tips
- Sessions last 24 hours
- Each proposition should express ONE idea
- Siblings must be logically independent
- Mark atomic propositions that can't decompose further

## Troubleshooting Not Working?
1. Check path is absolute (`/Users/...` not `./...`)
2. Restart Claude completely
3. Look for 🔌 icon in input area
4. Try: "Use tractatus_thinking tool with operation start"

**Ready? Start with:** "What is [something you want to understand]?"