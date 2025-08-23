# Advanced Features Examples

This guide demonstrates the enhanced operations for dynamic thinking.

## Revising Propositions

```typescript
// Refine understanding without losing structure
await tractatus_thinking({
  operation: 'revise',
  session_id: sessionId,
  proposition_number: '1.1',
  new_content: 'Maintainability requires modular architecture',
  preserve_children: true  // Keep child propositions
});

// The revision maintains logical relationships while improving content
```

## Undoing Operations

```typescript
// Made a mistake? Undo the last operation
const undoResult = await tractatus_thinking({
  operation: 'undo',
  session_id: sessionId
});

// If undo would orphan propositions, you'll need to confirm
await tractatus_thinking({
  operation: 'undo',
  session_id: sessionId,
  confirm_orphaning: true
});
```

## Moving Propositions

```typescript
// Restructure as understanding evolves
await tractatus_thinking({
  operation: 'move',
  session_id: sessionId,
  proposition_number: '1.3',  // Security proposition
  new_parent_number: '1.1'    // Move under maintainability
});

// Move to root level
await tractatus_thinking({
  operation: 'move',
  session_id: sessionId,
  proposition_number: '1.1.1',
  new_parent_number: null  // Becomes top-level proposition
});
```

## Working with Depth Limits

```typescript
// Control analysis depth
await tractatus_thinking({
  operation: 'start',
  concept: 'What is distributed systems?',
  depth_limit: 3,  // Limit to 3 levels deep
  style: 'analytical'
});
```

## Handling Complex Concepts

```typescript
// Example: Analyzing a multi-faceted concept
const session = await tractatus_thinking({
  operation: 'start',
  concept: 'What is machine learning?'
});

// Build main categories
await tractatus_thinking({
  operation: 'add',
  session_id: session.session_id,
  content: 'Machine learning is automated pattern recognition'
});

await tractatus_thinking({
  operation: 'add',
  session_id: session.session_id,
  content: 'Machine learning requires training data',
  parent_number: '1'
});

await tractatus_thinking({
  operation: 'add',
  session_id: session.session_id,
  content: 'Machine learning involves model optimization',
  parent_number: '1'
});

// Revise for clarity
await tractatus_thinking({
  operation: 'revise',
  session_id: session.session_id,
  proposition_number: '1',
  new_content: 'Machine learning automates pattern recognition through data'
});

// Analyze structure
const analysis = await tractatus_thinking({
  operation: 'analyze',
  session_id: session.session_id
});
```

## Philosophical Compliance

The system enforces Wittgenstein's principles:

### Silence Boundaries
```typescript
// The system will detect and warn about metaphysical claims
const result = await tractatus_thinking({
  operation: 'add',
  session_id: sessionId,
  content: 'The meaning of life is...'  // Will trigger silence boundary
});
// Result will include philosophical warning
```

### Atomic Propositions
```typescript
// Bundled content is detected
const result = await tractatus_thinking({
  operation: 'add',
  session_id: sessionId,
  content: 'Systems need reliability and scalability and security'
});
// Warning: Content contains bundled concepts
```

### Logical Independence
```typescript
// Dependent siblings are flagged
await tractatus_thinking({
  operation: 'add',
  session_id: sessionId,
  content: 'Performance is critical',
  parent_number: '1'
});

await tractatus_thinking({
  operation: 'add',
  session_id: sessionId,
  content: 'Without performance, systems fail',  // Depends on sibling
  parent_number: '1'
});
// Warning: Violates logical independence
```

## Error Handling

```typescript
try {
  const result = await tractatus_thinking({
    operation: 'add',
    session_id: 'invalid-session',
    content: 'Test proposition'
  });
} catch (error) {
  if (error.code === 'SESSION_NOT_FOUND') {
    // Handle missing session
  } else if (error.code === 'SILENCE_BOUNDARY') {
    // Handle philosophical boundary
  }
}
```

## Performance Considerations

- Operations complete in <100ms
- Sessions persist for 24 hours
- Undo stack maintains last 100 operations
- Move operations efficiently renumber affected branches