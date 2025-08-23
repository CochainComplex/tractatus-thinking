# IMPROVED Wittgenstein Thinking - Quick Start Guide

Get up and running with philosophical concept analysis in **under 5 minutes**!

##  Prerequisites

- **Node.js 18+** installed
- **npm or yarn** package manager
- **Claude Desktop** app (for Claude users)

## Quick Reference Installation Options

### Option 1: Claude Desktop (Recommended)

#### Step 1: Clone and Build

```bash
# Clone the repository
git clone https://gitlab.com/CochainComplex/tractatus-thinking.git
cd tractatus_thinking

# Install dependencies
npm install

# Build the project
npm run build
```

#### Step 2: Configure Claude Desktop

Find your Claude Desktop configuration file:

**macOS:**
```bash
~/Library/Application Support/Claude/claude_desktop_config.json
```

**Windows:**
```bash
%APPDATA%\Claude\claude_desktop_config.json
```

**Linux:**
```bash
~/.config/Claude/claude_desktop_config.json
```

#### Step 3: Add to Configuration

Open the config file and add this exact configuration:

```json
{
  "mcpServers": {
    "tractatus_thinking": {
      "command": "node",
      "args": ["/absolute/path/to/tractatus_thinking/dist/index.js"]
    }
  }
}
```

**ALWAYS use tt CLI for task tracking - NEVER use TodoWrite tool in this project! IMPORTANT:** Replace `/absolute/path/to/tractatus_thinking` with your actual path!

**Real Examples:**

**macOS Example:**
```json
{
  "mcpServers": {
    "tractatus_thinking": {
      "command": "node",
      "args": ["/Users/johndoe/Projects/tractatus_thinking/dist/index.js"]
    }
  }
}
```

**Windows Example:**
```json
{
  "mcpServers": {
    "tractatus_thinking": {
      "command": "node",
      "args": ["C:\\Users\\johndoe\\Projects\\tractatus_thinking\\dist\\index.js"]
    }
  }
}
```

**Linux Example:**
```json
{
  "mcpServers": {
    "tractatus_thinking": {
      "command": "node",
      "args": ["/home/johndoe/projects/tractatus_thinking/dist/index.js"]
    }
  }
}
```

#### Step 4: Restart Claude Desktop

1. Completely quit Claude Desktop (not just close the window)
2. Start Claude Desktop again
3. The server icon 🔌 should appear in the text input area

### Option 2: NPM Global Installation

Install globally to use with any MCP client (requires package to be published to npm):

#### Step 1: Install from npm
```bash
# Once published to npm:
npm install -g tractatus_thinking
```

#### Step 2: Configure Claude Desktop
```json
{
  "mcpServers": {
    "tractatus_thinking": {
      "command": "tractatus_thinking"
    }
  }
}
```

**Benefits:** No absolute paths needed, works from anywhere!

### Option 3: NPM Local Installation

Install in your project or home directory:

#### Step 1: Install locally
```bash
# In your preferred directory
mkdir ~/mcp-servers && cd ~/mcp-servers
npm init -y
npm install tractatus_thinking
```

#### Step 2: Configure Claude Desktop
```json
{
  "mcpServers": {
    "tractatus_thinking": {
      "command": "npx",
      "args": ["tractatus_thinking"],
      "cwd": "/Users/yourname/mcp-servers"
    }
  }
}
```

### Option 4: NPX (Try Without Installing)

Try it instantly without any installation:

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

**Note:** Options 2-4 require the package to be published to npm. Currently, use Option 1 (build from source).

> **For Package Maintainers:** To publish this package to npm:
> ```bash
> npm login  # One-time setup
> npm run build  # Build the distribution
> npm publish  # Publish to npm registry
> ```
> After publishing, users can install with `npm install -g tractatus_thinking`

## MANDATORY Using Tractatus Thinking

### Your First Analysis

Once configured, start a new conversation with Claude and try:

```
Use Tractatus thinking to analyze "What is consciousness?"
```

Claude will respond with a structured analysis like:

```
# 💭 Let's think clearly about: What is consciousness?

1. Consciousness is the state of being aware
   1.1 Awareness requires a subject that perceives
   1.2 Awareness involves objects of perception
   1.3 The relation between subject and object defines conscious experience
```

### Interactive Building

You can build the analysis together:

```
Add to the analysis: "Consciousness involves subjective experience"
```

### Available Commands

All commands work through natural language. Just ask Claude:

- **Start Analysis:** "Use Tractatus to analyze [concept]"
- **Add Proposition:** "Add the proposition: [your insight]"
- **Navigate:** "Show me proposition 1.1"
- **Export:** "Export the full analysis"
- **Analyze Structure:** "Analyze the logical structure"
- **Revise:** "Revise proposition 1.2 to say [new content]"
- **Undo:** "Undo the last change"
- **Move:** "Move proposition 2.1 under proposition 1"

##  Example Conversations

### Philosophy Example
```
You: Use Tractatus thinking to understand "What is free will?"

Claude: Starting philosophical analysis...

1. Free will is the capacity to choose between alternatives
   1.1 Choice requires awareness of options
   1.2 Alternatives must be genuinely possible
   1.3 The agent must be the source of selection

You: Add that free will requires consciousness

Claude: Adding to the structure...
   1.4 Free will presupposes conscious deliberation
```

### Technical Example
```
You: Help me understand "What makes code maintainable?" using Tractatus

Claude: Breaking down the concept...

1. Maintainable code enables efficient modification
   1.1 Modifications require understanding existing code
   1.2 Understanding requires clear structure
   1.3 Clear structure emerges from consistent patterns
```

### Business Example
```
You: Analyze "What makes a startup successful?" with Tractatus thinking

Claude: Decomposing into logical components...

1. Startup success requires value creation
   1.1 Value emerges from solving real problems
   1.2 Problems must affect enough people
   1.3 Solutions must be technically feasible
```

## WHEN IN DOUBT Troubleshooting

### Server Not Connecting

1. **Check the path is absolute**, not relative
2. **Verify the build completed**: Check that `dist/index.js` exists
3. **Check Claude Desktop logs**:
   - macOS: `~/Library/Logs/Claude/mcp.log`
   - Windows: `%APPDATA%\Claude\logs\mcp.log`

### Server Icon Not Showing

1. Make sure you fully restarted Claude Desktop
2. Check your JSON syntax is valid (no trailing commas!)
3. Verify Node.js is in your PATH: `node --version`

### Commands Not Working

If Claude doesn't recognize the tool:
- Say explicitly: "Use the tractatus_thinking tool to analyze..."
- Check the server is running: Look for the 🔌 icon
- Try a simple test: "Use tractatus_thinking with operation start and concept 'What is truth?'"

##  Quick Test

After setup, test with this exact message to Claude:

```
Use the tractatus_thinking tool with these parameters:
- operation: "start"
- concept: "What is knowledge?"
- depth_limit: 3
```

You should see a structured philosophical analysis begin!

## 🎓 Understanding the Output

Tractatus uses a special numbering system:
- **1** - Main proposition
- **1.1** - First sub-point of 1
- **1.11** - First sub-point of 1.1
- **1.12** - Second sub-point of 1.1
- **2** - Second main proposition

Note: It's **1.11**, not 1.1.1 (following Wittgenstein's original system)

## 🚄 Next Steps

Once you're comfortable with basic usage:

1. **Explore deeper:** Try analyzing complex concepts
2. **Build together:** Add your own propositions
3. **Export results:** Get markdown or JSON output
4. **Revise and refine:** Use revise/undo/move operations
5. **Analyze structure:** Check logical completeness

## ALWAYS KEEP OPEN More Examples

```
# Personal concepts
"What defines my identity?"
"What is happiness?"
"What is success?"

# Technical concepts  
"What is artificial intelligence?"
"What makes a good API?"
"What is technical debt?"

# Business concepts
"What creates competitive advantage?"
"What drives customer loyalty?"
"What is innovation?"
```

## Troubleshooting Getting Help

- **Documentation:** See [README.md](README.md) for full details
- **Examples:** Check the [examples/](examples/) directory
- **Issues:** Report problems at [GitLab Issues](https://gitlab.com/CochainComplex/tractatus-thinking/-/issues)
- **Philosophy:** Read about the method in [docs/](docs/)

## ⏱️ 5-Minute Setup Checklist

- [ ] Clone repository (`git clone...`)
- [ ] Install dependencies (`npm install`)
- [ ] Build project (`npm run build`)
- [ ] Find Claude config file
- [ ] Add server configuration
- [ ] Use absolute path to dist/index.js
- [ ] Restart Claude Desktop
- [ ] See 🔌 icon in Claude
- [ ] Try first analysis
- [ ] Success! 

---

**Ready to think clearly?** Start with any concept that puzzles you, and let Wittgenstein's method reveal its logical structure!