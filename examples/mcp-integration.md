# MCP Integration Guide

This guide shows how to integrate the Wittgenstein Thinking server with MCP (Model Context Protocol).

## Installation

### Using Claude Desktop

Add to your Claude Desktop configuration:

```json
{
  "mcpServers": {
    "tractatus_thinkinging": {
      "command": "npx",
      "args": ["tractatus_thinkinging"]
    }
  }
}
```

### Using MCP Inspector

```bash
# Install globally
npm install -g tractatus_thinkinging

# Run with inspector
npx @modelcontextprotocol/inspector tractatus_thinkinging
```

### Local Development

```bash
# Clone and install
git clone <repository>
cd wittgenstein-thinking
npm install
npm run build

# Add to MCP
claude mcp add . --scope local
```

## Using with LLMs

### Claude Integration

```typescript
// Claude can directly call the tool
const result = await useMCPTool('tractatus_thinking', {
  operation: 'start',
  concept: 'What is artificial intelligence?',
  style: 'analytical'
});
```

### Hybrid Thinking Pattern

Combine with other thinking tools for comprehensive analysis:

```typescript
// 1. WHAT: Use Tractatus for structural understanding
const structure = await tractatus_thinking({
  operation: 'start',
  concept: 'What is the architecture needed?'
});

// Add detailed propositions
await tractatus_thinking({
  operation: 'add',
  session_id: structure.session_id,
  content: 'Architecture requires component separation'
});

// 2. HOW: Use sequential thinking for implementation
// (If you have sequential_thinking MCP server)
const implementation = await sequential_think({
  thought: 'How do I implement this architecture?',
  context: structure
});

// 3. SYNTHESIS: Return insights to Tractatus
await tractatus_thinking({
  operation: 'revise',
  session_id: structure.session_id,
  proposition_number: '1',
  new_content: 'Architecture requires component separation via microservices'
});
```

## MCP Protocol Details

### Tool Definition

```json
{
  "name": "tractatus_thinking",
  "description": "Logical concept analysis through structured decomposition",
  "inputSchema": {
    "type": "object",
    "properties": {
      "operation": {
        "type": "string",
        "enum": ["start", "add", "navigate", "export", "analyze", "revise", "undo", "move"]
      },
      "session_id": { "type": "string" },
      "concept": { "type": "string" },
      "content": { "type": "string" },
      // ... other parameters
    }
  }
}
```

### Response Format

```typescript
interface MCPToolResponse {
  content: Array<{
    type: 'text';
    text: string;
  }>;
  isError?: boolean;
}
```

## Common Integration Patterns

### 1. Research Assistant

```typescript
// Analyze research topic structure
const research = await tractatus_thinking({
  operation: 'start',
  concept: 'What is quantum computing?'
});

// Build knowledge tree
await tractatus_thinking({
  operation: 'add',
  session_id: research.session_id,
  content: 'Quantum computing uses quantum mechanical phenomena'
});

// Export for documentation
const docs = await tractatus_thinking({
  operation: 'export',
  session_id: research.session_id,
  format: 'markdown'
});
```

### 2. Code Architecture Planning

```typescript
// Decompose system requirements
const system = await tractatus_thinking({
  operation: 'start',
  concept: 'What is needed for the payment system?'
});

// Add technical requirements
await tractatus_thinking({
  operation: 'add',
  session_id: system.session_id,
  content: 'Payment system requires transaction processing'
});

await tractatus_thinking({
  operation: 'add',
  session_id: system.session_id,
  content: 'Transaction processing needs idempotency',
  parent_number: '1'
});
```

### 3. Problem Decomposition

```typescript
// Break down complex problem
const problem = await tractatus_thinking({
  operation: 'start',
  concept: 'What causes the performance issue?'
});

// Analyze factors
await tractatus_thinking({
  operation: 'add',
  session_id: problem.session_id,
  content: 'Performance depends on database queries'
});

await tractatus_thinking({
  operation: 'add',
  session_id: problem.session_id,
  content: 'Performance depends on caching strategy'
});

// Check completeness
const analysis = await tractatus_thinking({
  operation: 'analyze',
  session_id: problem.session_id
});
```

## Context7 Patterns

The Wittgenstein Thinking server follows Context7 best practices:

1. **Clear Tool Boundaries**: Single tool with multiple operations
2. **Stateful Sessions**: 24-hour session persistence
3. **Structured Responses**: Consistent markdown formatting
4. **Error Handling**: Descriptive error codes and messages
5. **Performance**: <100ms response time
6. **Philosophical Grounding**: Enforces logical principles

## Debugging

### Enable Verbose Output

```typescript
const result = await tractatus_thinking({
  operation: 'analyze',
  session_id: sessionId,
  style: 'exhaustive'  // More detailed analysis
});
```

### Check Session State

```typescript
const export = await tractatus_thinking({
  operation: 'export',
  session_id: sessionId,
  format: 'json',
  include_metadata: true
});
```

### Common Issues

1. **Session Not Found**: Sessions expire after 24 hours
2. **Invalid Structure**: Check proposition numbering
3. **Bundled Content**: Decompose into atomic propositions
4. **Silence Boundary**: Respect philosophical limits

## Best Practices

1. **Start Simple**: Begin with clear, focused concepts
2. **Build Incrementally**: Add propositions step by step
3. **Revise Thoughtfully**: Use revise to refine understanding
4. **Export Regularly**: Save important analyses
5. **Respect Philosophy**: Follow Wittgenstein's principles