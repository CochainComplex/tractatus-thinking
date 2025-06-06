# System Architecture

This document provides a comprehensive overview of the Wittgenstein Thinking MCP Server architecture, design decisions, and component interactions.

## Table of Contents

- [High-Level Overview](#high-level-overview)
- [Core Components](#core-components)
- [Data Flow](#data-flow)
- [Type System](#type-system)
- [MCP Integration](#mcp-integration)
- [Storage and Sessions](#storage-and-sessions)
- [Performance Considerations](#performance-considerations)
- [Security Model](#security-model)
- [Extension Points](#extension-points)

## High-Level Overview

The Wittgenstein Thinking MCP Server implements a philosophical reasoning system based on Ludwig Wittgenstein's Tractatus Logico-Philosophicus. The architecture follows a layered design pattern with clear separation of concerns.

```
┌─────────────────────────────────────────────────────────┐
│                    MCP Client Layer                     │
│  (Claude, GPT-4, or other AI systems using MCP tools)  │
└─────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────┐
│                  MCP Server Interface                   │
│           (Tool Registration & Request Routing)        │
└─────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────┐
│                    Handler Layer                        │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────┐   │
│  │ Tractatus   │ │ Navigation  │ │    Export       │   │
│  │   Think     │ │   Handler   │ │   Handler       │   │
│  │  Handler    │ │             │ │                 │   │
│  └─────────────┘ └─────────────┘ └─────────────────┘   │
└─────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────┐
│                   Core Engine Layer                     │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────┐   │
│  │ TractusEngine│ │ Session     │ │   Utilities     │   │
│  │             │ │ Manager     │ │                 │   │
│  └─────────────┘ └─────────────┘ └─────────────────┘   │
└─────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────┐
│                     Data Layer                          │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────┐   │
│  │ Proposition │ │ TractusTree │ │ Session Storage │   │
│  │ Structures  │ │             │ │  (In-Memory)    │   │
│  └─────────────┘ └─────────────┘ └─────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

## Core Components

### 1. TractusEngine (`src/tractatus/engine.ts`)

The philosophical reasoning engine that implements Wittgenstein's **thinking assistant pattern**.

**Responsibilities:**
- Initialize empty analysis sessions for collaborative work
- Manage Tractatus proposition numbering system
- Validate logical structure and independence
- Detect and warn about silence boundaries
- Provide guidance for further analysis

**Key Methods:**
```typescript
class TractusEngine {
  initializeSession(
    topic: string, 
    options: ThinkOptions
  ): TractusTree
  
  addProposition(
    tree: TractusTree,
    content: string,
    parentNumber: string | null,
    options: PropositionOptions
  ): { number: string; warnings?: string[] }
  
  validateProposition(
    tree: TractusTree,
    content: string,
    parentNumber: string | null
  ): { isValid: boolean; warnings: string[] }
  
  suggestNextSteps(
    tree: TractusTree,
    currentNumber: string
  ): NextStepSuggestions
}
```

**Design Principles:**
- **Structure management only**: LLM provides all philosophical content
- **Collaborative thinking**: Tool assists with logical organization
- **Boundary detection**: Warns about metaphysical/ethical limits
- **Validation focused**: Ensures logical independence and consistency

### 2. Session Manager (`src/handlers/session-manager.ts`)

Manages persistent thinking sessions with lifecycle controls.

**Responsibilities:**
- Create and store session instances
- Handle session expiration (24-hour TTL)
- Maintain session isolation and security
- Automatic cleanup of expired sessions

**Key Features:**
```typescript
class SessionManager {
  createSession(concept: string, tree: TractusTree): string
  getSession(sessionId: string): TractusTree | undefined
  updateSession(sessionId: string, tree: TractusTree): boolean
  cleanupSessions(): void
}
```

**Storage Model:**
- **In-memory Map**: Fast access, bounded size (100 sessions max)
- **TTL Management**: Automatic expiration after 24 hours
- **UUID Generation**: Secure session identification
- **Lazy Cleanup**: Cleanup on access or periodic intervals

### 3. MCP Handlers (`src/handlers/`)

Four specialized handlers expose collaborative analysis functionality via MCP tools.

#### TractusThinkHandler
- **Purpose**: Initializes empty analysis sessions
- **Input**: Concept, style, depth limit
- **Output**: Session ID and guidance for collaborative analysis
- **Pattern**: Thinking assistant initialization

#### AddPropositionHandler  
- **Purpose**: Adds LLM propositions to the analysis tree
- **Input**: Session ID, proposition content, parent number
- **Output**: Assigned proposition number and feedback
- **Validation**: Logical independence and silence boundary checking

#### NavigationHandler  
- **Purpose**: Navigate through proposition trees
- **Input**: Session ID, navigation target
- **Output**: Current position and available options
- **State Management**: Tracks current position in tree

#### ExportHandler
- **Purpose**: Export completed analyses in various formats
- **Input**: Session ID, format preference
- **Output**: Formatted collaborative analysis (Markdown/JSON)
- **Formatting**: Uses specialized formatter utilities

### 4. Utility Modules (`src/utils/`)

Supporting modules that implement specific aspects of the Tractus method.

#### Numbering System (`numbering-system.ts`)
```typescript
interface NumberingSystem {
  generateNextNumber(parent: string, siblingCount: number): string
  parseNumber(number: string): NumberInfo
  validateNumber(number: string): boolean
  getParentNumber(number: string): string | null
}
```

**Implementation**: 
- Follows authentic Tractatus numbering (1.11, not 1.1.1)
- Handles arbitrary depth levels
- Validates number format consistency

#### Silence Detector (`silence-detector.ts`)
```typescript
interface SilenceDetector {
  detectBoundary(proposition: string, context: Context): SilenceBoundaryType
  isMetaphysical(content: string): boolean
  isEthical(content: string): boolean
  exceedsDepthLimit(depth: number, maxDepth: number): boolean
}
```

**Detection Strategies:**
- **Keyword analysis**: "ultimate", "absolute", "essence"
- **Syntactic patterns**: Questions about totality
- **Depth analysis**: Very deep nesting often hits boundaries
- **Context awareness**: Previous boundary detections

#### Formatter (`formatter.ts`)
```typescript
interface Formatter {
  formatMarkdown(tree: TractusTree, options: FormatOptions): string
  formatJSON(tree: TractusTree, options: FormatOptions): ExportResult
  includeMetadata(result: string, metadata: SessionMetadata): string
}
```

**Features:**
- **Hierarchical rendering**: Preserves logical structure
- **Metadata integration**: Session information and statistics
- **Format consistency**: Standardized output across exports

## Data Flow

### Analysis Request Flow

```
1. MCP Client sends tractatus_think request
   ↓
2. TractusThinkHandler validates parameters
   ↓  
3. TractusEngine.initializeSession() called
   ↓
4. Empty TractusTree created with metadata
   ↓
5. SessionManager.createSession() stores empty tree
   ↓
6. Guidance response with session ID returned
   ↓
7. Client uses add_proposition to build analysis collaboratively
```

### Add Proposition Flow

```
1. MCP Client sends add_proposition request
   ↓
2. AddPropositionHandler validates parameters
   ↓
3. SessionManager.getSession() retrieves tree
   ↓
4. TractusEngine.validateProposition() checks logical structure
   ↓
5. TractusEngine.addProposition() assigns number and adds to tree
   ↓
6. Silence boundary and independence validation
   ↓
7. SessionManager.updateSession() stores updated tree
   ↓
8. Feedback with proposition number and suggestions returned
```

### Navigation Request Flow

```
1. MCP Client sends navigate_proposition request
   ↓
2. NavigationHandler validates session ID and target
   ↓
3. SessionManager.getSession() retrieves tree
   ↓
4. Current position updated in session state
   ↓
5. Target proposition located in tree Map
   ↓
6. Navigation context generated (parent, children, siblings)
   ↓
7. Response formatted with current state and options
```

### Export Request Flow

```
1. MCP Client sends export_tractatus request
   ↓
2. ExportHandler validates session and format
   ↓
3. SessionManager.getSession() retrieves tree
   ↓
4. Formatter selected based on requested format
   ↓
5. Tree traversed to collect all propositions
   ↓
6. Metadata gathered from session and tree
   ↓
7. Format-specific rendering applied
   ↓
8. Final export string returned
```

## Type System

The system uses a comprehensive TypeScript type system to ensure philosophical accuracy and runtime safety.

### Core Types

```typescript
// Fundamental proposition structure
interface Proposition {
  number: string;           // "1", "1.1", "1.11", etc.
  content: string;          // The actual proposition text
  level: number;            // Depth in tree (0-based)
  parent: string | null;    // Parent proposition number
  children: string[];       // Child proposition numbers
  metadata: PropositionMetadata;
}

// Tree structure containing all propositions
interface TractusTree {
  id: string;                           // Session identifier
  topic: string;                        // Original concept
  propositions: Map<string, Proposition>; // All propositions
  currentPosition: string;              // Navigation state
  metadata: SessionMetadata;            // Session information
}

// Analysis styles that affect generation behavior
type ThinkingStyle = 'analytical' | 'exhaustive' | 'creative';

// Silence boundary types
type SilenceBoundaryType = 
  | 'metaphysical' 
  | 'ethical' 
  | 'depth_limit' 
  | 'logical_termination'
  | null;
```

### MCP Integration Types

```typescript
// MCP tool parameter schemas (using Zod)
const TractusThinkParamsSchema = z.object({
  initial_proposition: z.string().min(1),
  style: z.enum(['analytical', 'exhaustive', 'creative']).optional(),
  depth_limit: z.number().int().min(1).max(10).optional()
});

// Standardized MCP response format
interface MCPToolResponse {
  isError: boolean;
  content: Array<{
    type: "text";
    text: string;
  }>;
}
```

## MCP Integration

### Tool Registration

The server registers four tools with the MCP framework:

```typescript
// Tool definitions
const tools = [
  {
    name: "tractatus_think",
    description: "Initialize empty Wittgensteinian analysis session",
    inputSchema: TractusThinkParamsSchema
  },
  {
    name: "add_proposition",
    description: "Add your philosophical proposition to the analysis tree",
    inputSchema: AddPropositionParamsSchema
  },
  {
    name: "navigate_proposition", 
    description: "Navigate through proposition tree structures",
    inputSchema: NavigateParamsSchema
  },
  {
    name: "export_tractatus",
    description: "Export completed analysis in various formats", 
    inputSchema: ExportParamsSchema
  }
];
```

### Request Handling

```typescript
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  try {
    switch (name) {
      case "tractatus_think":
        return await thinkHandler.handle(args);
      case "add_proposition":
        return await addPropositionHandler.handle(args);
      case "navigate_proposition":
        return await navigationHandler.handle(args);
      case "export_tractatus":
        return await exportHandler.handle(args);
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return createErrorResponse(error.message);
  }
});
```

### Error Handling

Consistent error responses across all tools:

```typescript
function createErrorResponse(message: string): MCPToolResponse {
  return {
    isError: true,
    content: [{
      type: "text",
      text: `Error: ${message}`
    }]
  };
}
```

## Storage and Sessions

### In-Memory Storage Model

```typescript
class SessionManager {
  private sessions: Map<string, TractusTree> = new Map();
  private maxSessions = 100;           // Prevent memory overflow
  private sessionTTL = 24 * 60 * 60 * 1000; // 24 hours
}
```

**Design Rationale:**
- **Simplicity**: No external database dependencies
- **Performance**: Fast access for philosophical reasoning
- **Isolation**: Each session completely independent
- **Cleanup**: Automatic expiration prevents memory leaks

### Session Lifecycle

```
Creation → Active Use → Expiration → Cleanup
    ↓           ↓           ↓          ↓
  UUID      Access      TTL Check   Deletion
Generated  Validates   (24 hours)  from Map
```

### Scalability Considerations

Current design handles:
- **100 concurrent sessions** maximum
- **24-hour session lifetime**
- **Automatic cleanup** on access
- **Memory bounds** maintained

For production scale:
- Consider Redis for session storage
- Implement session persistence
- Add session analytics
- Configure TTL based on usage patterns

## Performance Considerations

### Analysis Performance

```typescript
// Optimizations in TractusEngine
class TractusEngine {
  // Fast proposition validation
  validateProposition(
    tree: TractusTree,
    content: string,
    parentNumber: string | null
  ): ValidationResult {
    // Quick logical independence check
    if (this.hasQuickLogicalViolation(content, tree, parentNumber)) {
      return { isValid: false, warnings: ["Quick validation failed"] };
    }
    // More expensive deep validation only if needed
    return this.deepValidation(content, tree, parentNumber);
  }

  // Early termination at silence boundaries
  private detectSilenceBoundary(proposition: string): boolean {
    // Fast keyword detection first
    if (this.containsSilenceKeywords(proposition)) return true;
    // More expensive analysis only if needed
    return this.deepBoundaryAnalysis(proposition);
  }
}
```

### Memory Management

- **Bounded sessions**: Maximum 100 active sessions
- **TTL cleanup**: Automatic memory reclamation
- **Immutable structures**: Prevent accidental mutations
- **Map-based lookup**: O(1) session and proposition access

### Response Time Optimization

- **Streaming responses**: Large analyses sent progressively
- **Caching**: Common proposition patterns cached
- **Parallel processing**: Independent branches generated concurrently
- **Early returns**: Stop analysis at natural boundaries

## Security Model

### Session Isolation

- **UUID session IDs**: Cryptographically secure identifiers
- **No cross-session access**: Complete isolation between sessions
- **TTL enforcement**: Automatic cleanup prevents indefinite storage
- **Input validation**: Zod schema validation on all inputs

### Input Sanitization

```typescript
// Parameter validation example
const validateInput = (input: unknown) => {
  try {
    return TractusThinkParamsSchema.parse(input);
  } catch (error) {
    throw new ValidationError("Invalid parameters", error);
  }
};
```

### Resource Limits

- **Depth limits**: Maximum analysis depth (configurable)
- **Session limits**: Maximum concurrent sessions
- **Content limits**: Reasonable proposition size limits
- **Time limits**: Analysis timeout prevention

## Extension Points

### Adding New Analysis Styles

```typescript
// Extend ThinkingStyle type
type ThinkingStyle = 'analytical' | 'exhaustive' | 'creative' | 'dialectical';

// Implement in TractusEngine
private async generateByStyle(
  style: ThinkingStyle,
  proposition: string
): Promise<string[]> {
  switch (style) {
    case 'dialectical':
      return this.generateDialecticalPropositions(proposition);
    // ... other styles
  }
}
```

### Adding Export Formats

```typescript
// Extend export formats
type ExportFormat = 'markdown' | 'json' | 'latex' | 'graphviz';

// Implement in Formatter
formatLatex(tree: TractusTree): string {
  // LaTeX-specific formatting logic
}
```

### Custom Silence Detection

```typescript
interface SilenceDetector {
  // Allow pluggable detection strategies
  registerDetector(type: string, detector: BoundaryDetector): void;
  detectBoundary(proposition: string): SilenceBoundaryType;
}
```

### Integration Hooks

```typescript
// Event system for external integrations
interface AnalysisEvents {
  onAnalysisStart(concept: string): void;
  onPropositionGenerated(proposition: Proposition): void;
  onSilenceBoundary(type: SilenceBoundaryType): void;
  onAnalysisComplete(tree: TractusTree): void;
}
```

## Future Architecture Considerations

### Distributed Sessions
- Redis session storage for multi-instance deployment
- Session replication across server instances
- Load balancing with session affinity

### Advanced Analysis
- Machine learning integration for proposition generation
- Natural language processing for concept extraction
- Philosophical knowledge graphs for enhanced relationships

### Performance Scaling
- Proposition caching layer
- Asynchronous analysis processing
- Background pre-computation of common concepts

### Enhanced Security
- API rate limiting
- Session encryption
- Audit logging for analysis requests

This architecture provides a solid foundation for philosophical reasoning while maintaining the flexibility to evolve with changing requirements and scale with increased usage.