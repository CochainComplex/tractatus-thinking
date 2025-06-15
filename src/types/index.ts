export interface Proposition {
  number: string;
  content: string;
  level: number;

  // Relationships
  parent: string | null;
  children: string[];

  // Logical Properties
  metadata: {
    // Core properties
    isAtomic: boolean;
    confidence: number;
    decompositionType: DecompositionType;

    // Wittgensteinian properties
    truthValue?: boolean;
    isContradiction: boolean;
    isTautology: boolean;
    approachesSilence: boolean;

    // What is shown, not said
    showsNotSays?: {
      logicalForm?: string;
      structuralRelation?: string;
      limitOfLanguage?: boolean;
    };

    // Metadata
    created: Date;
    modified: Date;
  };
}

export enum DecompositionType {
  CLARIFICATION = 'clarification',
  ANALYSIS = 'analysis',
  CASES = 'cases',
  IMPLICATION = 'implication',
  NEGATION = 'negation',
}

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
  metadata: {
    totalPropositions: number;
    maxDepth: number;
    silenceBoundariesHit: string[];
    contradictionsFound: Array<[string, string]>;
    style: 'analytical' | 'exhaustive' | 'creative';
    created: Date;
    lastModified: Date;
  };

  // Session Options
  options: {
    maxDepth: number;
    confidenceThreshold: number;
    silenceBoundaryStrict: boolean;
  };

  // New fields for enhanced operations (Phase 1 Task 1.4)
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

export interface NavigationResult {
  proposition: Proposition;
  path: string[];
  siblings: Proposition[];
}

// Error Types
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
  INVALID_INPUT = 'INVALID_INPUT', // NEW: For thinking assistant validation
  SIZE_LIMIT = 'SIZE_LIMIT',
  DEPTH_LIMIT_EXCEEDED = 'DEPTH_LIMIT_EXCEEDED', // NEW: For depth validation
  CONFIDENCE_BELOW_THRESHOLD = 'CONFIDENCE_BELOW_THRESHOLD', // NEW: For confidence validation
  PROPOSITION_NOT_FOUND = 'PROPOSITION_NOT_FOUND', // NEW: For parent validation
  ATOMIC_PROPOSITION = 'ATOMIC_PROPOSITION', // NEW: For atomic flag enforcement
}

export class SilenceBoundaryError extends WittgensteinError {
  constructor(reason: string, tractatusRef?: string) {
    super(`Silence boundary reached: ${reason}`, ErrorCode.SILENCE_BOUNDARY, {
      reason,
      tractatusReference: tractatusRef,
    });
  }
}

// NEW: Thinking Assistant Types for the transformed architecture

/**
 * Parameters for the add_proposition tool.
 * Moved from handler to shared types for consistency.
 */
export interface AddPropositionParams {
  session_id: string;
  content: string;
  parent_number?: string | null;
  decomposition_type?: DecompositionType;
  is_atomic?: boolean;
  confidence?: number;
}

/**
 * Result of adding a proposition to the analysis tree.
 */
export interface PropositionResult {
  number: string;
  warnings?: string[];
}

/**
 * Result of validating a proposition before adding.
 */
export interface PropositionValidationResult {
  isValid: boolean;
  warnings: string[];
}

/**
 * Suggestions for next steps in analysis.
 */
export interface SuggestionResult {
  suggestions: string[];
  canDecompose: boolean;
  shouldStop: boolean;
}

/**
 * Analysis of the overall logical structure.
 */
export interface StructureAnalysis {
  totalPropositions: number;
  maxDepth: number;
  averageBranching: number;
  logicalCompleteness: number;
  structuralIssues: string[];
}

// Session Management Types
export interface SessionManager {
  createSession(id: string, tree: TractusTree): string;
  getSession(id: string): TractusTree | undefined;
  listSessions(): string[];
  cleanupSessions(): void;
}

// Formatter Types
export interface Formatter {
  format(tree: TractusTree): string;
  formatProposition(prop: Proposition): string;
}

export interface ExportOptions {
  format: 'markdown' | 'json' | 'graphviz';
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

// MCP-Specific Types
export interface MCPToolResponse {
  content: Array<{
    type: 'text';
    text: string;
  }>;
  isError?: boolean;
}

// Unified Tractatus Think Parameters
export type TractusOperation =
  | 'start'
  | 'add'
  | 'navigate'
  | 'export'
  | 'analyze'
  | 'revise'
  | 'undo'
  | 'move'
  | 'quickparse';

export interface TractusThinkParams {
  operation: TractusOperation;

  // For 'start' operation
  concept?: string;
  thoughts?: string; // For quick mode
  depth_limit?: number;
  confidence_threshold?: number;
  style?: 'analytical' | 'exhaustive' | 'creative';

  // For 'add' operation
  session_id?: string;
  content?: string;
  parent_number?: string | null;
  decomposition_type?: DecompositionType;
  is_atomic?: boolean;
  confidence?: number;

  // For 'navigate' operation
  target?: string;
  child_index?: number;

  // For 'export' operation
  format?: 'markdown' | 'json' | 'graphviz';
  include_metadata?: boolean;

  // For 'analyze' operation - no additional params needed

  // For 'revise' operation (Phase 1 Task 1.5)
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

// New parameter interfaces for enhanced operations (Phase 1 Task 1.2)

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

// New supporting types for enhanced operations (Phase 1 Task 1.3)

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
  reversalData: Record<string, unknown>; // Data needed to reverse the action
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
  parseMethod:
    | 'conjunction_split'
    | 'causal_hierarchy'
    | 'definition_expansion'
    | 'list_enumeration';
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

// Legacy interfaces - kept for backward compatibility in existing handlers
export interface NavigateParams {
  session_id: string;
  target: 'parent' | 'child' | 'sibling' | 'root' | (string & Record<never, never>);
  child_index?: number;
}

export interface ExportParams {
  session_id: string;
  format?: 'markdown' | 'json';
  include_metadata?: boolean;
}

// Additional Options and Thinking Types
export interface ThinkOptions {
  maxDepth?: number;
  confidenceThreshold?: number;
  style?: 'analytical' | 'exhaustive' | 'creative';
  silenceBoundaryStrict?: boolean;
}

// Silence Boundary Detection
export interface SilenceBoundary {
  type: 'metaphysical' | 'ethical' | 'aesthetic' | 'mystical';
  markers: string[];
  confidence: number;
  tractatusReference?: string;
}

export interface SilenceDetectionResult {
  triggered: boolean;
  reason: string;
  tractatusReference?: string;
  suggestion?: string;
}

// Navigation and Tree Utilities
