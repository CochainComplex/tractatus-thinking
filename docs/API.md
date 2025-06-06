# Wittgenstein Thinking API Reference

This document provides complete documentation for the Wittgenstein Thinking MCP Server tools.

## Overview

The Wittgenstein Thinking MCP Server provides tools for **collaborative philosophical analysis** using the Tractatus Logico-Philosophicus method. Unlike content generation tools, this follows a **thinking assistant pattern** where:

- **You provide all philosophical content** 
- **The tool provides structure management** (Tractatus numbering, validation, navigation)
- **Together you build hierarchical logical analysis**

### Core Tools

1. **`tractatus_think`** - Initialize empty analysis session  
2. **`add_proposition`** - Add YOUR propositions to the structure
3. **`navigate_proposition`** - Navigate through your analysis tree
4. **`export_tractatus`** - Export your completed analysis

---

## Tools Reference

### `tractatus_think`

Initializes a new Wittgensteinian logical analysis session. This tool creates an **empty structure** that you must fill with propositions using `add_proposition`.

**🎯 Thinking Assistant Pattern**: This tool doesn't generate content for you - it prepares the logical framework for YOUR philosophical analysis.

#### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `initial_proposition` | `string` | ✅ | The concept or question to analyze |
| `style` | `string` | ❌ | Analysis style: `"analytical"`, `"exhaustive"`, or `"creative"` |
| `depth_limit` | `number` | ❌ | Maximum depth of analysis (default: 5, max: 10) |
| `confidence_threshold` | `number` | ❌ | Minimum confidence threshold (default: 0.3) |

#### Analysis Styles

- **`analytical`** (default): Focused, systematic decomposition
- **`exhaustive`**: Comprehensive exploration of all aspects  
- **`creative`**: Exploratory approach with novel connections

#### Returns

```typescript
{
  isError: false,
  content: [{
    type: "text", 
    text: string  // Guidance on how to proceed + session ID
  }]
}
```

The response includes:
- **Session ID** for all subsequent operations
- **Instructions** on how to use `add_proposition`
- **Logical structure guidelines** (Tractatus numbering)
- **Suggestions** for starting your analysis

#### Example

**Request:**
```json
{
  "initial_proposition": "What is consciousness?",
  "style": "analytical"
}
```

**Response:**
```
# 🧠 Wittgensteinian Analysis Initialized

**Topic:** What is consciousness?
**Session ID:** 550e8400-e29b-41d4-a716-446655440000
**Style:** analytical

## 📋 How This Works

Unlike tools that generate content for you, this is a **thinking assistant** that helps YOU structure logical analysis using Wittgenstein's Tractatus method.

### 🎯 Your Next Steps:

1. **Add Your First Proposition**
   add_proposition({
     "session_id": "550e8400-e29b-41d4-a716-446655440000",
     "content": "YOUR analysis of what consciousness is"
   })
...
```

---

### `add_proposition`

Adds YOUR philosophical proposition to the analysis tree. The tool manages Tractatus numbering, validates logical structure, and provides feedback.

**🎯 Core Tool**: This is where you contribute your philosophical insights. The tool provides structure, you provide content.

#### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `session_id` | `string` | ✅ | Session ID from `tractatus_think` |
| `content` | `string` | ✅ | YOUR philosophical proposition content |
| `parent_number` | `string` | ❌ | Parent proposition number (null for root) |
| `decomposition_type` | `string` | ❌ | Type of logical decomposition |
| `is_atomic` | `boolean` | ❌ | Whether proposition is atomic |
| `confidence` | `number` | ❌ | Confidence level (0.0-1.0) |

#### Decomposition Types

- **`analysis`**: Breaking down components
- **`clarification`**: Defining or explaining terms
- **`cases`**: Exploring different possibilities  
- **`implication`**: Logical consequences
- **`negation`**: What something is not

#### Returns

```typescript
{
  isError: false,
  content: [{
    type: "text",
    text: string  // Feedback, warnings, and next step suggestions
  }]
}
```

The response includes:
- **Proposition number** assigned by Tractatus system
- **Validation warnings** (logical independence, silence boundaries)
- **Next step suggestions** for further decomposition
- **Analysis guidance** for continuing your work

#### Examples

**Add Root Proposition:**
```json
{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "content": "Consciousness involves subjective experience"
}
```

**Add Child Proposition:**
```json
{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "parent_number": "1",
  "content": "Subjective experience has qualitative properties"
}
```

**Response Example:**
```
# ✅ Proposition Added

**Number:** 1.1
**Content:** Subjective experience has qualitative properties
**Tree Size:** 2 propositions

## 🎯 Next Steps

This proposition can be further decomposed. Consider:

- Consider what components or aspects this proposition contains
- Think about different cases or possibilities within this proposition
- Explore what this proposition logically implies

**To add a child proposition:**
add_proposition({
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "parent_number": "1.1",
  "content": "YOUR analysis of a component/aspect"
})
```

---

### `navigate_proposition`

Navigate through the hierarchical proposition tree structure of your analysis session.

#### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `session_id` | `string` | ✅ | Active session identifier |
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

---

### `export_tractatus`

Export your completed analysis in various formats for sharing, archival, or further study.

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
- Analysis metadata
- Ready for documentation

**JSON Format:**
- Structured data for programmatic use
- Complete proposition tree
- Relationship mappings
- Full metadata

#### Example Exports

**Markdown Export:**
```markdown
# What is consciousness?

1    Consciousness involves subjective experience
1.1  Subjective experience has qualitative properties
1.11 These properties are known as qualia
1.12 Qualia cannot be fully described in physical terms
1.2  Consciousness appears to emerge from brain activity
1.21 Neural correlates exist for conscious states

**Analysis Information:**
- Session ID: 550e8400-e29b-41d4-a716-446655440000
- Created: 1/5/2025, 2:30:45 PM
- Style: analytical
- Propositions: 6
- Max Depth: 2
```

---

## Workflow Examples

### Basic Analysis Workflow

```bash
# 1. Initialize analysis
tractatus_think({
  "initial_proposition": "What is artificial intelligence?"
})
# Returns session ID: abc-123-def

# 2. Add your root analysis
add_proposition({
  "session_id": "abc-123-def",
  "content": "Artificial intelligence involves computational simulation of cognition"
})
# Returns proposition number: 1

# 3. Decompose further
add_proposition({
  "session_id": "abc-123-def", 
  "parent_number": "1",
  "content": "Computational processes can model cognitive functions"
})
# Returns proposition number: 1.1

# 4. Continue building analysis...

# 5. Export when complete
export_tractatus({
  "session_id": "abc-123-def",
  "format": "markdown"
})
```

### Collaborative Analysis Pattern

1. **YOU think about the concept**
2. **Tool initializes empty structure**
3. **YOU add your philosophical insights**
4. **Tool provides Tractatus numbering and validation**
5. **YOU continue decomposing based on tool suggestions**
6. **Tool maintains logical structure and boundaries**
7. **YOU export the completed collaborative analysis**

---

## Data Structures

### Proposition Structure

```typescript
interface Proposition {
  number: string;                // "1", "1.1", "1.11", etc.
  content: string;               // Your philosophical content
  level: number;                 // Depth in tree (0-based)
  parent: string | null;         // Parent proposition number
  children: string[];            // Child proposition numbers
  metadata: {
    isAtomic: boolean;           // Cannot be decomposed further
    confidence: number;          // Confidence level (0.0-1.0)
    decompositionType: string;   // Type of logical decomposition
    isContradiction: boolean;    // Logical contradiction detected
    isTautology: boolean;        // Logical tautology detected
    approachesSilence: boolean;  // Near silence boundary
    created: Date;
    modified: Date;
  };
}
```

### TractusTree Structure

```typescript
interface TractusTree {
  id: string;                           // Session identifier
  topic: string;                        // Original concept
  propositions: Map<string, Proposition>; // All propositions
  rootNumbers: string[];                // Root proposition numbers
  currentPosition: string;              // Navigation state
  navigationHistory: string[];          // Navigation history
  metadata: {
    totalPropositions: number;
    maxDepth: number;
    silenceBoundariesHit: string[];
    contradictionsFound: Array<[string, string]>;
    style: 'analytical' | 'exhaustive' | 'creative';
    created: Date;
    lastModified: Date;
  };
}
```

---

## Session Management

### Session Lifecycle

1. **Creation**: Generated by `tractatus_think`
2. **Active Use**: 24-hour time-to-live (TTL)
3. **Cleanup**: Automatic expiration and garbage collection

### Session Limits

- Maximum 100 concurrent sessions per server instance
- 24-hour TTL (configurable)
- Automatic cleanup of expired sessions

---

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

- **ValidationError**: Invalid parameters or proposition content
- **SessionNotFoundError**: Missing or expired session
- **SilenceBoundaryError**: Analysis approaches metaphysical limits  
- **LogicalIndependenceError**: Sibling propositions reference each other
- **ResourceLimitError**: Server capacity constraints

---

## Wittgensteinian Principles

### Tractatus Numbering

- **Root propositions:** 1, 2, 3...
- **Comments on 1:** 1.1, 1.2, 1.3...  
- **Comments on 1.1:** 1.11, 1.12, 1.13... (**NOT** 1.1.1!)

### Logical Independence

Sibling propositions (1.1, 1.2) must be logically independent - they cannot reference each other directly.

### Silence Boundaries

Analysis stops when reaching metaphysical, ethical, or depth limits:
- "Whereof one cannot speak, thereof one must be silent"
- Tool will warn when approaching these boundaries

### Show vs Say

The hierarchical structure itself shows logical relationships that cannot be explicitly stated in the propositions.

---

## Best Practices

### For Effective Analysis

- **Start concrete, become abstract**: Begin with specific aspects before general principles
- **Maintain logical independence**: Ensure sibling propositions explore different aspects
- **Respect silence boundaries**: Don't force analysis beyond natural limits
- **Use decomposition types**: Specify how each proposition relates to its parent

### For Collaborative Thinking

- **You provide insights**: Tool provides structure - contribute your philosophical thinking
- **Build systematically**: Use tool suggestions to guide further decomposition
- **Navigate to understand**: Use navigation to see relationships in your analysis
- **Export to share**: Use exports to document and share your collaborative thinking

---

## Integration Examples

See [Examples Documentation](./EXAMPLES.md) for complete integration patterns and collaborative analysis workflows.