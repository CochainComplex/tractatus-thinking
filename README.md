# Tractatus Thinking

**Logical concept analysis through structured decomposition**

<p align="center">
  <img src="robot-thinker.gif" alt="Tractatus Thinking - Where AI meets philosophical analysis" width="400">
</p>

[![MCP Compatible](https://img.shields.io/badge/MCP-compatible-blue)](https://modelcontextprotocol.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](https://www.typescriptlang.org/)
[![Tests](https://img.shields.io/badge/tests-218%20passing-brightgreen)](./tests)
[![Coverage](https://img.shields.io/badge/coverage-73%25-yellow)](./coverage)

A Model Context Protocol (MCP) server that breaks down complex concepts into their fundamental logical components. Based on Wittgenstein's Tractatus method, it helps AI assistants analyze ideas systematically through hierarchical propositions.

## MANDATORY What Makes Tractatus Powerful?

**Break through confused thinking** - When ideas feel tangled or definitions seem circular, Tractatus reveals the hidden structure beneath, showing you exactly how concepts relate to each other.

**Find what's really required** - Discover the difference between what must be true (multiplicative requirements) and what just happens to be common (additive features). This clarity transforms decision-making.

**Build precise understanding** - Move beyond vague intuitions to exact definitions. Perfect for technical documentation, system design, and anywhere precision matters.

### The Problem with Natural Language
When we think in natural language, we unconsciously bundle multiple ideas together: "Good code is clean, maintainable, and scalable." But what exactly makes code "clean"? How does cleanliness relate to maintainability? Are they always connected?

### The Tractatus Solution
This tool forces you to decompose bundled thoughts into atomic propositions, revealing:
- **Hidden assumptions** you didn't know you were making
- **Logical dependencies** between concepts
- **Structural relationships** that natural language conceals
- **Precise definitions** instead of vague intuitions

## IMPROVED Quick Start

**New users: See [QUICKSTART.md](QUICKSTART.md) for detailed setup instructions with examples!**

### 1. Install (Choose One Method)

#### Option A: Build from Source
```bash
git clone https://gitlab.com/CochainComplex/tractatus-thinking.git
cd tractatus_thinking
npm install
npm run build
```

#### Option B: NPM Global (once published)
```bash
npm install -g tractatus_thinking
```

#### Option C: NPX (no installation)
Use directly in Claude Desktop config without installing (see step 2)

### 2. Configure Claude Desktop

Find your config file:
- **Mac:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`
- **Linux:** `~/.config/Claude/claude_desktop_config.json`

Add the appropriate configuration:

**For Source Build (Option A):**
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

**For NPM Global (Option B):**
```json
{
  "mcpServers": {
    "tractatus_thinking": {
      "command": "tractatus_thinking"
    }
  }
}
```

**For NPX (Option C - no install needed):**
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

### 3. Restart Claude & Use
1. Fully restart Claude Desktop
2. Look for the plug icon in the input area
3. Start analyzing:
```
"Use Tractatus thinking to analyze what makes code maintainable"
"Help me understand the concept of technical debt using Tractatus"
"Break down what artificial intelligence really is"
```

**Need help?** Check [QUICKSTART.md](QUICKSTART.md) for troubleshooting and more examples!

##  What It Does

Tractatus Thinking transforms vague concepts into precise logical structures. Instead of circular definitions and bundled ideas, you get:

- **Atomic propositions** - Each idea expressed as a single, clear statement
- **Logical hierarchy** - Numbered structure showing exact relationships (1, 1.1, 1.11)
- **Hidden dependencies** - Reveals which factors must ALL be true vs optional additions
- **Precise definitions** - No more "you know what I mean" - everything explicit

### Example: "What Makes a Startup Successful?"

**Natural Thinking** produces: Team, funding, market fit, timing, execution...

**Tractatus Thinking** reveals:
```
1. Startup success requires value creation
   1.1 Value emerges from solving real problems
   1.2 Problems must affect enough people
   1.3 Solutions must be technically feasible
2. Startup success requires market fit
   2.1 Product capabilities match user needs
   2.2 Pricing matches perceived value
3. Startup success requires execution capability
   3.1 Team can build the solution
   3.2 Resources sustain operations
```

Notice how Tractatus separates three **independent** requirements (multiplication, not addition) - missing any one means failure, which natural language obscures.

## Usage Examples

### Basic Analysis
```
You: "Use Tractatus to analyze what makes code maintainable"

Claude: Starting Tractatus analysis...

1. Maintainable code enables efficient modification
   1.1 Modifications require understanding existing code
   1.2 Understanding requires clear structure
   1.3 Clear structure emerges from consistent patterns
2. Maintainable code minimizes change impact
   2.1 Changes isolated through loose coupling
   2.2 Dependencies made explicit
```

### Interactive Building
```
You: "Help me understand what makes a good API using Tractatus thinking"

Claude: Let's build this together. What's your first insight about good APIs?

You: "They should be easy to use"

Claude: Added as proposition 1. But "easy to use" bundles multiple concepts.
Can you identify what specifically makes an API easy to use?

You: "Clear naming and consistent patterns"

Claude: Excellent! I'll add these as:
1.1 Clear naming reveals intent
1.2 Consistent patterns reduce cognitive load
```



##  Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build

# Run tests
npm test              # All 218 tests
npm run test:coverage # With coverage report (73%)

# Type checking
npm run typecheck

# Linting
npm run lint
```

##  Technical Details

### MCP Tool Operations

The `tractatus_thinking` tool supports these operations:

- **start** - Begin analyzing a concept
- **add** - Add propositions to the logical structure
- **navigate** - Move through the proposition tree
- **analyze** - Check structure completeness
- **export** - Export analysis (markdown/json)
- **revise** - Update proposition content
- **move** - Restructure propositions

## Philosophical Foundation

### Core Principles
- **Tractatus Structure**: Propositions numbered 1, 1.1, 1.11 (not 1.1.1)
- **Atomic Thoughts**: Each proposition expresses exactly one idea
- **Logical Independence**: Sibling propositions are independent
- **Silence Boundaries**: Stops at metaphysical/ethical limits

## Project Structure

```
tractatus_thinking/
├── src/                # TypeScript source
│   ├── tractatus/      # Core engine
│   ├── handlers/       # MCP handlers
│   ├── utils/          # Utilities
│   └── index.ts        # Entry point
├── tests/              # Test suite (218 tests)
├── dist/               # Built output
└── package.json        # Dependencies
```

## WHEN IN DOUBT Requirements

- Node.js 18+
- npm 9+

## MANDATORY Context7 Integration

This MCP server follows Context7 best practices for optimal LLM integration:

### Design Patterns
- **Single Tool, Multiple Operations**: Clean API with 8 distinct operations
- **Stateful Sessions**: 24-hour persistence for complex analysis workflows
- **Structured Output**: Consistent markdown formatting for all responses
- **Progressive Disclosure**: Completeness scoring guides when to stop analysis

### Performance & Reliability
- **Response Time**: <100ms for all operations
- **Error Handling**: Descriptive error codes with philosophical context
- **Type Safety**: Full TypeScript with strict mode
- **Test Coverage**: 218 tests ensuring reliability

### Philosophical Compliance
- **Atomic Propositions**: Automatic detection of bundled concepts
- **Logical Independence**: Validation of sibling relationships
- **Silence Boundaries**: Enforcement of Wittgenstein's limits
- **Tractatus Numbering**: Proper hierarchical structure (1, 1.1, 1.11)

### Integration Examples
See `/examples` directory for:
- Basic usage patterns
- Advanced features walkthrough
- MCP integration guide
- Hybrid thinking workflows

## Troubleshooting

- **MCP not connecting**: Ensure absolute path in claude_desktop_config.json
- **Session expired**: Sessions last 24 hours, start a new analysis
- **Tests failing**: Run `npm test` for details

## About the Method

Based on Ludwig Wittgenstein's "Tractatus Logico-Philosophicus" (1921), this tool implements a hierarchical proposition system where complex ideas decompose into atomic truths. The method respects philosophical boundaries - stopping at metaphysical limits where "one must be silent."

## License

MIT License - see [LICENSE](./LICENSE) file for details.



## Acknowledgments

- Ludwig Wittgenstein for the Tractatus Logico-Philosophicus
- The Model Context Protocol team
- Contributors to this implementation
- Inspired by the discovery of [structured thinking's power with AI](https://www.reddit.com/r/ChatGPTPro/comments/1k35mdb/i_accidentally_invented_a_new_kind_of_ai_prompt/)



**A production-ready philosophical thinking tool for the age of AI reasoning.**

---

## License

MIT License - Copyright (c) 2025 Alexander Warth

See [LICENSE](LICENSE) file for details.
