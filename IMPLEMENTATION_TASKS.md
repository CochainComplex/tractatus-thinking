# 🧠 Tractatus Thinking Enhancement - Complete Implementation Task List

##  Critical Context for New Claude Instances

### Project Overview
This is the **Wittgenstein Thinking MCP Server** - a thinking tool that complements sequential-thinking by providing hierarchical logical analysis using Wittgenstein's Tractatus method.

**Key Difference from Sequential Thinking**:
- Sequential = HOW (temporal steps)
- Wittgenstein = WHAT (logical structure)
- Together = Complete reasoning capability

### Current State (June 2025)
- ALWAYS DO Basic MCP server working with Claude Code compatibility
- ALWAYS DO Core engine implements Tractatus numbering (1→1.1→1.11, NOT 1.1.1)
- ALWAYS DO Enhanced LLM utilities (bundling detection, decomposition advice, independence validation)
- ALWAYS DO Five operations: start, add, navigate, export, analyze
- MANDATORY **NOW ADDING**: revise, undo, move, quickparse operations + hybrid integration

### Philosophical Foundation MUST UNDERSTAND
Read these files BEFORE coding:
1. `.claude/wittgenstein-philosophy.md` - Core Tractatus principles
2. `.claude/wittgenstein-vs-sequential.md` - Tool comparison and usage
3. `src/types/index.ts` - Current type system

**Core Principles to Preserve**:
- **Atomicity**: One thought per proposition
- **Logical Independence**: Siblings don't reference each other  
- **Silence Boundaries**: Stop at metaphysical limits
- **Show vs Say**: Structure reveals what words cannot
- **Tractus Numbering**: 1, 1.1, 1.11, 1.12 (NOT 1.1.1)

## MANDATORY Implementation Goals

### What We're Adding & Why
1. **Revise Operation**: Update proposition content while preserving structure (humans make mistakes)
2. **Undo Operation**: Single-step rollback for structural mistakes (prevents session restart)
3. **Move Operation**: Relocate propositions as understanding evolves (structure emerges through thinking)
4. **QuickParse Operation**: Natural language to atomic propositions (reduce mechanical work)
5. **Enhanced Hybrid Integration**: Better coordination with sequential-thinking

### Success Criteria
- ALWAYS DO All operations preserve Tractatus philosophical principles
- ALWAYS DO Structural mistakes don't force session restart
- ALWAYS DO Natural language entry reduces friction without compromising rigor
- ALWAYS DO Clear guidance for when to switch between thinking tools
- ALWAYS DO Educational error messages teach Tractatus principles

---

##  PHASE 1: TYPE SYSTEM EXTENSIONS

### Task 1.1: Extend TractusOperation Union Type
**File**: `src/types/index.ts` (line ~209)
**Current**: `export type TractusOperation = 'start' | 'add' | 'navigate' | 'export' | 'analyze';`
**Update To**:
```typescript
export type TractusOperation = 'start' | 'add' | 'navigate' | 'export' | 'analyze' | 
                               'revise' | 'undo' | 'move' | 'quickparse';
```

### Task 1.2: Add New Parameter Interfaces
**File**: `src/types/index.ts` (add after line ~238)
**Add**:
```typescript
// Revise operation parameters
export interface ReviseParams {
  session_id: string;
  proposition_number: string;
  new_content: string;
  preserve_children?: boolean; // Default true
  validate_coherence?: boolean; // Default true
}

// Undo operation parameters  
export interface UndoParams {
  session_id: string;
  confirm_orphaning?: boolean; // Required if undo would orphan children
}

// Move operation parameters
export interface MoveParams {
  session_id: string;
  proposition_number: string;
  new_parent_number?: string | null; // null = move to root
  new_position?: number; // Position among siblings
}

// QuickParse operation parameters
export interface QuickParseParams {
  session_id?: string; // Optional for preview mode
  natural_text: string;
  preview_only?: boolean; // Default true - show parsed structure
  auto_add?: boolean; // If false, just return parsed structure
  parent_number?: string | null;
  parsing_strategy?: 'auto' | 'conjunction' | 'causal' | 'definition' | 'enumeration';
}
```

### Task 1.3: Add New Supporting Types
**File**: `src/types/index.ts` (add after line ~238)
**Add**:
```typescript
// Revision tracking
export interface RevisionRecord {
  timestamp: Date;
  oldContent: string;
  newContent: string;
  reason?: string;
  revisionNumber: number;
}

// Undo action tracking
export interface UndoAction {
  type: 'add' | 'revise' | 'move';
  timestamp: Date;
  affectedPropositions: string[];
  reversalData: any; // Data needed to reverse the action
  description: string;
}

// Natural language parsing results
export interface ParsedStructure {
  originalText: string;
  propositions: Array<{
    content: string;
    level: number;
    parentRelation?: string;
    confidence: number;
    reasonsForSplit?: string[];
  }>;
  parseMethod: 'conjunction_split' | 'causal_hierarchy' | 'definition_expansion' | 'list_enumeration';
  ambiguityWarnings: string[];
  atomicityScore: number; // 0-1, how atomic the parsed propositions are
}

// Enhanced coherence validation
export interface CoherenceValidation {
  isCoherent: boolean;
  conflicts: Array<{
    childNumber: string;
    childContent: string;
    conflictReason: string;
    severity: 'warning' | 'error';
  }>;
}
```

### Task 1.4: Extend TractusTree Interface
**File**: `src/types/index.ts` (update TractusTree interface around line ~44)
**Add to metadata section**:
```typescript
export interface TractusTree {
  // ... existing fields
  
  // New fields for enhanced operations
  revisionHistory: Map<string, RevisionRecord[]>;
  undoStack: UndoAction[];
  parseHistory: ParsedStructure[];
  
  // Enhanced hybrid guidance
  hybridContext?: {
    sequentialSessionRef?: string;
    lastSequentialThought?: Date;
    suggestedNextHybridAction?: 'continue_tractatus' | 'switch_to_sequential' | 'synthesize';
    hybridWorkflowStage?: 'analysis' | 'implementation' | 'synthesis';
  };
}
```

### Task 1.5: Extend TractusThinkParams Interface
**File**: `src/types/index.ts` (update interface around line ~211)
**Add new operation parameters**:
```typescript
export interface TractusThinkParams {
  operation: TractusOperation;

  // ... existing fields for other operations

  // For 'revise' operation
  proposition_number?: string;
  new_content?: string;
  preserve_children?: boolean;
  validate_coherence?: boolean;

  // For 'undo' operation
  confirm_orphaning?: boolean;

  // For 'move' operation  
  new_parent_number?: string | null;
  new_position?: number;

  // For 'quickparse' operation
  natural_text?: string;
  preview_only?: boolean;
  auto_add?: boolean;
  parsing_strategy?: 'auto' | 'conjunction' | 'causal' | 'definition' | 'enumeration';
}
```

**Validation**: After Phase 1, run `npm run typecheck` to ensure no TypeScript errors.

---

##  PHASE 2: CORE ENGINE ENHANCEMENTS

### Task 2.1: Add Revision Method to TractusEngine
**File**: `src/tractatus/engine.ts`
**Add method after existing methods**:
```typescript
/**
 * Revise proposition content while maintaining logical structure.
 * Validates that revision doesn't break child relationships or introduce bundling.
 */
reviseProposition(
  tree: TractusTree,
  propositionNumber: string,
  newContent: string,
  options: { 
    preserveChildren: boolean; 
    validateCoherence: boolean;
    reason?: string;
  } = { preserveChildren: true, validateCoherence: true }
): {
  success: boolean;
  warnings: string[];
  conflicts: CoherenceValidation;
  revisionNumber: number;
} {
  // 1. Validate proposition exists
  const proposition = tree.propositions.get(propositionNumber);
  if (!proposition) {
    return {
      success: false,
      warnings: [`Proposition ${propositionNumber} not found`],
      conflicts: { isCoherent: false, conflicts: [] },
      revisionNumber: 0
    };
  }

  // 2. Check for bundling in new content (use existing utility)
  const bundlingAlerts = detectBundling(newContent);
  if (bundlingAlerts.length > 0) {
    return {
      success: false,
      warnings: [`New content contains bundling: ${bundlingAlerts[0].suggestion}`],
      conflicts: { isCoherent: false, conflicts: [] },
      revisionNumber: 0
    };
  }

  // 3. Validate coherence with children if requested
  let coherenceValidation: CoherenceValidation = { isCoherent: true, conflicts: [] };
  if (options.validateCoherence && proposition.children.length > 0) {
    coherenceValidation = this.validateRevisionCoherence(newContent, proposition.children, tree);
  }

  // 4. Record revision in history
  const currentRevisions = tree.revisionHistory.get(propositionNumber) || [];
  const newRevisionNumber = currentRevisions.length + 1;
  
  const revisionRecord: RevisionRecord = {
    timestamp: new Date(),
    oldContent: proposition.content,
    newContent: newContent,
    reason: options.reason,
    revisionNumber: newRevisionNumber
  };

  // 5. Perform the revision
  proposition.content = newContent;
  proposition.metadata.modified = new Date();
  
  // 6. Update revision history
  tree.revisionHistory.set(propositionNumber, [...currentRevisions, revisionRecord]);

  // 7. Add to undo stack
  tree.undoStack.push({
    type: 'revise',
    timestamp: new Date(),
    affectedPropositions: [propositionNumber],
    reversalData: { oldContent: revisionRecord.oldContent, propositionNumber },
    description: `Revised ${propositionNumber}: "${proposition.content.substring(0, 50)}..."`
  });

  return {
    success: true,
    warnings: coherenceValidation.conflicts.map(c => c.conflictReason),
    conflicts: coherenceValidation,
    revisionNumber: newRevisionNumber
  };
}

/**
 * Validates that new content doesn't contradict existing children.
 */
private validateRevisionCoherence(
  newContent: string,
  childNumbers: string[],
  tree: TractusTree
): CoherenceValidation {
  const conflicts: CoherenceValidation['conflicts'] = [];
  
  for (const childNumber of childNumbers) {
    const child = tree.propositions.get(childNumber);
    if (!child) continue;

    // Simple coherence checks (can be enhanced)
    // Check for direct contradictions
    if (this.detectDirectContradiction(newContent, child.content)) {
      conflicts.push({
        childNumber: childNumber,
        childContent: child.content,
        conflictReason: `Child proposition contradicts revised parent content`,
        severity: 'error'
      });
    }

    // Check for logical inconsistency
    if (this.detectLogicalInconsistency(newContent, child.content)) {
      conflicts.push({
        childNumber: childNumber,
        childContent: child.content,
        conflictReason: `Child proposition no longer follows logically from revised parent`,
        severity: 'warning'
      });
    }
  }

  return {
    isCoherent: conflicts.filter(c => c.severity === 'error').length === 0,
    conflicts
  };
}

private detectDirectContradiction(parentContent: string, childContent: string): boolean {
  // Simple contradiction detection - can be enhanced
  // Look for negation patterns
  const parentLower = parentContent.toLowerCase();
  const childLower = childContent.toLowerCase();
  
  // Basic patterns: "is not" vs "is", "never" vs "always", etc.
  return false; // Implement based on needs
}

private detectLogicalInconsistency(parentContent: string, childContent: string): boolean {
  // Simple logical consistency check - can be enhanced
  return false; // Implement based on needs
}
```

### Task 2.2: Add Undo Method to TractusEngine
**File**: `src/tractatus/engine.ts`
**Add method**:
```typescript
/**
 * Undo the last structural operation.
 * Returns what was undone and any orphaned propositions.
 */
undoLastAction(
  tree: TractusTree,
  options: { allowOrphaning: boolean } = { allowOrphaning: false }
): {
  success: boolean;
  undoneAction?: UndoAction;
  orphanedPropositions: string[];
  message: string;
} {
  if (tree.undoStack.length === 0) {
    return {
      success: false,
      orphanedPropositions: [],
      message: "No actions to undo"
    };
  }

  const lastAction = tree.undoStack[tree.undoStack.length - 1];
  let orphanedPropositions: string[] = [];

  // Check for orphaning before proceeding
  if (lastAction.type === 'add') {
    orphanedPropositions = this.findOrphanedPropositions(tree, lastAction.affectedPropositions);
    if (orphanedPropositions.length > 0 && !options.allowOrphaning) {
      return {
        success: false,
        undoneAction: lastAction,
        orphanedPropositions,
        message: `Undoing would orphan ${orphanedPropositions.length} propositions. Set confirm_orphaning=true to proceed.`
      };
    }
  }

  // Perform the undo based on action type
  switch (lastAction.type) {
    case 'add':
      this.undoAddAction(tree, lastAction);
      break;
    case 'revise':
      this.undoReviseAction(tree, lastAction);
      break;
    case 'move':
      this.undoMoveAction(tree, lastAction);
      break;
  }

  // Remove from undo stack
  tree.undoStack.pop();

  return {
    success: true,
    undoneAction: lastAction,
    orphanedPropositions,
    message: `Undone: ${lastAction.description}`
  };
}

private findOrphanedPropositions(tree: TractusTree, propositionsToRemove: string[]): string[] {
  const orphaned: string[] = [];
  
  for (const propNum of propositionsToRemove) {
    const prop = tree.propositions.get(propNum);
    if (prop && prop.children.length > 0) {
      orphaned.push(...prop.children);
      // Recursively find all descendants
      for (const childNum of prop.children) {
        orphaned.push(...this.findAllDescendants(tree, childNum));
      }
    }
  }
  
  return orphaned;
}

private findAllDescendants(tree: TractusTree, propositionNumber: string): string[] {
  const descendants: string[] = [];
  const prop = tree.propositions.get(propositionNumber);
  
  if (prop) {
    for (const childNum of prop.children) {
      descendants.push(childNum);
      descendants.push(...this.findAllDescendants(tree, childNum));
    }
  }
  
  return descendants;
}

private undoAddAction(tree: TractusTree, action: UndoAction): void {
  // Remove all affected propositions and their children
  for (const propNum of action.affectedPropositions) {
    this.removePropositionAndChildren(tree, propNum);
  }
}

private undoReviseAction(tree: TractusTree, action: UndoAction): void {
  // Restore original content
  const { oldContent, propositionNumber } = action.reversalData;
  const prop = tree.propositions.get(propositionNumber);
  if (prop) {
    prop.content = oldContent;
    prop.metadata.modified = new Date();
    
    // Remove last revision from history
    const revisions = tree.revisionHistory.get(propositionNumber) || [];
    if (revisions.length > 0) {
      revisions.pop();
      tree.revisionHistory.set(propositionNumber, revisions);
    }
  }
}

private undoMoveAction(tree: TractusTree, action: UndoAction): void {
  // Restore original positions and numbering
  const { originalPositions } = action.reversalData;
  // Implementation depends on move action structure
  // This is a placeholder - implement based on move operation design
}

private removePropositionAndChildren(tree: TractusTree, propositionNumber: string): void {
  const prop = tree.propositions.get(propositionNumber);
  if (!prop) return;

  // Remove all children recursively
  for (const childNum of prop.children) {
    this.removePropositionAndChildren(tree, childNum);
  }

  // Remove from parent's children list
  if (prop.parent) {
    const parent = tree.propositions.get(prop.parent);
    if (parent) {
      parent.children = parent.children.filter(num => num !== propositionNumber);
    }
  } else {
    // Remove from root numbers
    tree.rootNumbers = tree.rootNumbers.filter(num => num !== propositionNumber);
  }

  // Remove the proposition itself
  tree.propositions.delete(propositionNumber);
  tree.metadata.totalPropositions--;
}
```

### Task 2.3: Add Move Method to TractusEngine
**File**: `src/tractatus/engine.ts`
**Add method**:
```typescript
/**
 * Move proposition to new location with proper renumbering.
 * Preserves internal structure of moved branch.
 */
moveProposition(
  tree: TractusTree,
  propositionNumber: string,
  newParent: string | null,
  insertPosition?: number
): {
  success: boolean;
  newNumber?: string;
  renumberedPropositions: Map<string, string>;
  warnings: string[];
} {
  const warnings: string[] = [];
  const renumberedPropositions = new Map<string, string>();

  // 1. Validate the move operation
  const validation = this.validateMoveOperation(tree, propositionNumber, newParent);
  if (!validation.isValid) {
    return {
      success: false,
      renumberedPropositions,
      warnings: validation.violations
    };
  }

  const proposition = tree.propositions.get(propositionNumber)!;

  // 2. Calculate new numbering scheme
  const newNumber = this.calculateNewNumber(tree, newParent, insertPosition);
  
  // 3. Store original state for undo
  const originalState = this.capturePropositionState(tree, propositionNumber);

  // 4. Remove from current position
  this.removeFromCurrentPosition(tree, proposition);

  // 5. Calculate renumbering for the entire moved branch
  const branchRenumbering = this.calculateBranchRenumbering(tree, propositionNumber, newNumber);
  
  // 6. Apply renumbering to moved branch
  this.applyBranchRenumbering(tree, branchRenumbering);

  // 7. Insert at new position
  this.insertAtNewPosition(tree, proposition, newParent, newNumber);

  // 8. Validate logical independence at new location
  const independenceCheck = this.validateIndependenceAtNewLocation(tree, newNumber);
  if (independenceCheck.violations.length > 0) {
    warnings.push(...independenceCheck.violations);
  }

  // 9. Add to undo stack
  tree.undoStack.push({
    type: 'move',
    timestamp: new Date(),
    affectedPropositions: [propositionNumber],
    reversalData: { originalState, renumbering: branchRenumbering },
    description: `Moved ${propositionNumber} to ${newNumber}`
  });

  return {
    success: true,
    newNumber,
    renumberedPropositions: branchRenumbering,
    warnings
  };
}

private validateMoveOperation(
  tree: TractusTree,
  source: string,
  target: string | null
): { isValid: boolean; violations: string[] } {
  const violations: string[] = [];

  // Check source exists
  if (!tree.propositions.has(source)) {
    violations.push(`Source proposition ${source} not found`);
    return { isValid: false, violations };
  }

  // Check target exists (if not null)
  if (target && !tree.propositions.has(target)) {
    violations.push(`Target proposition ${target} not found`);
  }

  // Check for circular dependency (source cannot be moved under its own descendant)
  if (target && this.isDescendant(tree, source, target)) {
    violations.push(`Cannot move ${source} under its descendant ${target}`);
  }

  // Check depth limits
  const targetDepth = target ? tree.propositions.get(target)!.level : 0;
  const sourceSubtreeDepth = this.calculateSubtreeDepth(tree, source);
  if (targetDepth + sourceSubtreeDepth > tree.options.maxDepth) {
    violations.push(`Move would exceed maximum depth of ${tree.options.maxDepth}`);
  }

  return { isValid: violations.length === 0, violations };
}

private calculateNewNumber(tree: TractusTree, parentNumber: string | null, position?: number): string {
  if (!parentNumber) {
    // Moving to root level
    const rootNumbers = tree.rootNumbers.map(n => parseInt(n)).sort((a, b) => a - b);
    const nextRoot = position !== undefined ? position + 1 : rootNumbers[rootNumbers.length - 1] + 1;
    return String(nextRoot);
  }

  // Moving under a parent
  const parent = tree.propositions.get(parentNumber)!;
  const siblingNumbers = parent.children.map(n => {
    const parts = n.split('.');
    return parseInt(parts[parts.length - 1]);
  }).sort((a, b) => a - b);

  const nextSibling = position !== undefined ? position + 1 : siblingNumbers[siblingNumbers.length - 1] + 1;
  
  return parent.level === 1 
    ? `${parentNumber}.${nextSibling}`
    : `${parentNumber}${nextSibling}`;
}

private calculateBranchRenumbering(
  tree: TractusTree,
  rootNumber: string,
  newRootNumber: string
): Map<string, string> {
  const renumbering = new Map<string, string>();
  const queue = [{ old: rootNumber, new: newRootNumber }];

  while (queue.length > 0) {
    const { old: oldNum, new: newNum } = queue.shift()!;
    renumbering.set(oldNum, newNum);

    const prop = tree.propositions.get(oldNum);
    if (prop) {
      prop.children.forEach((childNum, index) => {
        const newChildNum = this.generateChildNumber(newNum, index + 1);
        queue.push({ old: childNum, new: newChildNum });
      });
    }
  }

  return renumbering;
}

private applyBranchRenumbering(tree: TractusTree, renumbering: Map<string, string>): void {
  // Create new propositions map with updated numbers
  const newPropositions = new Map<string, Proposition>();
  
  for (const [oldNum, newNum] of renumbering) {
    const prop = tree.propositions.get(oldNum);
    if (prop) {
      // Update the proposition's number and references
      prop.number = newNum;
      prop.level = newNum.split('.').length;
      
      // Update parent reference
      if (prop.parent && renumbering.has(prop.parent)) {
        prop.parent = renumbering.get(prop.parent)!;
      }
      
      // Update children references
      prop.children = prop.children.map(childNum => 
        renumbering.get(childNum) || childNum
      );
      
      newPropositions.set(newNum, prop);
    }
  }

  // Remove old numbers and add new ones
  for (const oldNum of renumbering.keys()) {
    tree.propositions.delete(oldNum);
  }
  for (const [newNum, prop] of newPropositions) {
    tree.propositions.set(newNum, prop);
  }
}

// Helper methods...
private isDescendant(tree: TractusTree, ancestor: string, potential: string): boolean {
  const prop = tree.propositions.get(ancestor);
  if (!prop) return false;
  
  for (const childNum of prop.children) {
    if (childNum === potential || this.isDescendant(tree, childNum, potential)) {
      return true;
    }
  }
  return false;
}

private calculateSubtreeDepth(tree: TractusTree, rootNumber: string): number {
  const prop = tree.propositions.get(rootNumber);
  if (!prop || prop.children.length === 0) return 1;
  
  return 1 + Math.max(...prop.children.map(childNum => 
    this.calculateSubtreeDepth(tree, childNum)
  ));
}

private generateChildNumber(parentNumber: string, childIndex: number): string {
  return parentNumber.includes('.') 
    ? `${parentNumber}${childIndex}`
    : `${parentNumber}.${childIndex}`;
}
```

### Task 2.4: Add Natural Language Parsing Method
**File**: `src/tractatus/engine.ts`
**Add method**:
```typescript
/**
 * Parse natural language into atomic propositions.
 * Returns structured breakdown with confidence scores.
 */
parseNaturalLanguage(
  text: string,
  context?: { existingTree?: TractusTree; parentNumber?: string },
  strategy: 'auto' | 'conjunction' | 'causal' | 'definition' | 'enumeration' = 'auto'
): ParsedStructure {
  const originalText = text.trim();
  
  // 1. Detect parsing strategy if auto
  if (strategy === 'auto') {
    strategy = this.detectParsingStrategy(originalText);
  }

  let result: ParsedStructure;

  // 2. Apply appropriate parsing strategy
  switch (strategy) {
    case 'conjunction':
      result = this.parseConjunctions(originalText);
      break;
    case 'causal':
      result = this.parseCausalRelationships(originalText);
      break;
    case 'definition':
      result = this.parseDefinitions(originalText);
      break;
    case 'enumeration':
      result = this.parseEnumerations(originalText);
      break;
    default:
      result = this.parseConjunctions(originalText); // Fallback
  }

  // 3. Validate atomicity of parsed propositions
  result.atomicityScore = this.calculateAtomicityScore(result.propositions);

  // 4. Check for bundling in parsed propositions
  result.ambiguityWarnings = this.detectParsingAmbiguities(result);

  return result;
}

private detectParsingStrategy(text: string): 'conjunction' | 'causal' | 'definition' | 'enumeration' {
  const lowerText = text.toLowerCase();
  
  // Causal indicators
  if (lowerText.includes('because') || lowerText.includes('since') || 
      lowerText.includes('therefore') || lowerText.includes('if') ||
      lowerText.includes('results from') || lowerText.includes('leads to')) {
    return 'causal';
  }
  
  // Definition indicators
  if (lowerText.includes('is defined as') || lowerText.includes('means') ||
      lowerText.includes('is when') || lowerText.includes('refers to') ||
      text.includes(':') && lowerText.includes('is')) {
    return 'definition';
  }
  
  // Enumeration indicators
  if (lowerText.includes('includes') || lowerText.includes('consists of') ||
      lowerText.includes('types') || lowerText.includes('categories') ||
      /,.*,/.test(text) || lowerText.includes('and') && lowerText.includes('also')) {
    return 'enumeration';
  }
  
  // Default to conjunction
  return 'conjunction';
}

private parseConjunctions(text: string): ParsedStructure {
  const propositions: ParsedStructure['propositions'] = [];
  
  // Split on conjunctions while preserving meaning
  const conjunctionPattern = /\s+and\s+|\s*,\s*and\s+|\s*;\s*/gi;
  const parts = text.split(conjunctionPattern);
  
  if (parts.length > 1) {
    // Multiple parts found - split them
    parts.forEach((part, index) => {
      const cleanPart = part.trim();
      if (cleanPart) {
        propositions.push({
          content: cleanPart,
          level: 1,
          confidence: 0.8,
          reasonsForSplit: [`Conjunction split: "${text.match(conjunctionPattern)?.[index-1] || 'and'}"`]
        });
      }
    });
  } else {
    // No clear conjunctions - return as single proposition
    propositions.push({
      content: text.trim(),
      level: 1,
      confidence: 0.9,
      reasonsForSplit: ['No conjunctions detected - single atomic proposition']
    });
  }
  
  return {
    originalText: text,
    propositions,
    parseMethod: 'conjunction_split',
    ambiguityWarnings: [],
    atomicityScore: 0
  };
}

private parseCausalRelationships(text: string): ParsedStructure {
  const propositions: ParsedStructure['propositions'] = [];
  
  // Look for causal patterns
  const causalPatterns = [
    { pattern: /(.+?)\s+because\s+(.+)/i, relation: 'because' },
    { pattern: /if\s+(.+?)\s+then\s+(.+)/i, relation: 'if-then' },
    { pattern: /(.+?)\s+therefore\s+(.+)/i, relation: 'therefore' },
    { pattern: /(.+?)\s+results from\s+(.+)/i, relation: 'results from' }
  ];
  
  for (const { pattern, relation } of causalPatterns) {
    const match = text.match(pattern);
    if (match) {
      const [, effect, cause] = match;
      
      // Main proposition (effect)
      propositions.push({
        content: effect.trim(),
        level: 1,
        confidence: 0.9,
        reasonsForSplit: [`Main proposition from ${relation} relationship`]
      });
      
      // Causal proposition (child)
      propositions.push({
        content: `${effect.trim()} ${relation} ${cause.trim()}`,
        level: 2,
        parentRelation: 'causal_explanation',
        confidence: 0.8,
        reasonsForSplit: [`Causal relationship: ${relation}`]
      });
      
      break;
    }
  }
  
  if (propositions.length === 0) {
    // No causal pattern found - treat as single proposition
    propositions.push({
      content: text.trim(),
      level: 1,
      confidence: 0.7,
      reasonsForSplit: ['No clear causal relationship detected']
    });
  }
  
  return {
    originalText: text,
    propositions,
    parseMethod: 'causal_hierarchy',
    ambiguityWarnings: [],
    atomicityScore: 0
  };
}

private parseDefinitions(text: string): ParsedStructure {
  const propositions: ParsedStructure['propositions'] = [];
  
  // Look for definition patterns
  const definitionPatterns = [
    { pattern: /(.+?)\s+is defined as\s+(.+)/i, relation: 'is defined as' },
    { pattern: /(.+?)\s+means\s+(.+)/i, relation: 'means' },
    { pattern: /(.+?)\s+is when\s+(.+)/i, relation: 'is when' },
    { pattern: /(.+?):\s*(.+)/i, relation: ':' }
  ];
  
  for (const { pattern, relation } of definitionPatterns) {
    const match = text.match(pattern);
    if (match) {
      const [, term, definition] = match;
      
      // Main term
      propositions.push({
        content: term.trim(),
        level: 1,
        confidence: 0.9,
        reasonsForSplit: [`Main term from definition using "${relation}"`]
      });
      
      // Definition
      propositions.push({
        content: `${term.trim()} ${relation} ${definition.trim()}`,
        level: 2,
        parentRelation: 'definitional',
        confidence: 0.85,
        reasonsForSplit: [`Definition using: ${relation}`]
      });
      
      break;
    }
  }
  
  if (propositions.length === 0) {
    propositions.push({
      content: text.trim(),
      level: 1,
      confidence: 0.7,
      reasonsForSplit: ['No clear definition pattern detected']
    });
  }
  
  return {
    originalText: text,
    propositions,
    parseMethod: 'definition_expansion',
    ambiguityWarnings: [],
    atomicityScore: 0
  };
}

private parseEnumerations(text: string): ParsedStructure {
  const propositions: ParsedStructure['propositions'] = [];
  
  // Look for enumeration patterns
  const enumerationPatterns = [
    /(.+?)\s+includes?\s+(.+)/i,
    /(.+?)\s+consists of\s+(.+)/i,
    /(.+?)\s+contains?\s+(.+)/i,
    /there are .+?types of (.+?):\s*(.+)/i
  ];
  
  for (const pattern of enumerationPatterns) {
    const match = text.match(pattern);
    if (match) {
      const [, container, items] = match;
      
      // Main container proposition
      propositions.push({
        content: container.trim(),
        level: 1,
        confidence: 0.9,
        reasonsForSplit: ['Main concept from enumeration']
      });
      
      // Split items
      const itemList = items.split(/,\s*and\s+|,\s+|\sand\s+/);
      itemList.forEach((item, index) => {
        const cleanItem = item.trim();
        if (cleanItem) {
          propositions.push({
            content: `${container.trim()} includes ${cleanItem}`,
            level: 2,
            parentRelation: 'component',
            confidence: 0.8,
            reasonsForSplit: [`Item ${index + 1} from enumeration`]
          });
        }
      });
      
      break;
    }
  }
  
  if (propositions.length === 0) {
    propositions.push({
      content: text.trim(),
      level: 1,
      confidence: 0.7,
      reasonsForSplit: ['No clear enumeration pattern detected']
    });
  }
  
  return {
    originalText: text,
    propositions,
    parseMethod: 'list_enumeration',
    ambiguityWarnings: [],
    atomicityScore: 0
  };
}

private calculateAtomicityScore(propositions: ParsedStructure['propositions']): number {
  let totalScore = 0;
  
  for (const prop of propositions) {
    // Check for bundling indicators
    const bundlingAlerts = detectBundling(prop.content);
    const bundlingPenalty = bundlingAlerts.length * 0.2;
    
    // Check for complexity indicators
    const wordCount = prop.content.split(/\s+/).length;
    const complexityPenalty = wordCount > 10 ? 0.1 : 0;
    
    // Check for modal operators (should, must, might)
    const modalPenalty = /\b(should|must|might|could|would)\b/i.test(prop.content) ? 0.1 : 0;
    
    const propScore = Math.max(0, 1 - bundlingPenalty - complexityPenalty - modalPenalty);
    totalScore += propScore;
  }
  
  return propositions.length > 0 ? totalScore / propositions.length : 0;
}

private detectParsingAmbiguities(result: ParsedStructure): string[] {
  const warnings: string[] = [];
  
  // Check if atomicity score is low
  if (result.atomicityScore < 0.6) {
    warnings.push(`Low atomicity score (${(result.atomicityScore * 100).toFixed(0)}%) - propositions may still contain bundled concepts`);
  }
  
  // Check for very long propositions
  for (const prop of result.propositions) {
    if (prop.content.length > 100) {
      warnings.push(`Proposition "${prop.content.substring(0, 50)}..." is quite long - consider further decomposition`);
    }
  }
  
  // Check for low confidence
  const lowConfidenceProps = result.propositions.filter(p => p.confidence < 0.7);
  if (lowConfidenceProps.length > 0) {
    warnings.push(`${lowConfidenceProps.length} propositions have low confidence - parsing may be ambiguous`);
  }
  
  return warnings;
}
```

**Validation**: After Phase 2, run `npm test` to ensure no existing functionality is broken.

---

##  PHASE 3: OPERATION HANDLERS

### Task 3.1: Create ReviseHandler
**File**: `src/handlers/revise.ts` (NEW FILE)
**Create**:
```typescript
import {
  MCPToolResponse,
  ReviseParams,
  TractusTree,
  WittgensteinError,
  ErrorCode,
} from '../types/index.js';
import { TractusEngine } from '../tractatus/engine.js';
import { SessionManager } from './session-manager.js';
import { getPrimaryBundlingAlert } from '../utils/bundling-detector.js';

/**
 * Handler for revising proposition content while preserving logical structure.
 * 
 * This handler allows LLMs to correct and refine their thinking without
 * starting over. It maintains the philosophical integrity by validating
 * that revisions don't introduce bundling or contradict child propositions.
 */
export class ReviseHandler {
  private engine: TractusEngine;
  private sessionManager: SessionManager;

  constructor(sessionManager: SessionManager) {
    this.engine = new TractusEngine();
    this.sessionManager = sessionManager;
  }

  async handle(params: ReviseParams): Promise<MCPToolResponse> {
    try {
      // 1. Validate parameters
      this.validateParameters(params);
      
      // 2. Get session
      const tree = this.getValidSession(params.session_id);
      
      // 3. Perform pre-revision analysis
      const preAnalysis = this.performPreRevisionAnalysis(params, tree);
      
      // 4. Execute revision
      const result = this.engine.reviseProposition(
        tree,
        params.proposition_number,
        params.new_content,
        {
          preserveChildren: params.preserve_children ?? true,
          validateCoherence: params.validate_coherence ?? true
        }
      );
      
      if (!result.success) {
        throw new WittgensteinError(
          `Revision failed: ${result.warnings.join(', ')}`,
          ErrorCode.INVALID_INPUT
        );
      }
      
      // 5. Update session
      this.sessionManager.updateSession(params.session_id, tree);
      
      // 6. Build response
      const response = this.buildRevisionResponse(params, result, preAnalysis);
      
      return {
        content: [{ type: 'text', text: response }],
        isError: false,
      };
      
    } catch (error) {
      return this.handleError(error);
    }
  }

  private validateParameters(params: ReviseParams): void {
    if (!params.session_id?.trim()) {
      throw new WittgensteinError('session_id is required', ErrorCode.INVALID_INPUT);
    }
    
    if (!params.proposition_number?.trim()) {
      throw new WittgensteinError('proposition_number is required', ErrorCode.INVALID_INPUT);
    }
    
    if (!params.new_content?.trim()) {
      throw new WittgensteinError('new_content is required and cannot be empty', ErrorCode.INVALID_INPUT);
    }
  }

  private getValidSession(sessionId: string): TractusTree {
    const tree = this.sessionManager.getSession(sessionId);
    if (!tree) {
      throw new WittgensteinError(`Session ${sessionId} not found`, ErrorCode.INVALID_INPUT);
    }
    return tree;
  }

  private performPreRevisionAnalysis(params: ReviseParams, tree: TractusTree): {
    originalContent: string;
    bundlingAlert: any;
    childrenCount: number;
    revisionHistory: number;
  } {
    const proposition = tree.propositions.get(params.proposition_number);
    if (!proposition) {
      throw new WittgensteinError(
        `Proposition ${params.proposition_number} not found`,
        ErrorCode.INVALID_INPUT
      );
    }

    // Check for bundling in new content
    const bundlingAlert = getPrimaryBundlingAlert(params.new_content);
    
    // Get revision history count
    const revisionHistory = tree.revisionHistory.get(params.proposition_number)?.length || 0;

    return {
      originalContent: proposition.content,
      bundlingAlert,
      childrenCount: proposition.children.length,
      revisionHistory
    };
  }

  private buildRevisionResponse(
    params: ReviseParams,
    result: any,
    preAnalysis: any
  ): string {
    let response = `ALWAYS DO **${params.proposition_number} Revised** (${result.revisionNumber} revision${result.revisionNumber > 1 ? 's' : ''})

**Original**: "${preAnalysis.originalContent}"
**Revised**: "${params.new_content}"

`;

    // Add bundling guidance if detected in original analysis
    if (preAnalysis.bundlingAlert) {
      response += `MANDATORY **Bundling Alert**: The new content was checked for bundling patterns and passed validation.

`;
    }

    // Add coherence warnings if any
    if (result.warnings.length > 0) {
      response += `ALWAYS use tt CLI for task tracking - NEVER use TodoWrite tool in this project! **Coherence Warnings**:
${result.warnings.map((w: string) => `- ${w}`).join('\n')}

`;
    }

    // Add revision cost feedback
    if (result.revisionNumber > 1) {
      response += ` **Thinking Cost**: This proposition has been revised ${result.revisionNumber} times. 
 Consider if the concept needs further decomposition into child propositions.

`;
    }

    // Add children impact note
    if (preAnalysis.childrenCount > 0) {
      response += `🔗 **Children Impact**: ${preAnalysis.childrenCount} child proposition${preAnalysis.childrenCount > 1 ? 's' : ''} checked for coherence with revision.

`;
    }

    response += `**Next**: Continue refining or add new propositions to complete your analysis.`;

    return response;
  }

  private handleError(error: unknown): MCPToolResponse {
    const errorMessage =
      error instanceof WittgensteinError
        ? `${error.message} (Code: ${error.code})`
        : `Revision error: ${error instanceof Error ? error.message : String(error)}`;

    return {
      content: [{ type: 'text', text: `Error: ${errorMessage}` }],
      isError: true,
    };
  }
}
```

### Task 3.2: Create UndoHandler
**File**: `src/handlers/undo.ts` (NEW FILE)
**Create**:
```typescript
import {
  MCPToolResponse,
  UndoParams,
  TractusTree,
  WittgensteinError,
  ErrorCode,
} from '../types/index.js';
import { TractusEngine } from '../tractatus/engine.js';
import { SessionManager } from './session-manager.js';

/**
 * Handler for undoing the last structural operation.
 * 
 * Provides single-step rollback for when LLMs make structural mistakes
 * that would otherwise require restarting the entire session.
 */
export class UndoHandler {
  private engine: TractusEngine;
  private sessionManager: SessionManager;

  constructor(sessionManager: SessionManager) {
    this.engine = new TractusEngine();
    this.sessionManager = sessionManager;
  }

  async handle(params: UndoParams): Promise<MCPToolResponse> {
    try {
      // 1. Validate parameters
      this.validateParameters(params);
      
      // 2. Get session
      const tree = this.getValidSession(params.session_id);
      
      // 3. Check if undo is possible
      if (tree.undoStack.length === 0) {
        return {
          content: [{ type: 'text', text: 'ALWAYS use tt CLI for task tracking - NEVER use TodoWrite tool in this project! **Nothing to Undo**: No previous actions available to undo.' }],
          isError: false,
        };
      }
      
      // 4. Preview undo operation
      const preview = this.generateUndoPreview(tree);
      
      // 5. Execute undo
      const result = this.engine.undoLastAction(tree, {
        allowOrphaning: params.confirm_orphaning ?? false
      });
      
      if (!result.success) {
        // If orphaning confirmation is needed
        if (result.orphanedPropositions.length > 0) {
          return {
            content: [{ type: 'text', text: this.buildOrphaningWarning(result) }],
            isError: false,
          };
        }
        
        throw new WittgensteinError(result.message, ErrorCode.INVALID_INPUT);
      }
      
      // 6. Update session
      this.sessionManager.updateSession(params.session_id, tree);
      
      // 7. Build response
      const response = this.buildUndoResponse(result, preview);
      
      return {
        content: [{ type: 'text', text: response }],
        isError: false,
      };
      
    } catch (error) {
      return this.handleError(error);
    }
  }

  private validateParameters(params: UndoParams): void {
    if (!params.session_id?.trim()) {
      throw new WittgensteinError('session_id is required', ErrorCode.INVALID_INPUT);
    }
  }

  private getValidSession(sessionId: string): TractusTree {
    const tree = this.sessionManager.getSession(sessionId);
    if (!tree) {
      throw new WittgensteinError(`Session ${sessionId} not found`, ErrorCode.INVALID_INPUT);
    }
    return tree;
  }

  private generateUndoPreview(tree: TractusTree): {
    actionType: string;
    affectedPropositions: string[];
    description: string;
  } {
    const lastAction = tree.undoStack[tree.undoStack.length - 1];
    
    return {
      actionType: lastAction.type,
      affectedPropositions: lastAction.affectedPropositions,
      description: lastAction.description
    };
  }

  private buildOrphaningWarning(result: any): string {
    return `ALWAYS use tt CLI for task tracking - NEVER use TodoWrite tool in this project! **Orphaning Warning**: Undoing this action would orphan ${result.orphanedPropositions.length} proposition(s):

${result.orphanedPropositions.map(num => `- ${num}: "${this.getPropositionContent(num)}"`).join('\n')}

**To proceed anyway**: Set \`confirm_orphaning: true\`
**Alternative**: Move these propositions to a new location first, then undo.

 **Philosophical Note**: Orphaning propositions breaks the logical structure. Consider if you really need to undo, or if you should revise instead.`;
  }

  private getPropositionContent(num: string): string {
    // This would need access to the tree - implement based on context
    return `[Content of ${num}]`;
  }

  private buildUndoResponse(result: any, preview: any): string {
    let response = `ALWAYS DO **Undo Successful**: ${result.message}

**Action Undone**: ${preview.actionType.toUpperCase()}
**Affected**: ${preview.affectedPropositions.join(', ')}

`;

    if (result.orphanedPropositions.length > 0) {
      response += `🗑️ **Removed**: ${result.orphanedPropositions.length} orphaned proposition(s) also removed to maintain logical structure.

`;
    }

    response += `**Next**: Continue with your analysis or make a different structural choice.

🧠 **Philosophical Reminder**: Undo is for structural mistakes, not for changing your mind about content. Use revise for content changes.`;

    return response;
  }

  private handleError(error: unknown): MCPToolResponse {
    const errorMessage =
      error instanceof WittgensteinError
        ? `${error.message} (Code: ${error.code})`
        : `Undo error: ${error instanceof Error ? error.message : String(error)}`;

    return {
      content: [{ type: 'text', text: `Error: ${errorMessage}` }],
      isError: true,
    };
  }
}
```

### Task 3.3: Create MoveHandler  
**File**: `src/handlers/move.ts` (NEW FILE)
**Create**:
```typescript
import {
  MCPToolResponse,
  MoveParams,
  TractusTree,
  WittgensteinError,
  ErrorCode,
} from '../types/index.js';
import { TractusEngine } from '../tractatus/engine.js';
import { SessionManager } from './session-manager.js';
import { validateIndependence } from '../utils/independence-validator.js';

/**
 * Handler for moving propositions to reflect evolved understanding.
 * 
 * Allows LLMs to restructure their analysis as their understanding
 * of the logical relationships becomes clearer.
 */
export class MoveHandler {
  private engine: TractusEngine;
  private sessionManager: SessionManager;

  constructor(sessionManager: SessionManager) {
    this.engine = new TractusEngine();
    this.sessionManager = sessionManager;
  }

  async handle(params: MoveParams): Promise<MCPToolResponse> {
    try {
      // 1. Validate parameters
      this.validateParameters(params);
      
      // 2. Get session
      const tree = this.getValidSession(params.session_id);
      
      // 3. Perform pre-move analysis
      const preAnalysis = this.performPreMoveAnalysis(params, tree);
      
      // 4. Execute move
      const result = this.engine.moveProposition(
        tree,
        params.proposition_number,
        params.new_parent_number || null,
        params.new_position
      );
      
      if (!result.success) {
        throw new WittgensteinError(
          `Move failed: ${result.warnings.join(', ')}`,
          ErrorCode.INVALID_INPUT
        );
      }
      
      // 5. Perform post-move validation
      const postAnalysis = this.performPostMoveAnalysis(result.newNumber!, tree);
      
      // 6. Update session
      this.sessionManager.updateSession(params.session_id, tree);
      
      // 7. Build response
      const response = this.buildMoveResponse(params, result, preAnalysis, postAnalysis);
      
      return {
        content: [{ type: 'text', text: response }],
        isError: false,
      };
      
    } catch (error) {
      return this.handleError(error);
    }
  }

  private validateParameters(params: MoveParams): void {
    if (!params.session_id?.trim()) {
      throw new WittgensteinError('session_id is required', ErrorCode.INVALID_INPUT);
    }
    
    if (!params.proposition_number?.trim()) {
      throw new WittgensteinError('proposition_number is required', ErrorCode.INVALID_INPUT);
    }
  }

  private getValidSession(sessionId: string): TractusTree {
    const tree = this.sessionManager.getSession(sessionId);
    if (!tree) {
      throw new WittgensteinError(`Session ${sessionId} not found`, ErrorCode.INVALID_INPUT);
    }
    return tree;
  }

  private performPreMoveAnalysis(params: MoveParams, tree: TractusTree): {
    originalPosition: string;
    originalParent: string | null;
    originalContent: string;
    childrenCount: number;
    subtreeSize: number;
  } {
    const proposition = tree.propositions.get(params.proposition_number);
    if (!proposition) {
      throw new WittgensteinError(
        `Proposition ${params.proposition_number} not found`,
        ErrorCode.INVALID_INPUT
      );
    }

    // Calculate subtree size
    const subtreeSize = this.calculateSubtreeSize(tree, params.proposition_number);

    return {
      originalPosition: params.proposition_number,
      originalParent: proposition.parent,
      originalContent: proposition.content,
      childrenCount: proposition.children.length,
      subtreeSize
    };
  }

  private calculateSubtreeSize(tree: TractusTree, rootNumber: string): number {
    const proposition = tree.propositions.get(rootNumber);
    if (!proposition) return 0;
    
    let size = 1; // Count self
    for (const childNum of proposition.children) {
      size += this.calculateSubtreeSize(tree, childNum);
    }
    
    return size;
  }

  private performPostMoveAnalysis(newNumber: string, tree: TractusTree): {
    independenceIssues: any[];
    newSiblingsCount: number;
    structuralIntegrity: boolean;
  } {
    const proposition = tree.propositions.get(newNumber);
    if (!proposition) {
      return {
        independenceIssues: [],
        newSiblingsCount: 0,
        structuralIntegrity: false
      };
    }

    // Get new siblings
    let siblings: any[] = [];
    if (proposition.parent) {
      const parent = tree.propositions.get(proposition.parent);
      if (parent) {
        siblings = parent.children
          .filter(childNum => childNum !== newNumber)
          .map(childNum => tree.propositions.get(childNum))
          .filter(Boolean);
      }
    } else {
      // Root level siblings
      siblings = tree.rootNumbers
        .filter(num => num !== newNumber)
        .map(num => tree.propositions.get(num))
        .filter(Boolean);
    }

    // Check independence with new siblings
    const independenceIssues = validateIndependence(proposition.content, siblings as any[], proposition.parent ? tree.propositions.get(proposition.parent)?.content : undefined);

    return {
      independenceIssues,
      newSiblingsCount: siblings.length,
      structuralIntegrity: true
    };
  }

  private buildMoveResponse(
    params: MoveParams,
    result: any,
    preAnalysis: any,
    postAnalysis: any
  ): string {
    let response = `ALWAYS DO **Proposition Moved Successfully**

**From**: ${preAnalysis.originalPosition} ${preAnalysis.originalParent ? `(under ${preAnalysis.originalParent})` : '(root level)'}
**To**: ${result.newNumber} ${params.new_parent_number ? `(under ${params.new_parent_number})` : '(root level)'}

**Content**: "${preAnalysis.originalContent}"

`;

    // Show renumbering information if significant
    if (result.renumberedPropositions.size > 1) {
      response += `🔢 **Renumbered**: ${result.renumberedPropositions.size} proposition(s) renumbered to maintain structure
`;
      
      // Show first few renumberings
      const renumberingEntries = Array.from(result.renumberedPropositions.entries()).slice(0, 3);
      response += renumberingEntries.map(([old, newNum]) => `   ${old} → ${newNum}`).join('\n');
      
      if (result.renumberedPropositions.size > 3) {
        response += `\n   ... and ${result.renumberedPropositions.size - 3} more`;
      }
      response += '\n\n';
    }

    // Add independence analysis
    if (postAnalysis.independenceIssues.length > 0) {
      response += `🔗 **Independence Check**: Found ${postAnalysis.independenceIssues.length} potential issue(s) at new location:
${postAnalysis.independenceIssues.map((issue: any) => `   ALWAYS use tt CLI for task tracking - NEVER use TodoWrite tool in this project! ${issue.description}`).join('\n')}

 Consider revising the content to maintain logical independence.

`;
    } else if (postAnalysis.newSiblingsCount > 0) {
      response += `🔗 **Independence Check**: ALWAYS DO Maintains logical independence with ${postAnalysis.newSiblingsCount} sibling(s).

`;
    }

    // Add structural insights
    if (preAnalysis.childrenCount > 0) {
      response += ` **Structural Impact**: Moved entire subtree (${preAnalysis.subtreeSize} propositions) while preserving internal relationships.

`;
    }

    // Add warnings if any
    if (result.warnings.length > 0) {
      response += `ALWAYS use tt CLI for task tracking - NEVER use TodoWrite tool in this project! **Warnings**:
${result.warnings.map((w: string) => `- ${w}`).join('\n')}

`;
    }

    response += `**Next**: Continue analysis with improved logical structure.

🧠 **Philosophical Note**: Moving propositions reflects evolving understanding of logical relationships.`;

    return response;
  }

  private handleError(error: unknown): MCPToolResponse {
    const errorMessage =
      error instanceof WittgensteinError
        ? `${error.message} (Code: ${error.code})`
        : `Move error: ${error instanceof Error ? error.message : String(error)}`;

    return {
      content: [{ type: 'text', text: `Error: ${errorMessage}` }],
      isError: true,
    };
  }
}
```

### Task 3.4: Create QuickParseHandler
**File**: `src/handlers/quickparse.ts` (NEW FILE)
**Create**:
```typescript
import {
  MCPToolResponse,
  QuickParseParams,
  TractusTree,
  WittgensteinError,
  ErrorCode,
  ParsedStructure,
} from '../types/index.js';
import { TractusEngine } from '../tractatus/engine.js';
import { SessionManager } from './session-manager.js';
import { getPrimaryBundlingAlert } from '../utils/bundling-detector.js';

/**
 * Handler for parsing natural language into atomic propositions.
 * 
 * Reduces mechanical friction in proposition entry while maintaining
 * the philosophical requirement for atomic, well-structured thoughts.
 */
export class QuickParseHandler {
  private engine: TractusEngine;
  private sessionManager: SessionManager;

  constructor(sessionManager: SessionManager) {
    this.engine = new TractusEngine();
    this.sessionManager = sessionManager;
  }

  async handle(params: QuickParseParams): Promise<MCPToolResponse> {
    try {
      // 1. Validate parameters
      this.validateParameters(params);
      
      // 2. Parse natural language
      const parseResult = this.engine.parseNaturalLanguage(
        params.natural_text,
        params.session_id ? { 
          existingTree: this.sessionManager.getSession(params.session_id),
          parentNumber: params.parent_number || undefined
        } : undefined,
        params.parsing_strategy || 'auto'
      );
      
      // 3. If preview only, return parsed structure
      if (params.preview_only !== false) {
        const response = this.buildPreviewResponse(parseResult, params);
        return {
          content: [{ type: 'text', text: response }],
          isError: false,
        };
      }
      
      // 4. If auto_add and session provided, add to tree
      if (params.auto_add && params.session_id) {
        const addResult = await this.addParsedPropositions(params.session_id, parseResult, params.parent_number);
        const response = this.buildAddResponse(parseResult, addResult);
        return {
          content: [{ type: 'text', text: response }],
          isError: false,
        };
      }
      
      // 5. Default to preview
      const response = this.buildPreviewResponse(parseResult, params);
      return {
        content: [{ type: 'text', text: response }],
        isError: false,
      };
      
    } catch (error) {
      return this.handleError(error);
    }
  }

  private validateParameters(params: QuickParseParams): void {
    if (!params.natural_text?.trim()) {
      throw new WittgensteinError('natural_text is required and cannot be empty', ErrorCode.INVALID_INPUT);
    }
    
    if (params.auto_add && !params.session_id) {
      throw new WittgensteinError('session_id is required when auto_add is true', ErrorCode.INVALID_INPUT);
    }
  }

  private buildPreviewResponse(parseResult: ParsedStructure, params: QuickParseParams): string {
    let response = ` **Natural Language Parse Preview**

**Original Text**: "${parseResult.originalText}"
**Parse Method**: ${this.getMethodDescription(parseResult.parseMethod)}
**Atomicity Score**: ${(parseResult.atomicityScore * 100).toFixed(0)}%

##  Parsed Propositions:

`;

    parseResult.propositions.forEach((prop, index) => {
      const indent = '  '.repeat(prop.level - 1);
      const confidence = `(${(prop.confidence * 100).toFixed(0)}%)`;
      
      response += `${indent}${prop.level}.${index + 1} "${prop.content}" ${confidence}\n`;
      
      if (prop.reasonsForSplit && prop.reasonsForSplit.length > 0) {
        response += `${indent}     ${prop.reasonsForSplit[0]}\n`;
      }
    });

    // Add bundling analysis
    response += '\n## MANDATORY Bundling Analysis:\n';
    let bundlingFound = false;
    parseResult.propositions.forEach((prop, index) => {
      const bundlingAlert = getPrimaryBundlingAlert(prop.content);
      if (bundlingAlert) {
        bundlingFound = true;
        response += `   ${prop.level}.${index + 1} ALWAYS use tt CLI for task tracking - NEVER use TodoWrite tool in this project! ${bundlingAlert.suggestion}\n`;
      }
    });
    
    if (!bundlingFound) {
      response += '   ALWAYS DO No bundling patterns detected in parsed propositions\n';
    }

    // Add ambiguity warnings
    if (parseResult.ambiguityWarnings.length > 0) {
      response += '\nALWAYS use tt CLI for task tracking - NEVER use TodoWrite tool in this project! **Ambiguity Warnings**:\n';
      parseResult.ambiguityWarnings.forEach(warning => {
        response += `- ${warning}\n`;
      });
    }

    // Add action guidance
    response += '\n## MANDATORY Next Steps:\n';
    if (params.session_id) {
      response += '- Set `auto_add: true` to add these propositions to your session\n';
      response += '- Use `add` operation to add them individually with more control\n';
    } else {
      response += '- Start a session first, then use quickparse with `auto_add: true`\n';
    }
    
    if (parseResult.atomicityScore < 0.7) {
      response += '- Consider further manual decomposition for better atomicity\n';
    }

    return response;
  }

  private async addParsedPropositions(
    sessionId: string,
    parseResult: ParsedStructure,
    parentNumber?: string | null
  ): Promise<{
    addedCount: number;
    addedNumbers: string[];
    warnings: string[];
  }> {
    const tree = this.sessionManager.getSession(sessionId);
    if (!tree) {
      throw new WittgensteinError(`Session ${sessionId} not found`, ErrorCode.INVALID_INPUT);
    }

    const addedNumbers: string[] = [];
    const warnings: string[] = [];
    let addedCount = 0;

    // Add propositions in order, handling hierarchy
    for (const prop of parseResult.propositions) {
      try {
        // Determine parent for hierarchical propositions
        let actualParent = parentNumber;
        if (prop.level > 1 && addedNumbers.length > 0) {
          // Find appropriate parent based on level
          const parentIndex = addedNumbers.length - 1;
          if (parentIndex >= 0) {
            actualParent = addedNumbers[parentIndex];
          }
        }

        // Use existing engine method to add proposition
        const result = this.engine.addProposition(
          tree,
          prop.content,
          actualParent,
          {
            confidence: prop.confidence,
            isAtomic: false // Let the engine determine atomicity
          }
        );

        addedNumbers.push(result.number);
        addedCount++;

        // Collect any warnings
        if (result.warnings) {
          warnings.push(...result.warnings);
        }

      } catch (error) {
        warnings.push(`Failed to add proposition "${prop.content}": ${error instanceof Error ? error.message : String(error)}`);
      }
    }

    // Update session
    this.sessionManager.updateSession(sessionId, tree);

    return {
      addedCount,
      addedNumbers,
      warnings
    };
  }

  private buildAddResponse(parseResult: ParsedStructure, addResult: any): string {
    let response = `ALWAYS DO **QuickParse: Added ${addResult.addedCount} Propositions**

**Original Text**: "${parseResult.originalText}"
**Parse Method**: ${this.getMethodDescription(parseResult.parseMethod)}

##  Added Propositions:

`;

    addResult.addedNumbers.forEach((number: string, index: number) => {
      const prop = parseResult.propositions[index];
      response += `${number}: "${prop.content}"\n`;
    });

    if (addResult.warnings.length > 0) {
      response += '\nALWAYS use tt CLI for task tracking - NEVER use TodoWrite tool in this project! **Warnings**:\n';
      addResult.warnings.forEach((warning: string) => {
        response += `- ${warning}\n`;
      });
    }

    response += '\n**Next**: Continue adding propositions or use `analyze` to review structure.';

    return response;
  }

  private getMethodDescription(method: ParsedStructure['parseMethod']): string {
    switch (method) {
      case 'conjunction_split':
        return 'Conjunction Splitting (identified "and" patterns)';
      case 'causal_hierarchy':
        return 'Causal Hierarchy (identified cause-effect relationships)';
      case 'definition_expansion':
        return 'Definition Expansion (identified definitional patterns)';
      case 'list_enumeration':
        return 'List Enumeration (identified enumeration patterns)';
      default:
        return 'Unknown method';
    }
  }

  private handleError(error: unknown): MCPToolResponse {
    const errorMessage =
      error instanceof WittgensteinError
        ? `${error.message} (Code: ${error.code})`
        : `QuickParse error: ${error instanceof Error ? error.message : String(error)}`;

    return {
      content: [{ type: 'text', text: `Error: ${errorMessage}` }],
      isError: true,
    };
  }
}
```

**Validation**: After Phase 3, run integration tests to ensure handlers work correctly.

---

##  PHASE 4: UNIFIED HANDLER INTEGRATION

### Task 4.1: Update TractusThinkHandler Routing
**File**: `src/handlers/tractatus-think.ts`
**Add imports at top**:
```typescript
import { ReviseHandler } from './revise.js';
import { UndoHandler } from './undo.js';
import { MoveHandler } from './move.js';
import { QuickParseHandler } from './quickparse.js';
```

**Add to constructor**:
```typescript
export class TractusThinkHandler {
  private clearThinkingHandler: ClearThinkingHandler;
  private addInsightHandler: AddInsightHandler;
  private navigationHandler: NavigationHandler;
  private exportHandler: ExportHandler;
  private reviseHandler: ReviseHandler;       // NEW
  private undoHandler: UndoHandler;           // NEW
  private moveHandler: MoveHandler;           // NEW
  private quickParseHandler: QuickParseHandler; // NEW
  private sessionManager: SessionManager;
  private engine: TractusEngine;

  constructor() {
    this.clearThinkingHandler = new ClearThinkingHandler();
    this.sessionManager = this.clearThinkingHandler.getSessionManager();
    this.addInsightHandler = new AddInsightHandler(this.sessionManager);
    this.navigationHandler = new NavigationHandler(this.sessionManager);
    this.exportHandler = new ExportHandler(this.sessionManager);
    
    // NEW HANDLERS
    this.reviseHandler = new ReviseHandler(this.sessionManager);
    this.undoHandler = new UndoHandler(this.sessionManager);
    this.moveHandler = new MoveHandler(this.sessionManager);
    this.quickParseHandler = new QuickParseHandler(this.sessionManager);
    
    this.engine = new TractusEngine();
  }
```

**Add to handle method switch statement** (around line 48):
```typescript
async handle(params: TractusThinkParams): Promise<MCPToolResponse> {
  try {
    this.validateOperation(params);

    switch (params.operation) {
      case 'start':
        return await this.handleStart(params);
      case 'add':
        return await this.handleAdd(params);
      case 'navigate':
        return await this.handleNavigate(params);
      case 'export':
        return await this.handleExport(params);
      case 'analyze':
        return await this.handleAnalyze(params);
      
      // NEW OPERATIONS
      case 'revise':
        return await this.handleRevise(params);
      case 'undo':
        return await this.handleUndo(params);
      case 'move':
        return await this.handleMove(params);
      case 'quickparse':
        return await this.handleQuickParse(params);
        
      default:
        throw new WittgensteinError(
          `Unknown operation: ${params.operation}`,
          ErrorCode.INVALID_INPUT
        );
    }
  } catch (error) {
    return this.handleError(error);
  }
}
```

**Add new handler methods** (after existing handle methods):
```typescript
/**
 * Handle revise operation.
 */
private async handleRevise(params: TractusThinkParams): Promise<MCPToolResponse> {
  if (!params.session_id || !params.proposition_number || !params.new_content) {
    throw new WittgensteinError(
      'session_id, proposition_number, and new_content are required for revise operation',
      ErrorCode.INVALID_INPUT
    );
  }

  const reviseParams: ReviseParams = {
    session_id: params.session_id,
    proposition_number: params.proposition_number,
    new_content: params.new_content,
    preserve_children: params.preserve_children,
    validate_coherence: params.validate_coherence
  };

  return this.reviseHandler.handle(reviseParams);
}

/**
 * Handle undo operation.
 */
private async handleUndo(params: TractusThinkParams): Promise<MCPToolResponse> {
  if (!params.session_id) {
    throw new WittgensteinError(
      'session_id is required for undo operation',
      ErrorCode.INVALID_INPUT
    );
  }

  const undoParams: UndoParams = {
    session_id: params.session_id,
    confirm_orphaning: params.confirm_orphaning
  };

  return this.undoHandler.handle(undoParams);
}

/**
 * Handle move operation.
 */
private async handleMove(params: TractusThinkParams): Promise<MCPToolResponse> {
  if (!params.session_id || !params.proposition_number) {
    throw new WittgensteinError(
      'session_id and proposition_number are required for move operation',
      ErrorCode.INVALID_INPUT
    );
  }

  const moveParams: MoveParams = {
    session_id: params.session_id,
    proposition_number: params.proposition_number,
    new_parent_number: params.new_parent_number,
    new_position: params.new_position
  };

  return this.moveHandler.handle(moveParams);
}

/**
 * Handle quickparse operation.
 */
private async handleQuickParse(params: TractusThinkParams): Promise<MCPToolResponse> {
  if (!params.natural_text) {
    throw new WittgensteinError(
      'natural_text is required for quickparse operation',
      ErrorCode.INVALID_INPUT
    );
  }

  const quickParseParams: QuickParseParams = {
    session_id: params.session_id,
    natural_text: params.natural_text,
    preview_only: params.preview_only,
    auto_add: params.auto_add,
    parent_number: params.parent_number,
    parsing_strategy: params.parsing_strategy
  };

  return this.quickParseHandler.handle(quickParseParams);
}
```

### Task 4.2: Enhance Hybrid Integration in Export Handler
**File**: `src/handlers/export.ts`
**Add method after existing generateEnhancedVisualization**:
```typescript
/**
 * Generates enhanced hybrid thinking guidance.
 */
private generateHybridGuidance(tree: TractusTree): string {
  const analysisDepth = tree.metadata.maxDepth;
  const propositionCount = tree.metadata.totalPropositions;
  const completeness = this.calculateLogicalCompleteness(tree);

  // Dynamic guidance based on current analysis state
  if (completeness > 0.8 && analysisDepth >= 3) {
    return `

##  Hybrid Thinking Opportunity

**Status**: Your Tractatus analysis is well-developed (${(completeness*100).toFixed(1)}% complete, depth ${analysisDepth}).

**Suggested Next Step**: Switch to Sequential Thinking
- **Purpose**: Transform understanding into actionable steps
- **Use Cases**: 
  - "How do I implement these insights?"
  - "What's the process for applying this understanding?"
  - "How can I use this analysis in practice?"

**Why Switch**: You've achieved structural clarity. Sequential thinking will help you ACT on this understanding.

**Integration Pattern**: Analysis → Implementation → Synthesis
1. ALWAYS DO **DONE**: Tractatus analysis (understanding WHAT)
2. **NEXT**: Sequential planning (figuring out HOW)  
3. **FUTURE**: Return to Tractatus to formalize lessons learned`;
  }

  if (propositionCount < 5 || completeness < 0.3) {
    return `

##  Hybrid Thinking Opportunity

**Status**: Early stage analysis detected (${propositionCount} propositions, ${(completeness*100).toFixed(1)}% complete).

**Suggested Action**: Continue Tractatus decomposition
- **Focus**: Add more propositions to reach logical completeness
- **Tools**: Use 'quickparse' for faster natural language entry
- **Tools**: Use 'revise' to refine existing propositions

**Future Integration**: Once you reach 70%+ completeness, switch to Sequential for implementation planning.

**Why Continue**: Premature switching to Sequential thinking may result in acting on incomplete understanding.`;
  }

  return `

##  Hybrid Thinking Opportunity

**Status**: Mid-stage analysis (${propositionCount} propositions, ${(completeness*100).toFixed(1)}% complete).

**Current Options**:
1. **Deepen Analysis**: Add 2-3 more levels to current branches using 'add' operation
2. **Switch to Sequential**: "How do I use this understanding?" for implementation  
3. **Iterate**: Use Sequential to explore implications, then return here to formalize findings

**Integration Pattern Suggestions**:
- **For Complex Problems**: Alternate between tools every 10-15 thoughts
- **For Learning**: Use Tractatus to understand concepts, Sequential to practice them
- **For Design**: Use Tractatus to analyze requirements, Sequential to plan implementation

**Quality Check**: Use 'analyze' operation to review structural completeness before switching.`;
}

private calculateLogicalCompleteness(tree: TractusTree): number {
  // Simple completeness calculation - can be enhanced
  let completePropositions = 0;
  
  for (const [, prop] of tree.propositions) {
    // Consider a proposition "complete" if it's atomic OR has children
    if (prop.metadata.isAtomic || prop.children.length > 0) {
      completePropositions++;
    }
  }
  
  return tree.metadata.totalPropositions > 0 ? completePropositions / tree.metadata.totalPropositions : 0;
}
```

**Update the handle method** to include hybrid guidance:
```typescript
// In the handle method, after line 72 (responseText += `- **Topic:** ${tree.topic}`)
// Add this line:
responseText += this.generateHybridGuidance(tree);
```

### Task 4.3: Update Schema in MCP Server Index
**File**: `src/index.ts`
**Update the createSchemaProperties functions to include new operations**:

In `createAddProperties()` function, add after existing properties:
```typescript
// For 'revise' operation
proposition_number: {
  type: 'string',
  description: 'The proposition number to revise (required for revise operation)'
},
new_content: {
  type: 'string', 
  description: 'New content for the proposition (required for revise operation)'
},
preserve_children: {
  type: 'boolean',
  description: 'Whether to preserve child propositions during revision (optional, default true)'
},
validate_coherence: {
  type: 'boolean',
  description: 'Whether to validate coherence with children (optional, default true)'
},

// For 'undo' operation  
confirm_orphaning: {
  type: 'boolean',
  description: 'Confirm that orphaning propositions is acceptable (optional)'
},

// For 'move' operation
new_parent_number: {
  type: ['string', 'null'],
  description: 'New parent proposition number, or null for root level (optional for move operation)'
},
new_position: {
  type: 'number',
  description: 'Position among siblings at new location (optional)'
},

// For 'quickparse' operation
natural_text: {
  type: 'string',
  description: 'Natural language text to parse into propositions (required for quickparse operation)'
},
preview_only: {
  type: 'boolean', 
  description: 'Whether to only preview parsing without adding (optional, default true)'
},
auto_add: {
  type: 'boolean',
  description: 'Whether to automatically add parsed propositions (optional, requires session_id)'
},
parsing_strategy: {
  type: 'string',
  enum: ['auto', 'conjunction', 'causal', 'definition', 'enumeration'],
  description: 'Strategy for parsing natural language (optional, default auto)'
}
```

**Validation**: After Phase 4, test all operations through the unified interface.

---

##  PHASE 5: TESTING & VALIDATION

### Task 5.1: Create Comprehensive Test Suite
**File**: `tests/enhancements/enhanced-operations.test.ts` (NEW FILE)
**Create comprehensive test coverage**:
```typescript
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */
import { describe, it, expect, beforeEach } from 'vitest';
import { TractusThinkHandler } from '../../src/handlers/tractatus-think.js';
import { TractusThinkParams } from '../../src/types/index.js';

describe('Enhanced Tractatus Operations', () => {
  let handler: TractusThinkHandler;
  let sessionId: string;

  beforeEach(async () => {
    handler = new TractusThinkHandler();
    
    // Start a session for testing
    const startParams: TractusThinkParams = {
      operation: 'start',
      concept: 'Testing concept for enhancements',
      style: 'analytical'
    };
    
    const startResult = await handler.handle(startParams);
    const sessionMatch = startResult.content[0].text.match(/\*\*Session:\*\* ([a-f0-9-]{36})/);
    sessionId = sessionMatch![1];
    
    // Add a few test propositions
    await handler.handle({
      operation: 'add',
      session_id: sessionId,
      content: 'First test proposition'
    });
    
    await handler.handle({
      operation: 'add',
      session_id: sessionId,
      content: 'Second test proposition'
    });
  });

  describe('Revise Operation', () => {
    it('should revise proposition content successfully', async () => {
      const reviseParams: TractusThinkParams = {
        operation: 'revise',
        session_id: sessionId,
        proposition_number: '1',
        new_content: 'Revised first test proposition'
      };

      const result = await handler.handle(reviseParams);
      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('Revised');
      expect(result.content[0].text).toContain('Revised first test proposition');
    });

    it('should reject revision with bundled content', async () => {
      const reviseParams: TractusThinkParams = {
        operation: 'revise',
        session_id: sessionId,
        proposition_number: '1',
        new_content: 'This proposition contains multiple ideas and concepts bundled together'
      };

      const result = await handler.handle(reviseParams);
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('bundling');
    });

    it('should track revision history', async () => {
      // First revision
      await handler.handle({
        operation: 'revise',
        session_id: sessionId,
        proposition_number: '1',
        new_content: 'First revision'
      });

      // Second revision
      const result = await handler.handle({
        operation: 'revise',
        session_id: sessionId,
        proposition_number: '1',
        new_content: 'Second revision'
      });

      expect(result.content[0].text).toContain('2 revisions');
    });

    it('should validate required parameters', async () => {
      const result = await handler.handle({
        operation: 'revise',
        session_id: sessionId
        // Missing proposition_number and new_content
      });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('proposition_number');
    });
  });

  describe('Undo Operation', () => {
    it('should undo last add operation', async () => {
      // Add a proposition to undo
      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        content: 'Proposition to be undone'
      });

      // Undo it
      const result = await handler.handle({
        operation: 'undo',
        session_id: sessionId,
        confirm_orphaning: true
      });

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('Undo Successful');
    });

    it('should warn about orphaning without confirmation', async () => {
      // Add parent and child
      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        content: 'Parent proposition'
      });

      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        parent_number: '3',
        content: 'Child proposition'
      });

      // Try to undo without confirmation
      const result = await handler.handle({
        operation: 'undo',
        session_id: sessionId
      });

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('Orphaning Warning');
    });

    it('should handle empty undo stack gracefully', async () => {
      // Create new session with no actions
      const startResult = await handler.handle({
        operation: 'start',
        concept: 'Empty session'
      });
      
      const emptySessionMatch = startResult.content[0].text.match(/\*\*Session:\*\* ([a-f0-9-]{36})/);
      const emptySessionId = emptySessionMatch![1];

      const result = await handler.handle({
        operation: 'undo',
        session_id: emptySessionId
      });

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('Nothing to Undo');
    });
  });

  describe('Move Operation', () => {
    it('should move proposition to new parent', async () => {
      // Add a child to proposition 1
      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        parent_number: '1',
        content: 'Child of first proposition'
      });

      // Move the child to proposition 2
      const result = await handler.handle({
        operation: 'move',
        session_id: sessionId,
        proposition_number: '1.1',
        new_parent_number: '2'
      });

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('Moved Successfully');
      expect(result.content[0].text).toContain('2.1');
    });

    it('should move proposition to root level', async () => {
      // Add a child
      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        parent_number: '1',
        content: 'Child to move to root'
      });

      // Move to root
      const result = await handler.handle({
        operation: 'move',
        session_id: sessionId,
        proposition_number: '1.1',
        new_parent_number: null
      });

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('root level');
    });

    it('should prevent circular dependencies', async () => {
      // Add nested structure
      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        parent_number: '1',
        content: 'Child of 1'
      });

      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        parent_number: '1.1',
        content: 'Grandchild of 1'
      });

      // Try to move 1 under 1.1 (circular)
      const result = await handler.handle({
        operation: 'move',
        session_id: sessionId,
        proposition_number: '1',
        new_parent_number: '1.1'
      });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('circular');
    });
  });

  describe('QuickParse Operation', () => {
    it('should parse conjunctions correctly', async () => {
      const result = await handler.handle({
        operation: 'quickparse',
        natural_text: 'Truth is correspondence and coherence',
        preview_only: true
      });

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('Parse Preview');
      expect(result.content[0].text).toContain('correspondence');
      expect(result.content[0].text).toContain('coherence');
    });

    it('should parse causal relationships', async () => {
      const result = await handler.handle({
        operation: 'quickparse',
        natural_text: 'Consciousness emerges because of neural complexity',
        preview_only: true
      });

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('Causal Hierarchy');
      expect(result.content[0].text).toContain('emerges');
      expect(result.content[0].text).toContain('because');
    });

    it('should parse definitions', async () => {
      const result = await handler.handle({
        operation: 'quickparse',
        natural_text: 'Knowledge is defined as justified true belief',
        preview_only: true
      });

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('Definition Expansion');
      expect(result.content[0].text).toContain('Knowledge');
      expect(result.content[0].text).toContain('justified true belief');
    });

    it('should auto-add parsed propositions when requested', async () => {
      const result = await handler.handle({
        operation: 'quickparse',
        session_id: sessionId,
        natural_text: 'Intelligence involves reasoning and learning',
        preview_only: false,
        auto_add: true
      });

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('Added');
      expect(result.content[0].text).toContain('reasoning');
      expect(result.content[0].text).toContain('learning');
    });

    it('should detect bundling in parsed content', async () => {
      const result = await handler.handle({
        operation: 'quickparse',
        natural_text: 'This complex sentence contains many different ideas and concepts bundled together with various relationships',
        preview_only: true
      });

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('Bundling Analysis');
    });
  });

  describe('Philosophical Integrity', () => {
    it('should maintain atomicity principle across all operations', async () => {
      // Test that all operations reject bundled content
      const bundledContent = 'This contains multiple ideas and concepts together';
      
      // Revise should reject bundling
      const reviseResult = await handler.handle({
        operation: 'revise',
        session_id: sessionId,
        proposition_number: '1',
        new_content: bundledContent
      });
      expect(reviseResult.isError).toBe(true);
      
      // QuickParse should warn about bundling
      const parseResult = await handler.handle({
        operation: 'quickparse',
        natural_text: bundledContent,
        preview_only: true
      });
      expect(parseResult.content[0].text).toContain('bundling');
    });

    it('should preserve logical independence in move operations', async () => {
      // Create structure where move would violate independence
      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        parent_number: '1',
        content: 'Dependent on first proposition'
      });

      // Moving should warn about independence issues
      const result = await handler.handle({
        operation: 'move',
        session_id: sessionId,
        proposition_number: '1.1',
        new_parent_number: null
      });

      // Should succeed but potentially warn about independence
      expect(result.isError).toBe(false);
    });

    it('should track revision history for intellectual honesty', async () => {
      // Multiple revisions should be tracked
      await handler.handle({
        operation: 'revise',
        session_id: sessionId,
        proposition_number: '1',
        new_content: 'First revision'
      });

      await handler.handle({
        operation: 'revise',
        session_id: sessionId,
        proposition_number: '1',
        new_content: 'Second revision'  
      });

      const result = await handler.handle({
        operation: 'revise',
        session_id: sessionId,
        proposition_number: '1',
        new_content: 'Third revision'
      });

      expect(result.content[0].text).toContain('3 revision');
      expect(result.content[0].text).toContain('Thinking Cost');
    });
  });
});
```

### Task 5.2: Create Integration Test
**File**: `tests/enhancements/hybrid-integration.test.ts` (NEW FILE)
**Create tests for hybrid thinking workflow**:
```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { TractusThinkHandler } from '../../src/handlers/tractatus-think.js';
import { TractusThinkParams } from '../../src/types/index.js';

describe('Hybrid Thinking Integration', () => {
  let handler: TractusThinkHandler;

  beforeEach(() => {
    handler = new TractusThinkHandler();
  });

  it('should provide appropriate hybrid guidance for complete analysis', async () => {
    // Create a well-developed analysis
    const startResult = await handler.handle({
      operation: 'start',
      concept: 'What is machine learning?',
      style: 'exhaustive'
    });

    const sessionId = startResult.content[0].text.match(/\*\*Session:\*\* ([a-f0-9-]{36})/)![1];

    // Add sufficient propositions to reach completeness
    const propositions = [
      'Machine learning enables computers to learn without explicit programming',
      'Machine learning uses data to improve performance',
      'Machine learning algorithms identify patterns in data',
      'Pattern identification relies on statistical methods',
      'Statistical methods process large datasets',
      'Large datasets provide training examples'
    ];

    for (let i = 0; i < propositions.length; i++) {
      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        content: propositions[i],
        parent_number: i > 0 ? String(i) : null
      });
    }

    // Export to trigger hybrid guidance
    const exportResult = await handler.handle({
      operation: 'export',
      session_id: sessionId,
      format: 'markdown'
    });

    expect(exportResult.content[0].text).toContain('Hybrid Thinking Opportunity');
    expect(exportResult.content[0].text).toContain('Sequential Thinking');
  });

  it('should suggest continuing analysis for early-stage work', async () => {
    // Create minimal analysis
    const startResult = await handler.handle({
      operation: 'start',
      concept: 'Basic concept'
    });

    const sessionId = startResult.content[0].text.match(/\*\*Session:\*\* ([a-f0-9-]{36})/)![1];

    // Add only one proposition
    await handler.handle({
      operation: 'add',
      session_id: sessionId,
      content: 'Single basic proposition'
    });

    // Export should suggest continuing Tractatus
    const exportResult = await handler.handle({
      operation: 'export',
      session_id: sessionId,
      format: 'markdown'
    });

    expect(exportResult.content[0].text).toContain('Continue Tractatus decomposition');
    expect(exportResult.content[0].text).toContain('quickparse');
  });
});
```

### Task 5.3: Run Full Test Suite
**Commands to run after implementation**:
```bash
# Run all tests
npm test

# Run specific enhancement tests
npm test tests/enhancements/

# Run integration tests
npm test tests/integration/

# Type checking
npm run typecheck

# Linting
npm run lint
```

**Validation**: All tests must pass with no TypeScript errors or ESLint warnings.

---

##  PHASE 6: DOCUMENTATION & FINALIZATION

### Task 6.1: Update Main Documentation
**File**: `.claude/implementation-examples.md`
**Add section for new operations**:
```markdown
## Enhanced Operations Examples

### Revise Operation
Perfect for refining propositions while maintaining structure:

```typescript
// Revise proposition content
await tractatus_thinking({
  operation: 'revise',
  session_id: 'session-123',
  proposition_number: '1.2',
  new_content: 'Refined understanding of the concept',
  preserve_children: true,
  validate_coherence: true
});
```

### Undo Operation  
Single-step rollback for structural mistakes:

```typescript
// Undo last action
await tractatus_thinking({
  operation: 'undo',
  session_id: 'session-123',
  confirm_orphaning: false // Will warn about orphaned propositions
});
```

### Move Operation
Restructure as understanding evolves:

```typescript
// Move proposition to new location
await tractatus_thinking({
  operation: 'move',
  session_id: 'session-123',
  proposition_number: '2.1',
  new_parent_number: '1', // Move under proposition 1
  new_position: 2 // Position among siblings
});
```

### QuickParse Operation
Natural language to atomic propositions:

```typescript
// Preview parsing
await tractatus_thinking({
  operation: 'quickparse',
  natural_text: 'Truth involves correspondence and coherence with reality',
  preview_only: true // Shows how it would be parsed
});

// Auto-add parsed propositions
await tractatus_thinking({
  operation: 'quickparse',
  session_id: 'session-123',
  natural_text: 'Knowledge requires justification because beliefs need support',
  preview_only: false,
  auto_add: true,
  parent_number: '1'
});
```
```

### Task 6.2: Update CLAUDE.md
**File**: `CLAUDE.md`
**Update the operations section**:
```markdown
## MCP Tool
**`tractatus_thinking`** - Decompose ANY concept into logical structures

Operations:
- `start` - Begin analyzing a concept  
- `add` - Add propositions to the structure
- `navigate` - Move through the tree
- `export` - Export analysis
- `analyze` - Check structure completeness
- `revise` - Update proposition content while preserving structure
- `undo` - Single-step rollback for structural mistakes  
- `move` - Relocate propositions as understanding evolves
- `quickparse` - Parse natural language into atomic propositions
```

### Task 6.3: Create Migration Guide
**File**: `ENHANCEMENT_MIGRATION.md` (NEW FILE)
**Create guide for users upgrading**:
```markdown
# Tractatus Thinking Enhancement Migration Guide

## What's New (Version 2.0)

### Four New Operations
1. **Revise**: Update proposition content without losing structure
2. **Undo**: Single-step rollback when you make structural mistakes
3. **Move**: Relocate propositions as your understanding evolves  
4. **QuickParse**: Natural language to atomic propositions

### Enhanced Hybrid Integration
- Dynamic guidance for when to switch to sequential-thinking
- Context-aware suggestions based on analysis completeness
- Better integration patterns for complex reasoning workflows

## Migration Steps

### For Existing Sessions
- All existing sessions continue to work unchanged
- New operations are available immediately
- No data migration required

### For Existing Code
- All existing API calls continue to work
- New optional parameters added to TractusThinkParams
- Enhanced error messages provide better guidance

### New Workflows Enabled

#### Mistake Recovery
Before: Structural mistakes required session restart
```typescript
// OLD: Had to start over if you made a structural mistake
await tractatus_thinking({ operation: 'start', concept: 'Truth' });
// ... add many propositions
// Make mistake -> had to restart entire session
```

After: Use revise, undo, or move operations
```typescript
// NEW: Fix mistakes without starting over
await tractatus_thinking({ 
  operation: 'revise',
  session_id: sessionId,
  proposition_number: '1.2',
  new_content: 'Corrected understanding'
});
```

#### Faster Entry
Before: Had to manually create atomic propositions
```typescript
// OLD: Manual proposition creation
await tractatus_thinking({ operation: 'add', content: 'Truth is correspondence' });
await tractatus_thinking({ operation: 'add', content: 'Truth is coherence' });
```

After: Use quickparse for natural language
```typescript
// NEW: Parse natural language automatically
await tractatus_thinking({
  operation: 'quickparse',
  natural_text: 'Truth is correspondence and coherence',
  auto_add: true
});
```

#### Better Hybrid Workflows
Before: Manual coordination between thinking tools
```typescript
// OLD: Manual switching
await tractatus_thinking({ operation: 'export' });
// User manually decides when to switch to sequential-thinking
```

After: Guided hybrid integration
```typescript
// NEW: Automatic guidance provided
await tractatus_thinking({ operation: 'export' });
// Includes specific guidance on when/how to use sequential-thinking
```

## Best Practices with Enhancements

### Use Revise Sparingly
- Revisions are tracked as "thinking cost"
- Multiple revisions suggest the concept needs decomposition
- Use for clarification, not fundamental changes

### Use Undo for Structure, Revise for Content
- **Undo**: "I added this in the wrong place"
- **Revise**: "I phrased this poorly"

### Use Move When Understanding Evolves
- Initial placement isn't always optimal
- Structure should reflect your final understanding
- Move preserves all internal relationships

### Use QuickParse to Reduce Friction
- Start with natural language, let the tool suggest structure
- Always review parsed propositions before auto-adding
- Use preview mode to understand parsing strategies

### Follow Hybrid Guidance
- Export operation now includes specific switching recommendations
- Early stage: Continue Tractatus analysis
- Complete stage: Switch to sequential-thinking for implementation
- Mid-stage: Choose based on immediate needs

## Philosophical Integrity Maintained

### All Core Principles Preserved
- ALWAYS DO Atomicity: One thought per proposition
- ALWAYS DO Logical Independence: Siblings don't reference each other
- ALWAYS DO Silence Boundaries: Stop at metaphysical limits
- ALWAYS DO Show vs Say: Structure reveals what words cannot
- ALWAYS DO Tractatus Numbering: 1→1.1→1.11 (not 1.1.1)

### Enhanced, Not Replaced
- Tools reduce mechanical friction
- Cognitive rigor remains unchanged
- Philosophical discipline still required
- Structure still emerges through careful thinking

The enhancements make Tractatus thinking more usable while preserving everything that makes it valuable for structured analysis.
```

### Task 6.4: Final Integration Test
**Run complete workflow test**:
```bash
# Test the complete enhanced workflow
npm test && npm run typecheck && npm run lint

# Start the MCP server
npm start

# Test all operations through Claude Code interface
# (This requires manual testing with actual Claude Code)
```

**Validation**: Complete workflow must work end-to-end with no errors.

---

## MANDATORY Implementation Success Checklist

### Phase Completion Criteria
- [ ] **Phase 1**: Types compile without errors, new operations in union type
- [ ] **Phase 2**: Engine methods implemented with proper validation
- [ ] **Phase 3**: All handlers created and working independently  
- [ ] **Phase 4**: Unified routing working, hybrid guidance enhanced
- [ ] **Phase 5**: All tests passing, philosophical integrity validated
- [ ] **Phase 6**: Documentation updated, migration guide created

### Quality Assurance
- [ ] **Atomicity**: All operations reject bundled content appropriately
- [ ] **Independence**: Move operations validate logical independence
- [ ] **Coherence**: Revise operations check child relationships  
- [ ] **Structure**: Undo operations maintain tree integrity
- [ ] **Education**: Error messages teach Tractatus principles
- [ ] **Performance**: Operations complete within reasonable time
- [ ] **Memory**: Undo stack and revision history bounded appropriately

### User Experience 
- [ ] **Recovery**: Structural mistakes don't force session restart
- [ ] **Evolution**: Structure can be refined as understanding develops
- [ ] **Efficiency**: Natural language entry reduces mechanical work
- [ ] **Guidance**: Clear direction for hybrid thinking workflows
- [ ] **Transparency**: All operations explain what they're doing and why

### Philosophical Compliance
- [ ] **Tractatus Principles**: All core principles preserved throughout
- [ ] **Show vs Say**: Enhanced operations reveal structure, don't impose it
- [ ] **Silence Boundaries**: Parsing respects metaphysical limits
- [ ] **Intellectual Honesty**: Revision history maintains transparency
- [ ] **Logical Rigor**: Enhancements support careful thinking, don't replace it

---

## IMPROVED Getting Started Instructions for New Claude Instances

### Immediate Steps (First 5 minutes)
1. **Read Philosophy**: `cat .claude/wittgenstein-philosophy.md` (understand core principles)
2. **Check Current State**: `npm run typecheck && npm test` (see what works)
3. **Review Types**: `cat src/types/index.ts | head -100` (understand current architecture)
4. **Plan Implementation**: Start with Phase 1 (type extensions)

### Critical Success Factors
- **NEVER compromise atomicity principle** - bundling detection must work
- **ALWAYS validate logical independence** - especially in move operations  
- **PRESERVE Tractatus numbering** - 1→1.1→1.11, never 1.1.1
- **MAINTAIN philosophical integrity** - enhancements support thinking, don't replace it
- **TEST thoroughly** - both philosophical compliance and technical correctness

### When You're Stuck
- Re-read the philosophical foundation in `.claude/wittgenstein-philosophy.md`
- Check existing implementations in `src/handlers/` for patterns
- Run tests frequently: `npm test tests/enhancements/`
- Remember: reduce mechanical friction, preserve cognitive rigor

This implementation will transform Tractatus thinking from a rigid tool into a flexible thinking instrument while preserving everything that makes it philosophically valuable.