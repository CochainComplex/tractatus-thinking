# Task 02: Extend Core Interfaces ❌

**Status:** Not Started  
**Dependencies:** `01-types.md` completed  
**Estimated Time:** 15 minutes  
**Priority:** Critical

## Prerequisites Check
- [ ] Task 01 completed (✅ in `foundation/01-types.md`)
- [ ] TypeScript compilation working (`npm run typecheck`)
- [ ] Core types implemented in `src/types/index.ts`

## Objective
Add specialized interfaces and error types needed for the Wittgenstein MCP server implementation.

## Implementation Steps

### 1. Add Error Types
Add to `src/types/index.ts`:

```typescript
export class WittgensteinError extends Error {
  constructor(
    message: string,
    public code: ErrorCode,
    public context?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'WittgensteinError';
  }
}

export enum ErrorCode {
  GENERATION_ERROR = 'GENERATION_ERROR',
  SILENCE_BOUNDARY = 'SILENCE_BOUNDARY', 
  CIRCULAR_REFERENCE = 'CIRCULAR_REFERENCE',
  LOGICAL_DEPENDENCE = 'LOGICAL_DEPENDENCE',
  INVALID_NUMBERING = 'INVALID_NUMBERING',
  SIZE_LIMIT = 'SIZE_LIMIT'
}

export class SilenceBoundaryError extends WittgensteinError {
  constructor(reason: string, tractatusRef?: string) {
    super(`Silence boundary reached: ${reason}`, ErrorCode.SILENCE_BOUNDARY, {
      reason,
      tractatusReference: tractatusRef
    });
  }
}
```

### 2. Add Truth Function Types
```typescript
export interface TruthFunction {
  type: 'conjunction' | 'disjunction' | 'implication' | 'negation' | 'atomic';
  operator: string | null;
  truthTable: ((inputs: boolean[]) => boolean) | null;
  decompose: () => string[];
}

export interface ValidationResult {
  valid: boolean;
  issues: string[];
  suggestions?: string[];
}
```

### 3. Add Session Management Types
```typescript
export interface TractSession {
  id: string;
  concept: string;
  propositions: Proposition[];
  rootProposition: Proposition;
  timestamp: Date;
  finished: boolean;
  tree: TractusTree;
}

export interface SessionManager {
  createSession(id: string, tree: TractusTree): string;
  getSession(id: string): TractusTree | undefined;
  listSessions(): string[];
  cleanupSessions(): void;
}
```

### 4. Add Formatter Types
```typescript
export interface Formatter {
  format(tree: TractusTree): string;
  formatProposition(prop: Proposition): string;
}

export interface ExportOptions {
  format: 'markdown' | 'json' | 'latex' | 'graphviz';
  includeMetadata?: boolean;
  maxDepth?: number;
  onlyComplete?: boolean;
}

export interface ExportResult {
  content: string;
  metadata: {
    format: string;
    generatedAt: Date;
    propositionCount: number;
    maxDepth: number;
  };
}
```

### 5. Add MCP-Specific Types
```typescript
export interface MCPToolResponse {
  content: Array<{
    type: 'text';
    text: string;
  }>;
  isError?: boolean;
}

export interface TractusThinkParams {
  initial_proposition: string;
  depth_limit?: number;
  confidence_threshold?: number;
  style?: 'analytical' | 'exhaustive' | 'creative';
}

export interface NavigateParams {
  session_id: string;
  target: 'parent' | 'child' | 'sibling' | 'root' | string;
  child_index?: number;
}

export interface ExportParams {
  session_id: string;
  format?: 'markdown' | 'json';
  include_metadata?: boolean;
}
```

## Validation Commands
```bash
# Check TypeScript compilation
npm run typecheck

# Verify error classes exist
grep -q "class WittgensteinError" src/types/index.ts
grep -q "class SilenceBoundaryError" src/types/index.ts

# Check interface coverage
grep -q "interface TruthFunction" src/types/index.ts
grep -q "interface Formatter" src/types/index.ts
grep -q "interface MCPToolResponse" src/types/index.ts

# Count total lines (should be substantial)
wc -l src/types/index.ts
```

## Success Criteria
- [ ] TypeScript compiles without errors
- [ ] All error classes implemented with proper inheritance
- [ ] Truth function and validation types added
- [ ] Session management interfaces complete
- [ ] Formatter and export types implemented  
- [ ] MCP-specific parameter types defined
- [ ] File has 200+ lines (comprehensive type system)

## Next Task
Once complete, proceed to `testing/03-convert-tests.md`

## References
- `.claude/algorithmic-specification.md` (Error handling section)
- `.claude/implementation-examples.md` (Error examples)
- Sequential thinking MCP for MCP type patterns

---
**Auto-Status Update:** This task is ❌ Not Started. Mark as ✅ Complete when all success criteria met.