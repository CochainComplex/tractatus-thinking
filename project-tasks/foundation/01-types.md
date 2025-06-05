# Task 01: Complete Type Definitions ✅

**Status:** Completed  
**Dependencies:** None (Foundation task)  
**Estimated Time:** 20 minutes  
**Priority:** Critical

## Prerequisites Check
- [ ] TypeScript environment working (`npm run typecheck`)
- [ ] Read `.claude/algorithmic-specification.md` (data structures section)
- [ ] Existing `src/types/index.ts` file exists

## Objective
Complete the core TypeScript interfaces for the Wittgenstein MCP server based on the detailed specifications in `.claude/algorithmic-specification.md`.

## Implementation Steps

### 1. Extend Proposition Interface
Update `src/types/index.ts` with complete Proposition interface from algorithmic specification:

```typescript
export interface Proposition {
  // Identity
  number: string;
  content: string;
  
  // Relationships  
  parent: string | null;
  children: string[];
  
  // Core properties
  level: number;
  metadata: PropositionMetadata;
}
```

### 2. Add PropositionMetadata Interface
```typescript
export interface PropositionMetadata {
  // Core properties
  isAtomic: boolean;
  confidence: number; // 0-1
  decompositionType: DecompositionType;
  
  // Wittgensteinian properties
  truthValue?: boolean;
  isContradiction: boolean;
  isTautology: boolean;
  approachesSilence: boolean;
  
  // Show vs Say principle
  showsNotSays?: {
    logicalForm?: string;
    structuralRelation?: string;
    limitOfLanguage?: boolean;
  };
  
  // Timestamps
  created: Date;
  modified: Date;
}
```

### 3. Add Enums and Supporting Types
```typescript
export enum DecompositionType {
  CLARIFICATION = 'clarification',
  ANALYSIS = 'analysis', 
  CASES = 'cases',
  IMPLICATION = 'implication',
  NEGATION = 'negation'
}

export type ThinkingStatus = 'active' | 'complete' | 'limited';

export interface SilenceBoundary {
  triggered: boolean;
  reason: string;
  tractatusReference?: string;
  suggestion?: string;
}
```

### 4. Complete TractusTree Interface
```typescript
export interface TractusTree {
  // Identity
  id: string;
  topic: string;
  
  // Content
  propositions: Map<string, Proposition>;
  rootNumbers: string[];
  
  // State
  currentPosition: string;
  navigationHistory: string[];
  
  // Metadata
  metadata: TreeMetadata;
}

export interface TreeMetadata {
  totalPropositions: number;
  maxDepth: number; 
  silenceBoundariesHit: string[];
  contradictionsFound: Array<[string, string]>;
  style: 'analytical' | 'exhaustive' | 'creative';
  created: Date;
  lastModified: Date;
}
```

### 5. Add Options and Configuration Types
```typescript
export interface ThinkOptions {
  depth_limit?: number;
  confidence_threshold?: number;
  style?: 'analytical' | 'exhaustive' | 'creative';
  detect_silence?: boolean;
  max_propositions?: number;
}

export interface NavigationResult {
  proposition: Proposition;
  path: string[];
  siblings: Proposition[];
  canNavigateUp: boolean;
  canNavigateDown: boolean;
}
```

## Validation Commands
```bash
# Check TypeScript compilation
npm run typecheck

# Verify file exists and has content
test -f src/types/index.ts && wc -l src/types/index.ts

# Check specific exports exist
grep -q "interface Proposition" src/types/index.ts
grep -q "interface TractusTree" src/types/index.ts
grep -q "enum DecompositionType" src/types/index.ts
```

## Success Criteria
- [ ] TypeScript compiles without errors
- [ ] All interfaces from algorithmic specification implemented
- [ ] Enums and supporting types added
- [ ] File has 100+ lines (comprehensive implementation)
- [ ] All exports properly declared

## Next Task
Once complete, proceed to `foundation/02-interfaces.md`

## References
- `.claude/algorithmic-specification.md` (Data Structures section)
- `.claude/implementation-examples.md` (Type examples)
- `src/types/index.ts` (existing basic types)

---
**Auto-Status Update:** This task is ❌ Not Started. Mark as ✅ Complete when all success criteria met.