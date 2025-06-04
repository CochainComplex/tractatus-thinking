# Wittgenstein Thinking MCP Server

A Model Context Protocol (MCP) server that implements Ludwig Wittgenstein's Tractatus Logico-Philosophicus proposition structure for hierarchical thinking and logical analysis.

## Overview

This MCP server enables AI assistants to break down complex thoughts into numbered propositions following Wittgenstein's philosophical method. Unlike linear thinking approaches, this creates a tree structure where each proposition can be decomposed into more detailed sub-propositions.

### Example

Input: "The nature of consciousness"

Output:
```
1    Consciousness involves subjective experience
1.1    Subjective experience has qualitative properties
1.1.1    These properties are known as qualia
1.1.2    Qualia cannot be fully described in physical terms
1.2    Consciousness appears to emerge from brain activity
1.2.1    Neural correlates exist for conscious states
1.2.2    Damage to specific brain regions affects consciousness
[Reaches metaphysical boundary - "whereof one cannot speak..."]
```

## Installation

### From NPM
```bash
npm install -g wittgenstein-thinking
claude mcp add wittgenstein-thinking
```

### From Source
```bash
git clone https://github.com/yourusername/wittgenstein-thinking
cd wittgenstein-thinking
npm install
npm run build
claude mcp add . --scope local
```

## Usage

### Basic Thinking
```bash
claude "think about free will using wittgenstein's method"
```

### Navigate Results
```bash
claude "navigate to proposition 1.2"
claude "expand the current proposition further"
```

### Export Thinking
```bash
claude "export my thinking about free will as markdown"
```

## Available Tools

### 1. tractatus_think
Main thinking tool that generates proposition trees.

**Parameters:**
- `initial_proposition` (required): The topic to analyze
- `depth_limit` (optional): Maximum depth of analysis (default: 5)
- `branching_factor` (optional): Maximum sub-propositions per level (default: 3)
- `style` (optional): 'analytical' | 'creative' | 'exhaustive'
- `include_negations` (optional): Generate negative propositions

### 2. navigate_proposition
Move through the generated proposition tree.

**Parameters:**
- `target`: Proposition number (e.g., "1.2.1") or relative position
- `expand_children` (optional): Auto-expand when navigating

### 3. export_tractatus
Export the thinking session in various formats.

**Parameters:**
- `format`: 'markdown' | 'json' | 'graphviz' | 'latex'
- `include_metadata` (optional): Include confidence scores
- `max_depth` (optional): Limit export depth

## Philosophical Principles

The server implements key Wittgensteinian concepts:

1. **Logical Atomism**: Complex propositions decompose into simpler ones
2. **Picture Theory**: Propositions represent possible states of affairs
3. **Saying vs Showing**: Some things are shown by structure, not content
4. **The Silence**: "Whereof one cannot speak, thereof one must be silent"

## Configuration

### Environment Variables
- `DEBUG=tractatus:*` - Enable debug logging
- `MAX_DEPTH=7` - Override maximum depth
- `MIN_CONFIDENCE=0.3` - Set confidence threshold

### Philosophical Constraints
The server stops generating propositions when:
- Reaching metaphysical or ethical topics
- Confidence drops below threshold
- Maximum depth is reached
- Circular reasoning is detected

## Examples

### Philosophy
```bash
claude "analyze 'knowledge is justified true belief' using tractatus"
```

### Science
```bash
claude "break down the theory of evolution using wittgenstein's method"
```

### Technology
```bash
claude "think about artificial intelligence using hierarchical propositions"
```

## Development

### Building
```bash
npm run build
```

### Testing
```bash
npm test                    # All tests
npm run test:philosophy     # Philosophical constraints
npm run test:watch         # Watch mode
```

### Debugging
```bash
DEBUG=tractatus:* npm run dev
```

### Visualization
```bash
npm run visualize | dot -Tpng -o thinking.png
```

## Architecture

The server follows the MCP protocol and is structured as:
- **Engine**: Core proposition generation logic
- **Tree**: Data structure for proposition hierarchy
- **Navigator**: State management for tree traversal
- **Formatter**: Output generation for different formats

## Contributing

Contributions are welcome! Please ensure:
1. Tests pass including philosophical constraints
2. Propositions follow proper numbering (1, 1.1, 1.1.1)
3. Code respects Wittgensteinian principles
4. Documentation is updated

## License

MIT

## Acknowledgments

- Inspired by Ludwig Wittgenstein's "Tractatus Logico-Philosophicus"
- Built on the Model Context Protocol by Anthropic
- Sequential thinking server used as architectural reference

## Further Reading

- [Tractatus Logico-Philosophicus](https://www.gutenberg.org/files/5740/5740-pdf.pdf)
- [Stanford Encyclopedia: Wittgenstein](https://plato.stanford.edu/entries/wittgenstein/)
- [MCP Documentation](https://modelcontextprotocol.io)