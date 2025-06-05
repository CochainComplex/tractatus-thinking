# Wittgenstein Thinking API Reference

This document provides complete documentation for the Wittgenstein Thinking MCP Server tools.

## Overview

The Wittgenstein Thinking MCP Server provides three main tools for philosophical analysis using the Tractatus Logico-Philosophicus method:

1. **`tractatus_think`** - Analyze concepts hierarchically  
2. **`navigate_proposition`** - Navigate through proposition trees
3. **`export_tractatus`** - Export thinking sessions

## Tools Reference

### `tractatus_think`

Analyzes a concept using Wittgenstein's hierarchical method, creating a structured tree of logical propositions.

#### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `initial_proposition` | `string` | ✅ | The concept or question to analyze |
| `style` | `string` | ❌ | Analysis style: `"analytical"`, `"exhaustive"`, or `"creative"` |
| `depth_limit` | `number` | ❌ | Maximum depth of proposition nesting (default: 6) |

#### Analysis Styles

- **`analytical`** (default): Focused, logical decomposition
- **`exhaustive`**: Complete exploration of all aspects  
- **`creative`**: Exploratory approach with novel connections

#### Returns

```typescript
{
  isError: false,
  content: [{
    type: "text", 
    text: string  // Formatted analysis with session ID
  }]
}
```

The response includes:
- Session ID for future operations
- Hierarchical proposition structure
- Navigation options
- Metadata (creation time, style, depth)

#### Examples

**Basic Analysis:**
```json
{
  "initial_proposition": "What is consciousness?",
  "style": "analytical"
}
```

**Deep Exploration:**
```json
{
  "initial_proposition": "What is the nature of truth?", 
  "style": "exhaustive",
  "depth_limit": 8
}
```

**Creative Investigation:**
```json
{
  "initial_proposition": "What is artificial intelligence?",
  "style": "creative",
  "depth_limit": 4
}
```

#### Error Conditions

- **Invalid proposition**: Empty or malformed input
- **Silence boundary**: Topic ventures into metaphysical/ethical limits
- **Depth exceeded**: Analysis hits maximum depth limit
- **Resource limits**: Server capacity constraints

---

### `navigate_proposition`

Navigate through the hierarchical proposition tree structure of an existing thinking session.

#### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `session_id` | `string` | ✅ | Active session identifier (UUID format) |
| `target` | `string` | ✅ | Navigation target (see options below) |
| `child_index` | `number` | ❌ | Child index for `"child"` navigation (0-based) |

#### Navigation Targets

| Target | Description | Notes |
|--------|-------------|-------|
| `"root"` | Navigate to proposition 1 | Always available |
| `"parent"` | Move to parent proposition | Not available at root |
| `"child"` | Move to child proposition | Requires `child_index` |
| `"sibling"` | Move to next sibling | If siblings exist |
| `"1"`, `"1.1"`, etc. | Direct proposition number | Must exist in tree |

#### Returns

```typescript
{
  isError: false,
  content: [{
    type: "text",
    text: string  // Current position and navigation options
  }]
}
```

The response includes:
- Current proposition content  
- Available navigation directions
- Proposition metadata (level, parent, children)
- Navigation command suggestions

#### Examples

**Navigate to Root:**
```json
{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "target": "root"
}
```

**Move to First Child:**
```json
{
  "session_id": "550e8400-e29b-41d4-a716-446655440000", 
  "target": "child",
  "child_index": 0
}
```

**Direct Proposition Access:**
```json
{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "target": "1.12"
}
```

#### Error Conditions

- **Session not found**: Invalid or expired session ID
- **Invalid target**: Malformed proposition number
- **Navigation impossible**: No parent/child at current position
- **Child index out of bounds**: Invalid child_index value

---

### `export_tractatus`

Export a thinking session in various formats for analysis, sharing, or archival.

#### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `session_id` | `string` | ✅ | Session identifier to export |
| `format` | `string` | ❌ | Export format: `"markdown"` or `"json"` |
| `include_metadata` | `boolean` | ❌ | Include session metadata (default: true) |

#### Export Formats

**Markdown Format:**
- Human-readable hierarchical text
- Tractatus-style numbering
- Navigation breadcrumbs
- Metadata section (if included)

**JSON Format:**
- Structured data for programmatic use
- Complete proposition tree
- Relationship mappings
- Full metadata

#### Returns

```typescript
{
  isError: false,
  content: [{
    type: "text",
    text: string  // Formatted export content
  }]
}
```

#### Examples

**Markdown Export:**
```json
{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "format": "markdown",
  "include_metadata": true
}
```

**JSON Export:**
```json
{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "format": "json", 
  "include_metadata": false
}
```

#### Sample Markdown Output

```markdown
# What is consciousness?

1    Consciousness involves subjective experience
1.1  Subjective experience has qualitative properties
1.11 These properties are known as qualia
1.12 Qualia cannot be fully described in physical terms
1.2  Consciousness appears to emerge from brain activity
1.21 Neural correlates exist for conscious states

**Export Information:**
- Session ID: 550e8400-e29b-41d4-a716-446655440000
- Created: 1/5/2025, 2:30:45 PM
- Style: analytical
- Propositions: 6
- Max Depth: 2
```

#### Sample JSON Output

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "topic": "What is consciousness?",
  "propositions": [
    {
      "number": "1",
      "content": "Consciousness involves subjective experience",
      "level": 0,
      "parent": null,
      "children": ["1.1", "1.2"],
      "metadata": {
        "created": "2025-01-05T14:30:45.123Z",
        "silenceBoundary": false
      }
    }
  ],
  "metadata": {
    "totalPropositions": 6,
    "maxDepth": 2,
    "style": "analytical",
    "created": "2025-01-05T14:30:45.123Z"
  }
}
```

#### Error Conditions

- **Session not found**: Invalid or expired session ID
- **Export failed**: Internal formatting errors
- **Invalid format**: Unsupported export format

## Session Management

### Session Lifecycle

1. **Creation**: Generated automatically by `tractatus_think`
2. **Active Use**: 24-hour time-to-live (TTL)
3. **Cleanup**: Automatic expiration and garbage collection

### Session IDs

- Format: UUID v4 (e.g., `550e8400-e29b-41d4-a716-446655440000`)
- Generated server-side
- Returned in `tractatus_think` response
- Required for `navigate_proposition` and `export_tractatus`

### Session Limits

- Maximum 100 concurrent sessions per server instance
- 24-hour TTL (configurable)
- Automatic cleanup of expired sessions

## Data Structures

### Proposition Structure

```typescript
interface Proposition {
  number: string;        // "1", "1.1", "1.11", etc.
  content: string;       // The actual proposition text
  level: number;         // Depth in tree (0-based)
  parent: string | null; // Parent proposition number
  children: string[];    // Array of child proposition numbers
  metadata: {
    created: Date;
    silenceBoundary: boolean;
    certainty?: number;
  };
}
```

### Session Metadata

```typescript
interface SessionMetadata {
  totalPropositions: number;
  maxDepth: number;
  style: 'analytical' | 'exhaustive' | 'creative';
  created: Date;
  lastModified: Date;
  silenceBoundariesHit: number;
}
```

## Error Handling

All tools return errors in a consistent format:

```typescript
{
  isError: true,
  content: [{
    type: "text",
    text: "Error: [description]"
  }]
}
```

### Common Error Types

- **ValidationError**: Invalid parameters
- **SessionNotFoundError**: Missing or expired session
- **SilenceBoundaryError**: Topic exceeds analytical limits  
- **ResourceLimitError**: Server capacity constraints
- **FormatError**: Export formatting failures

## Rate Limiting

- **Analysis requests**: 10 per minute per client
- **Navigation requests**: 60 per minute per client  
- **Export requests**: 20 per minute per client

## Best Practices

### For Analysis
- Use clear, specific propositions
- Start with `analytical` style for focused exploration
- Increase `depth_limit` gradually for complex topics
- Respect silence boundaries when encountered

### For Navigation
- Check available options before navigating
- Use direct proposition access for known structures
- Handle navigation errors gracefully

### For Export
- Include metadata for analytical purposes
- Use JSON format for programmatic processing
- Use Markdown format for human consumption
- Cache exports to reduce server load

## Integration Examples

See [Examples Documentation](./EXAMPLES.md) for complete integration patterns and use cases.