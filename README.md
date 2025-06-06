# Wittgenstein Thinking MCP Server

[![Test Coverage](https://img.shields.io/badge/coverage-70%25-brightgreen)](./coverage)
[![Build Status](https://img.shields.io/badge/build-passing-brightgreen)](./tests)
[![MCP Compatible](https://img.shields.io/badge/MCP-compatible-blue)](https://modelcontextprotocol.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](https://www.typescriptlang.org/)

A **collaborative philosophical thinking tool** that implements Ludwig Wittgenstein's Tractatus Logico-Philosophicus method for hierarchical logical analysis. This MCP (Model Context Protocol) server provides structure management for building logical decompositions together with AI systems.

**Thinking Assistant Pattern**: You provide the philosophical content, the tool provides Tractatus numbering, validation, and navigation. Together you build hierarchical logical analysis that reveals the structure of ideas.

### Example Collaborative Analysis
**Process:** Interactive thinking assistant workflow

**Step 1:** Initialize analysis session
```bash
tractatus_think("What is consciousness?")
# Returns session ID and guidance
```

**Step 2:** You add your philosophical insights
```bash
add_proposition({
  session_id: "abc-123",
  content: "Consciousness involves subjective experience"
})
# Tool assigns number "1" and suggests decomposition
```

**Step 3:** Continue building your analysis
```bash
add_proposition({
  session_id: "abc-123", 
  parent_number: "1",
  content: "Subjective experience has qualitative properties"
})
# Tool assigns "1.1" and validates logical structure
```

**Result:** Your collaborative philosophical analysis
```
1     Consciousness involves subjective experience
1.1   Subjective experience has qualitative properties  
1.11  These properties are known as qualia
1.12  Qualia cannot be fully described in physical terms
[YOU provide all content - tool provides structure and numbering]
```

### Key Features
- **Hierarchical Analysis**: Uses Tractatus numbering (1, 1.1, 1.11, not 1.1.1)
- **Silence Boundaries**: Respects metaphysical limits of language
- **Session Management**: Persistent thinking sessions with navigation
- **Multiple Export Formats**: Markdown, JSON, with metadata
- **Philosophical Accuracy**: Faithful to Wittgenstein's method

## 🚀 Quick Start

### Installation
```bash
# Clone the repository
git clone https://github.com/your-org/wittgenstein-thinking.git
cd wittgenstein-thinking

# Install dependencies
npm install

# Build the project
npm run build
```

### MCP Configuration

**For Claude Desktop**, add to `claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "wittgenstein-thinking": {
      "command": "node",
      "args": ["/absolute/path/to/wittgenstein-thinking/dist/index.js"],
      "env": { "NODE_ENV": "production" }
    }
  }
}
```

**For Claude Code**:
```bash
claude mcp add . --scope local
```

See [QUICKSTART.md](./QUICKSTART.md) for detailed setup and testing instructions.

### MCP Tools
This server provides four main tools for collaborative philosophical analysis:

1. **`tractatus_think`** - Initialize empty analysis session with guidance
2. **`add_proposition`** - Add YOUR propositions to the logical structure
3. **`navigate_proposition`** - Navigate through your proposition trees
4. **`export_tractatus`** - Export your completed analysis in various formats

## 📖 API Reference

### `tractatus_think`
Initializes an empty Wittgensteinian analysis session. You must add propositions using `add_proposition`.

```typescript
// Parameters
{
  initial_proposition: string;  // The concept to analyze
  style?: 'analytical' | 'exhaustive' | 'creative';  // Analysis style
  depth_limit?: number;         // Maximum proposition depth
}

// Returns: Session ID and guidance on how to proceed
```

**Example:**
```bash
{
  "initial_proposition": "What is artificial intelligence?",
  "style": "analytical",
  "depth_limit": 4
}
```

### `add_proposition`
Add YOUR philosophical proposition to the analysis tree with automatic Tractatus numbering.

```typescript
// Parameters
{
  session_id: string;           // Session from tractatus_think
  content: string;              // YOUR philosophical proposition
  parent_number?: string;       // Parent proposition (null for root)
  decomposition_type?: string;  // Type of logical decomposition
}

// Returns: Proposition number and feedback
```

**Example:**
```bash
{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "content": "Artificial intelligence involves computational simulation of cognition",
  "parent_number": null
}
```

### `navigate_proposition` 
Navigate through the proposition tree structure.

```typescript
// Parameters
{
  session_id: string;           // Active session ID
  target: string | 'root' | 'parent' | 'child' | 'sibling';
  child_index?: number;         // For child navigation
}

// Returns: Current position and navigation options
```

### `export_tractatus`
Export your completed analysis in various formats.

```typescript
// Parameters
{
  session_id: string;           // Session to export
  format?: 'markdown' | 'json'; // Export format
  include_metadata?: boolean;   // Include session metadata
}

// Returns: Formatted export string
```

## 🧠 Philosophical Foundation

This implementation follows core Wittgensteinian principles:

### 1. Tractatus Structure
- Propositions numbered: 1, 1.1, 1.11, 1.12 (not 1.1.1)
- Each level elaborates the previous
- Siblings are logically independent

### 2. Silence Boundaries  
- Analysis stops at metaphysical/ethical limits
- Implements "Whereof one cannot speak, thereof one must be silent"
- Prevents infinite regress into the unsayable

### 3. Show vs Say
- The logical structure shows what cannot be said
- Form reveals content beyond explicit propositions
- Relationships emerge from the hierarchy itself

## 📁 Project Structure

```
wittgenstein-thinking/
├── README.md                        # This file
├── CLAUDE.md                        # Claude-specific instructions  
├── src/                             # Source code
│   ├── types/                       # ✅ TypeScript definitions
│   ├── tractatus/                   # ✅ Core thinking engine
│   │   ├── engine.ts               # Main TractusEngine implementation
│   │   └── index.ts                # Public exports
│   ├── handlers/                    # ✅ MCP tool handlers
│   │   ├── tractatus_think.ts      # Primary thinking handler
│   │   ├── navigate.ts             # Navigation handler
│   │   ├── export.ts               # Export handler
│   │   ├── session-manager.ts      # Session management
│   │   └── index.ts                # Handler exports
│   ├── utils/                       # ✅ Utility functions
│   │   ├── numbering-system.ts     # Tractatus numbering logic
│   │   ├── silence-detector.ts     # Boundary detection
│   │   ├── formatter.ts            # Export formatting
│   │   └── index.ts                # Utility exports
│   ├── schemas/                     # Zod validation schemas
│   └── index.ts                     # MCP server entry point
├── tests/                           # ✅ Comprehensive test suite (70% coverage)
│   ├── unit/                        # Unit tests for all components
│   ├── integration/                 # Full workflow integration tests
│   ├── philosophy/                  # Wittgenstein principle tests
│   └── fixtures/                    # Test data and utilities
├── docs/                            # Documentation (see docs/README.md)
├── examples/                        # Usage examples
├── dist/                            # Built JavaScript output
└── project-tasks/                   # Development task system
```

## 🔧 Development

### Prerequisites
- Node.js 18+ 
- npm 9+
- TypeScript 5+

### Setup
```bash
git clone <repository-url>
cd wittgenstein-thinking
npm install
npm run build
```

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm test             # Run test suite  
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Generate coverage report
npm run typecheck    # TypeScript type checking
npm run lint         # ESLint code checking
```

### Running Tests
```bash
# All tests (130 tests, 70% coverage)
npm test

# Specific test suites
npm run test:unit         # Unit tests only
npm run test:integration  # Integration tests only
npm run test:philosophy   # Philosophy principle tests

# With coverage
npm run test:coverage
```

## ⚙️ Technical Architecture

### Core Components

- **TractusEngine**: The philosophical reasoning engine that manages logical structure and Tractatus numbering
- **SessionManager**: Manages persistent thinking sessions with TTL and cleanup
- **MCP Handlers**: Four tools exposing collaborative analysis functionality via Model Context Protocol
- **Utilities**: Numbering system, silence detection, and formatting helpers
- **Type System**: Comprehensive TypeScript definitions for philosophical concepts

### Built With
- **TypeScript 5.x** (strict mode) 
- **Vitest** (testing framework)
- **MCP SDK** (Model Context Protocol)
- **Zod** (schema validation)
- **UUID** (session management)

### Key Dependencies
```json
{
  "@modelcontextprotocol/sdk": "^1.0.0",
  "zod": "^3.22.0", 
  "uuid": "^9.0.0"
}
```

## 📚 Documentation

- **[API Reference](./docs/API.md)** - Complete MCP tool documentation
- **[Philosophy Guide](./docs/PHILOSOPHY.md)** - Wittgenstein's Tractatus principles  
- **[Examples](./docs/EXAMPLES.md)** - Usage scenarios and patterns
- **[Architecture](./docs/ARCHITECTURE.md)** - System design and components
- **[Development Guide](./docs/DEVELOPMENT.md)** - Contributing guidelines
- **[FAQ](./docs/FAQ.md)** - Common questions and troubleshooting

## 🤝 Contributing

We welcome contributions! Please see our [Development Guide](./docs/DEVELOPMENT.md) for details.

### Quick Contributing Steps
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes with tests
4. Ensure tests pass: `npm test`
5. Submit a pull request

### Development Philosophy
- Philosophical accuracy over features
- Test-driven development
- Clear documentation
- Respect for Wittgenstein's methods

## 🆘 Troubleshooting

### Common Issues
- **TypeScript errors**: Run `npm run typecheck` to see all issues
- **Tests failing**: Run `npm run test:coverage` for detailed output  
- **MCP connection issues**: Check server is running with `npm run dev`
- **Session not found**: Sessions expire after 24 hours by default

### Getting Help
1. Check the [FAQ](./docs/FAQ.md)
2. Review the [examples](./docs/EXAMPLES.md)
3. Run the test suite: `npm test`
4. Open an issue with reproduction steps

## 📜 About Wittgenstein's Tractatus

This project implements the logical structure from Ludwig Wittgenstein's "Tractatus Logico-Philosophicus" (1921), which presents philosophy through numbered propositions forming a hierarchical logical system.

### Key Quote
> "Whereof one cannot speak, thereof one must be silent." (7)

The MCP server respects this boundary, stopping analysis when reaching metaphysical or ethical limits.

## 📄 License

MIT License - see [LICENSE](./LICENSE) file for details.

## 🙏 Acknowledgments

- Ludwig Wittgenstein for the Tractatus Logico-Philosophicus
- The Model Context Protocol team
- Contributors to this implementation

---

**A philosophical thinking tool for the age of AI reasoning.**