import { DecompositionType, Proposition, TractusTree } from '../types/index.js';
import { detectBundling, BundlingType } from './bundling-detector.js';

/**
 * Decomposition advisor utilities for helping LLMs determine when and how
 * to decompose propositions further, following Wittgenstein's principles.
 *
 * This tool provides guidance on decomposition opportunities without
 * generating content - it helps LLMs structure their own thinking.
 */

/**
 * Represents a decomposition suggestion for a proposition.
 */
export interface DecompositionSuggestion {
  recommended: boolean;
  reason: DecompositionReason;
  suggestedType: DecompositionType;
  guidance: string;
  confidence: number;
  examples?: string[];
}

/**
 * Reasons why decomposition might be recommended.
 */
export enum DecompositionReason {
  /** Proposition contains bundled concepts */
  BUNDLED_CONCEPTS = 'bundled_concepts',
  /** Content is too complex for single proposition */
  TOO_COMPLEX = 'too_complex',
  /** Contains multiple logical claims */
  MULTIPLE_CLAIMS = 'multiple_claims',
  /** Mixes abstraction levels */
  LEVEL_CONFUSION = 'level_confusion',
  /** Could benefit from clarification */
  NEEDS_CLARIFICATION = 'needs_clarification',
  /** Already atomic - no decomposition needed */
  ALREADY_ATOMIC = 'already_atomic',
  /** Approaching appropriate atomic level */
  NEAR_ATOMIC = 'near_atomic',
}

/**
 * Analyzes a proposition and provides decomposition guidance.
 *
 *
 * @param content - The proposition content to analyze
 * @param currentDepth - Current depth in the tree (for context)
 * @param maxDepth - Maximum allowed depth
 * @param isMarkedAtomic - Whether proposition is marked as atomic
 * @returns Decomposition suggestion
 *
 * @example
 * ```typescript
 * const suggestion = analyzeDecomposition(
 *   "APIs are fast and reliable",
 *   2,
 *   5,
 *   false
 * );
 * // Returns recommendation to decompose bundled concepts
 * ```
 */
// eslint-disable-next-line max-lines-per-function
export function analyzeDecomposition(
  content: string,
  currentDepth: number,
  maxDepth: number,
  isMarkedAtomic: boolean = false
): DecompositionSuggestion {
  // If marked as atomic, respect that decision
  if (isMarkedAtomic) {
    return {
      recommended: false,
      reason: DecompositionReason.ALREADY_ATOMIC,
      suggestedType: DecompositionType.ANALYSIS,
      guidance: 'Proposition is marked as atomic - no further decomposition needed',
      confidence: 0.95,
    };
  }

  // Check if at maximum depth
  if (currentDepth >= maxDepth) {
    return {
      recommended: false,
      reason: DecompositionReason.NEAR_ATOMIC,
      suggestedType: DecompositionType.ANALYSIS,
      guidance: 'Maximum depth reached - consider marking as atomic',
      confidence: 0.9,
    };
  }

  // Analyze for bundling patterns
  const bundlingAlerts = detectBundling(content);

  if (bundlingAlerts.length > 0) {
    const primaryAlert = bundlingAlerts[0]!;
    return createBundlingBasedSuggestion(primaryAlert);
  }

  // Analyze complexity indicators
  const complexityAnalysis = analyzeComplexity(content);

  if (complexityAnalysis.shouldDecompose) {
    return complexityAnalysis.suggestion;
  }

  // Check if content is very simple and might be atomic
  if (isLikelyAtomic(content, currentDepth)) {
    return {
      recommended: false,
      reason: DecompositionReason.NEAR_ATOMIC,
      suggestedType: DecompositionType.ANALYSIS,
      guidance:
        'Proposition appears atomic - consider marking as atomic if no further analysis needed',
      confidence: 0.7,
    };
  }

  // Default: might benefit from clarification
  return {
    recommended: true,
    reason: DecompositionReason.NEEDS_CLARIFICATION,
    suggestedType: DecompositionType.CLARIFICATION,
    guidance: 'Could benefit from clarification or more precise definition',
    confidence: 0.5,
    examples: [
      'Define key terms more precisely',
      'Specify the relationship between components',
      'Clarify the scope or boundaries',
    ],
  };
}

/**
 * Creates decomposition suggestion based on bundling detection.
 */
// eslint-disable-next-line max-lines-per-function, @typescript-eslint/no-unused-vars
function createBundlingBasedSuggestion(alert: {
  type: BundlingType;
  pattern: string;
  suggestion: string;
  confidence: number;
}): DecompositionSuggestion {
  const suggestionMap: Record<
    BundlingType,
    {
      type: DecompositionType;
      guidance: string;
      examples: string[];
    }
  > = {
    [BundlingType.CONJUNCTION]: {
      type: DecompositionType.ANALYSIS,
      guidance: 'Separate conjunctive elements into independent propositions',
      examples: [
        'Create separate propositions for each component',
        'Ensure each proposition can stand alone logically',
        'Consider the relationship between separated parts',
      ],
    },
    [BundlingType.LEVEL_CONFUSION]: {
      type: DecompositionType.CLARIFICATION,
      guidance: 'Separate abstract concepts from concrete details',
      examples: [
        'Place abstract principles at higher levels',
        'Move implementation details to sub-propositions',
        'Clarify the conceptual hierarchy',
      ],
    },
    [BundlingType.CIRCULAR]: {
      type: DecompositionType.CLARIFICATION,
      guidance: 'Replace circular definition with constituent elements',
      examples: [
        'Define in terms of other established concepts',
        'Break down into observable properties',
        'Identify the essential characteristics',
      ],
    },
    [BundlingType.COMPOUND]: {
      type: DecompositionType.ANALYSIS,
      guidance: 'Separate complex logical relationships into simpler components',
      examples: [
        'Create separate propositions for cause and effect',
        'Separate conditions from conclusions',
        'Break complex reasoning into steps',
      ],
    },
    [BundlingType.MULTIPLE_CLAIMS]: {
      type: DecompositionType.ANALYSIS,
      guidance: 'Isolate each distinct claim into its own proposition',
      examples: [
        'One proposition per logical claim',
        'Ensure each proposition makes a single assertion',
        'Organize claims hierarchically if related',
      ],
    },
  };

  const config = suggestionMap[alert.type];

  return {
    recommended: true,
    reason: DecompositionReason.BUNDLED_CONCEPTS,
    suggestedType: config.type,
    guidance: `${alert.suggestion}. ${config.guidance}`,
    confidence: alert.confidence,
    examples: config.examples,
  };
}

/**
 * Analyzes proposition complexity to determine decomposition needs.
 */
// eslint-disable-next-line max-lines-per-function
function analyzeComplexity(content: string): {
  shouldDecompose: boolean;
  suggestion: DecompositionSuggestion;
} {
  const wordCount = content.split(/\s+/).length;
  const sentenceCount = content.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
  const hasSubclauses = /[;:,]/.test(content);

  // Very long propositions usually need decomposition
  if (wordCount > 20) {
    return {
      shouldDecompose: true,
      suggestion: {
        recommended: true,
        reason: DecompositionReason.TOO_COMPLEX,
        suggestedType: DecompositionType.ANALYSIS,
        guidance: 'Proposition is too long - break into simpler components',
        confidence: 0.8,
        examples: [
          'Identify the main claim and supporting details',
          'Separate different aspects into sub-propositions',
          'Ensure each part can be evaluated independently',
        ],
      },
    };
  }

  // Multiple sentences indicate multiple claims
  if (sentenceCount > 1) {
    return {
      shouldDecompose: true,
      suggestion: {
        recommended: true,
        reason: DecompositionReason.MULTIPLE_CLAIMS,
        suggestedType: DecompositionType.ANALYSIS,
        guidance: 'Multiple sentences suggest multiple claims - separate them',
        confidence: 0.85,
        examples: [
          'Create one proposition per sentence/claim',
          'Organize claims in logical hierarchy',
          'Ensure independence between claims',
        ],
      },
    };
  }

  // Complex punctuation suggests internal structure
  if (hasSubclauses && wordCount > 12) {
    return {
      shouldDecompose: true,
      suggestion: {
        recommended: true,
        reason: DecompositionReason.TOO_COMPLEX,
        suggestedType: DecompositionType.CLARIFICATION,
        guidance: 'Complex internal structure - consider breaking down clauses',
        confidence: 0.7,
        examples: [
          'Separate main clause from subclauses',
          'Turn dependent clauses into independent propositions',
          'Clarify relationships between parts',
        ],
      },
    };
  }

  return {
    shouldDecompose: false,
    suggestion: {
      recommended: false,
      reason: DecompositionReason.NEAR_ATOMIC,
      suggestedType: DecompositionType.ANALYSIS,
      guidance: 'Proposition appears appropriately sized',
      confidence: 0.6,
    },
  };
}

/**
 * Determines if content is likely atomic based on various indicators.
 */
function isLikelyAtomic(content: string, depth: number): boolean {
  const wordCount = content.split(/\s+/).length;

  // Very short propositions are often atomic
  if (wordCount <= 4 && depth >= 3) {
    return true;
  }

  // Simple definitional statements
  const isDefinition = /^[\w\s]+ is [\w\s]+$/.test(content.trim());
  if (isDefinition && wordCount <= 6) {
    return true;
  }

  // Basic existence or property statements
  const isBasicStatement = /^[\w\s]+ (has|contains|includes|exists|occurs)/.test(content.trim());
  if (isBasicStatement && wordCount <= 7) {
    return true;
  }

  return false;
}

/**
 * Provides decomposition guidance for a complete proposition tree branch.
 *
 * @param proposition - The proposition to analyze
 * @param tree - The complete tree for context
 * @returns Decomposition suggestion with tree-level insights
 */
export function analyzePropositionInContext(
  proposition: Proposition,
  tree: TractusTree
): DecompositionSuggestion {
  const depth = proposition.level;
  const maxDepth = tree.options.maxDepth;

  // Get basic decomposition analysis
  const baseSuggestion = analyzeDecomposition(
    proposition.content,
    depth,
    maxDepth,
    proposition.metadata.isAtomic
  );

  // Enhance with tree context
  const siblings = getSiblings(proposition, tree);
  const hasManySiblings = siblings.length > 4;

  if (hasManySiblings && baseSuggestion.recommended) {
    baseSuggestion.guidance +=
      '. Note: This branch already has many siblings - ensure new decomposition maintains logical independence.';
  }

  return baseSuggestion;
}

/**
 * Gets sibling propositions for context analysis.
 */
function getSiblings(proposition: Proposition, tree: TractusTree): Proposition[] {
  if (proposition.parent === null) {
    // Root propositions - get other roots
    return Array.from(tree.propositions.values()).filter(
      p => p.parent === null && p.number !== proposition.number
    );
  }

  const parent = tree.propositions.get(proposition.parent);
  if (!parent) {
    return [];
  }

  return parent.children
    .map(childNum => tree.propositions.get(childNum))
    .filter(Boolean)
    .filter(p => p!.number !== proposition.number) as Proposition[];
}
