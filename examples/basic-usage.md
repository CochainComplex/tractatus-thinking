# Basic Usage Examples

This guide demonstrates the basic operations of the Wittgenstein Thinking MCP server.

## Starting a New Analysis

```typescript
// Start analyzing a concept
const result = await tractatus_thinking({
  operation: 'start',
  concept: 'What is software quality?',
  style: 'analytical'
});

// Session ID is returned for further operations
const sessionId = result.session_id;
```

## Adding Propositions

```typescript
// Add atomic propositions to build your logical structure
await tractatus_thinking({
  operation: 'add',
  session_id: sessionId,
  content: 'Software quality involves multiple dimensions',
  parent_number: null  // Root level proposition
});

// Add child propositions to elaborate
await tractatus_thinking({
  operation: 'add', 
  session_id: sessionId,
  content: 'Maintainability enables long-term evolution',
  parent_number: '1'  // Child of proposition 1
});

await tractatus_thinking({
  operation: 'add',
  session_id: sessionId,
  content: 'Performance affects user experience',
  parent_number: '1'
});
```

## Navigating the Structure

```typescript
// Navigate to a specific proposition
const navResult = await tractatus_thinking({
  operation: 'navigate',
  session_id: sessionId,
  target: '1.1'
});

// Navigate to parent
await tractatus_thinking({
  operation: 'navigate',
  session_id: sessionId,
  target: 'parent'
});

// Navigate to root
await tractatus_thinking({
  operation: 'navigate',
  session_id: sessionId,
  target: 'root'
});
```

## Analyzing Completeness

```typescript
// Check if your analysis is complete
const analysis = await tractatus_thinking({
  operation: 'analyze',
  session_id: sessionId
});

// Analysis provides:
// - Completeness score
// - Structural insights
// - Suggestions for improvement
// - Philosophical compliance check
```

## Exporting Results

```typescript
// Export as markdown
const mdExport = await tractatus_thinking({
  operation: 'export',
  session_id: sessionId,
  format: 'markdown'
});

// Export as JSON for programmatic use
const jsonExport = await tractatus_thinking({
  operation: 'export',
  session_id: sessionId,
  format: 'json'
});

// Export as GraphViz for visualization
const graphExport = await tractatus_thinking({
  operation: 'export',
  session_id: sessionId,
  format: 'graphviz'
});
```

## Best Practices

1. **Keep propositions atomic**: Each proposition should express exactly one idea
2. **Maintain logical independence**: Sibling propositions should be independent
3. **Respect silence boundaries**: Stop when reaching metaphysical/ethical limits
4. **Use proper numbering**: Follow Tractatus structure (1, 1.1, 1.11, not 1.1.1)
5. **Build incrementally**: Start with main ideas, then elaborate with details