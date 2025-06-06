# 🚀 Quick Start Guide

Get up and running with the Wittgenstein Thinking MCP Server in 5 minutes.

## 📋 Prerequisites

- **Node.js 18+** and **npm 9+**
- Basic understanding of philosophical concepts (helpful but not required)

## ⚡ Installation

```bash
# Clone and install
git clone https://github.com/your-org/wittgenstein-thinking.git
cd wittgenstein-thinking
npm install

# Build the project
npm run build
```

## 🔌 MCP Server Configuration

### For Claude Desktop

Add this to your `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS) or `%APPDATA%\Claude\claude_desktop_config.json` (Windows):

```json
{
  "mcpServers": {
    "wittgenstein-thinking": {
      "command": "node",
      "args": ["/absolute/path/to/wittgenstein-thinking/dist/index.js"],
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

### For Claude Code

Add this to your MCP settings or run:

```bash
# Install locally for Claude Code
claude mcp add . --scope local

# Or add manually to your MCP configuration
```

**MCP Configuration JSON:**
```json
{
  "name": "wittgenstein-thinking",
  "version": "1.0.0",
  "description": "Philosophical concept analysis using Wittgenstein's Tractatus method",
  "command": "node",
  "args": ["dist/index.js"],
  "capabilities": {
    "tools": [
      {
        "name": "tractatus_think",
        "description": "Analyze concepts hierarchically using Wittgenstein's method"
      },
      {
        "name": "navigate_proposition", 
        "description": "Navigate through the proposition tree structure"
      },
      {
        "name": "export_tractatus",
        "description": "Export analysis in markdown or JSON format"
      }
    ]
  }
}
```

### Usage in Claude

Once configured, you can use these commands in Claude:

```
# Initialize collaborative analysis
Use tractatus_think to start analyzing "What is machine learning?" with analytical style.

# Add your philosophical insights
Use add_proposition to add "Machine learning involves computational pattern recognition" to the session.

# Continue building analysis  
Use add_proposition with parent_number "1" to add your analysis of a component.

# Navigate your analysis
Navigate to proposition 1.2 in the current session.

# Export when complete
Export the current analysis as markdown with metadata.
```

## 🎯 What This Tool Does

The Wittgenstein Thinking MCP Server provides **collaborative philosophical analysis** using Ludwig Wittgenstein's **Tractatus Logico-Philosophicus** method. Unlike sequential thinking (temporal steps), this creates **hierarchical logical structure** for your ideas.

**Thinking Assistant Pattern:** You provide philosophical content, tool provides Tractatus numbering and validation.

**Think of it as:** Sequential thinking answers "HOW?", Wittgenstein thinking answers "WHAT IS?"

### 🔄 Perfect Drop-In Replacement for Sequential Thinking

This tool can be used alongside or instead of sequential thinking:
- **Before implementation:** Use Wittgenstein to understand "What IS the problem?"
- **When stuck:** Switch from "How do I...?" to "What IS...?" 
- **For architecture:** Understand requirements before designing solutions
- **For analysis:** Build structured logical decomposition collaboratively

See [USAGE-AS-SEQUENTIAL-REPLACEMENT.md](./USAGE-AS-SEQUENTIAL-REPLACEMENT.md) for complete workflow integration guide.

## 🔧 Local Testing Methods

### Method 1: Run the Test Suite (Recommended)
```bash
# Run all 130 tests to verify everything works
npm test

# Run with coverage report
npm run test:coverage

# Test specific components
npm run test:unit         # Core engine tests
npm run test:integration  # Full workflow tests
npm run test:philosophy   # Wittgenstein principle tests
```

### Method 2: Interactive MCP Testing
```bash
# Start the MCP server
npm run dev

# In another terminal, test with our validation script
npm run validate:mcp
```

### Method 3: Direct Tool Testing
```bash
# Test the core engine directly
node -e "
const { TractusEngine } = require('./dist/tractatus/engine.js');
const engine = new TractusEngine();
const result = engine.think('What is consciousness?');
console.log('Generated propositions:', result.propositions.size);
"
```

### Method 4: Example Scripts
```bash
# Run the provided examples
node examples/basic-usage.js        # Basic MCP operations
node examples/advanced-analysis.js  # Comparative analysis
node examples/custom-integration.js # Knowledge base building
```

## 🧠 Basic Usage

### 1. Initialize a Collaborative Analysis

**Input:** A concept or question you want to analyze
```typescript
// Using the MCP client
const result = await client.callTool({
  name: "tractatus_think",
  arguments: {
    initial_proposition: "What is artificial intelligence?",
    style: "analytical",        // analytical, exhaustive, or creative
    depth_limit: 5             // How deep to analyze (1-10)
  }
});
```

**Output:** Session ID and guidance for collaborative work
```
# 🧠 Wittgensteinian Analysis Initialized

**Topic:** What is artificial intelligence?
**Session ID:** abc-123-def-456

### 🎯 Your Next Steps:

1. **Add Your First Proposition**
   add_proposition({
     "session_id": "abc-123-def-456",
     "content": "YOUR analysis of what artificial intelligence is"
   })
```

### 2. Add Your Philosophical Analysis

```typescript
// Add your insights to the structure
const addResult = await client.callTool({
  name: "add_proposition",
  arguments: {
    session_id: "abc-123-def-456",
    content: "Artificial intelligence involves computational simulation of cognition"
  }
});
```

**Tool Response:** Proposition number and decomposition guidance
```
# ✅ Proposition Added

**Number:** 1
**Content:** Artificial intelligence involves computational simulation of cognition

## 🎯 Next Steps
This proposition can be further decomposed. Consider:
- Consider what components or aspects this proposition contains
```

### 3. Continue Building Your Analysis

```typescript
// Add child propositions based on your thinking
const childResult = await client.callTool({
  name: "add_proposition", 
  arguments: {
    session_id: "abc-123-def-456",
    parent_number: "1",
    content: "Computational processes can model cognitive functions"
  }
});
```

### 4. Navigate Your Analysis

```typescript
// Navigate to specific propositions
const navResult = await client.callTool({
  name: "navigate_proposition",
  arguments: {
    session_id: "abc-123-def-456",
    target: "1.1"              // Go to proposition 1.1
  }
});
```

### 5. Export Your Collaborative Work

```typescript
// Export as markdown or JSON
const exportResult = await client.callTool({
  name: "export_tractatus",
  arguments: {
    session_id: "abc-123-def-456",
    format: "markdown",        // or "json"
    include_metadata: true
  }
});
```

## 📊 Understanding the Output

### Proposition Numbering (Authentic Wittgenstein)
- **Main propositions:** 1, 2, 3...
- **Comments on 1:** 1.1, 1.2, 1.3...  
- **Comments on 1.1:** 1.11, 1.12, 1.13... (**NOT** 1.1.1!)

### Key Concepts
- **Silence Boundaries:** Analysis stops at metaphysical/ethical limits
- **Logical Independence:** Sibling propositions (1.1, 1.2) don't reference each other
- **Show vs Say:** The structure itself reveals what cannot be expressed in words

## 🔍 Quick Test Examples

### Test 1: Basic Collaborative Analysis
```bash
# Should initialize session with guidance
curl -X POST http://localhost:3000/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "tool": "tractatus_think",
    "arguments": {
      "initial_proposition": "What is knowledge?",
      "style": "analytical"
    }
  }'
# Returns session ID and instructions for add_proposition
```

### Test 2: Add Proposition Workflow
```bash
# Should add proposition with number assignment
curl -X POST http://localhost:3000/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "tool": "add_proposition",
    "arguments": {
      "session_id": "session-from-test-1",
      "content": "Knowledge involves justified true belief"
    }
  }'
# Returns proposition number "1" and decomposition suggestions
```

### Test 3: Complex Collaborative Analysis
```bash
# Should build multi-level structure through collaboration
# 1. Initialize
curl -X POST http://localhost:3000/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "tool": "tractatus_think",
    "arguments": {
      "initial_proposition": "What is a distributed system?",
      "style": "exhaustive",
      "depth_limit": 6
    }
  }'

# 2. Add root analysis (your insight)
curl -X POST http://localhost:3000/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "tool": "add_proposition", 
    "arguments": {
      "session_id": "session-id",
      "content": "Distributed systems coordinate multiple independent computers"
    }
  }'

# 3. Export collaborative result
curl -X POST http://localhost:3000/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "tool": "export_tractatus",
    "arguments": {
      "session_id": "session-id", 
      "format": "markdown"
    }
  }'
```

## ✅ Verification Checklist

Run these to confirm everything works:

```bash
# 1. Core functionality
npm test                    # Should show 130/130 tests passing

# 2. Build system  
npm run build              # Should complete without errors

# 3. Type checking
npm run typecheck          # Core files should compile cleanly

# 4. MCP integration
npm run validate:mcp       # Should test all 3 tools successfully

# 5. Example execution
node examples/basic-usage.js  # Should run without errors
```

## 🚨 Troubleshooting

### Common Issues

**"Session not found"**
- Sessions expire after 24 hours
- Use the session ID returned by `tractatus_think`

**"Silence boundary reached"**  
- Expected behavior for metaphysical topics
- Try rephrasing as a more concrete question

**"TypeScript errors in examples"**
- Examples work functionally despite some strict mode violations
- Core functionality (src/) is fully type-safe

**"Port already in use"**
- Change port in package.json or kill existing process
- `pkill -f "node.*dist/index.js"`

### Performance Expectations

- **Typical analysis:** 1-3 seconds
- **Complex analysis:** 5-10 seconds  
- **Memory usage:** ~50MB per session
- **Session capacity:** 100 concurrent sessions

## 🎯 Next Steps

1. **Try the examples:** Run `node examples/basic-usage.js`
2. **Read the philosophy:** Check `.claude/wittgenstein-philosophy.md`
3. **Explore the API:** See `docs/API.md` for complete reference
4. **Build something:** Use `examples/custom-integration.js` as template

## 🆘 Getting Help

1. **Check the FAQ:** `docs/FAQ.md`
2. **Run the tests:** `npm test` (if they pass, server is working)
3. **Review examples:** `docs/EXAMPLES.md` has usage patterns
4. **Open an issue:** Include test output and error messages

---

**Ready to think philosophically? Start with:** `npm test && node examples/basic-usage.js` 🧠✨