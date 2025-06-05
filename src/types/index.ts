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
}

export interface TractSession {
  id: string;
  concept: string;
  propositions: Proposition[];
  rootProposition: Proposition;
  timestamp: Date;
  finished: boolean;
  tree: TractusTree;
}

export interface NavigationResult {
  proposition: Proposition;
  path: string[];
  siblings: Proposition[];
}

export type ThinkingStatus = 'active' | 'complete' | 'limited';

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
  SIZE_LIMIT = 'SIZE_LIMIT',
}

export class SilenceBoundaryError extends WittgensteinError {
  constructor(reason: string, tractatusRef?: string) {
    super(`Silence boundary reached: ${reason}`, ErrorCode.SILENCE_BOUNDARY, {
      reason,
      tractatusReference: tractatusRef,
    });
  }
}

// Truth Function Types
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

// MCP-Specific Types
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
export interface TreeNavigator {
  getCurrentPosition(): Proposition | null;
  navigateToParent(): Proposition | null;
  navigateToChild(index: number): Proposition | null;
  navigateToSibling(direction: 'next' | 'prev'): Proposition | null;
  navigateToRoot(): Proposition;
  getPath(): string[];
}

// Logical Analysis Types
export interface LogicalAnalysis {
  isIndependent: boolean;
  hasCircularReferences: boolean;
  coversLogicalSpace: boolean;
  truthFunctionalRelation?: TruthFunction;
  atomicComponents: string[];
}

// Generation Context
export interface GenerationContext {
  depth: number;
  parentProposition?: Proposition;
  siblingCount: number;
  totalPropositions: number;
  silenceBoundariesEncountered: SilenceBoundary[];
  confidenceLevel: number;
}
