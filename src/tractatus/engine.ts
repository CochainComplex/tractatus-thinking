import {
  TractusTree,
  Proposition,
  ThinkOptions,
  DecompositionType,
  WittgensteinError,
  ErrorCode,
} from '../types/index.js';
import { SilenceDetector } from '../utils/silence-detector.js';
import { NumberingSystem } from '../utils/numbering-system.js';
import { validatePropositionParams } from '../utils/validation.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * The core philosophical reasoning engine that implements Wittgenstein's Tractatus method.
 *
 * This engine generates hierarchical proposition structures following the authentic
 * Tractatus Logico-Philosophicus numbering system and philosophical principles.
 *
 * @example
 * ```typescript
 * const engine = new TractusEngine();
 * const tree = engine.think("What is consciousness?", {
 *   style: "analytical",
 *   maxDepth: 5
 * });
 * console.log(tree.propositions.size); // Number of generated propositions
 * ```
 */
export class TractusEngine {
  private silenceDetector: SilenceDetector;
  private numberingSystem: NumberingSystem;

  /**
   * Creates a new TractusEngine instance with default utilities.
   *
   * Initializes the silence detector and numbering system required for
   * philosophical analysis according to Wittgenstein's method.
   */
  constructor() {
    this.silenceDetector = new SilenceDetector();
    this.numberingSystem = new NumberingSystem();
  }

  /**
   * Analyzes a philosophical concept using Wittgenstein's Tractatus method.
   *
   * Generates a hierarchical tree of propositions numbered according to the
   * authentic Tractatus system (1, 1.1, 1.11, etc.). The analysis respects
   * silence boundaries and maintains logical independence between siblings.
   *
   * @param concept - The philosophical concept or question to analyze
   * @param options - Configuration options for the analysis
   * @param options.style - Analysis style: "analytical" (focused), "exhaustive" (comprehensive), or "creative" (exploratory)
   * @param options.maxDepth - Maximum depth of proposition nesting (default: 5, max: 10)
   * @param options.confidenceThreshold - Minimum confidence level for propositions (default: 0.3)
   *
   * @returns A TractusTree containing the complete hierarchical analysis
   *
   * @throws {WittgensteinError} When concept cannot be analyzed or generation fails
   *
   * @example
   * ```typescript
   * const tree = engine.think("What is knowledge?", {
   *   style: "analytical",
   *   maxDepth: 4
   * });
   *
   * // Access root proposition
   * const root = tree.propositions.get("1");
   * console.log(root?.content); // "Knowledge involves justified true belief"
   *
   * // Navigate to child propositions
   * const child = tree.propositions.get("1.1");
   * console.log(child?.content); // "Knowledge requires justified belief"
   * ```
   */
  /**
   * LEGACY METHOD - for backwards compatibility only.
   * NEW PATTERN: Use initializeSession() instead.
   *
   * This method now just initializes an empty structure instead of generating content.
   * The thinking assistant pattern requires the LLM to provide all content via addProposition().
   */
  think(concept: string, options: ThinkOptions = {}): TractusTree {
    // NEW: Just initialize empty structure - no content generation
    return this.initializeSession(concept, options);
  }

  // ==================== REMOVED CONTENT GENERATION METHODS ====================
  // The following methods violated the thinking assistant pattern by generating
  // hardcoded philosophical content instead of letting the LLM think:
  //
  // - generateProposition(): Generated propositions automatically
  // - decomposeProposition(): Automatically decomposed concepts
  // - generateDecompositions(): Created hardcoded decompositions
  // - generateAnalyticalDecompositions(): Hardcoded "analytical" patterns
  // - generateExhaustiveDecompositions(): Hardcoded "exhaustive" patterns
  // - generateCreativeDecompositions(): Hardcoded "creative" patterns
  //
  // These represented the "Wittgenstein Bible" anti-pattern where the tool
  // quoted patterns instead of enabling genuine philosophical thinking.
  // The thinking assistant pattern requires the LLM to provide ALL content.

  // REMOVED: calculateConfidence - Part of content generation pattern

  private determineDecompositionType(content: string): DecompositionType {
    const lowerContent = content.toLowerCase();

    if (lowerContent.includes('not') || lowerContent.includes('cannot')) {
      return DecompositionType.NEGATION;
    }
    if (
      lowerContent.includes('if') ||
      lowerContent.includes('implies') ||
      lowerContent.includes('therefore')
    ) {
      return DecompositionType.IMPLICATION;
    }
    if (
      lowerContent.includes('case') ||
      lowerContent.includes('either') ||
      lowerContent.includes('or')
    ) {
      return DecompositionType.CASES;
    }
    if (
      lowerContent.includes('is') ||
      lowerContent.includes('means') ||
      lowerContent.includes('defined as')
    ) {
      return DecompositionType.CLARIFICATION;
    }
    return DecompositionType.ANALYSIS;
  }

  private detectContradiction(content: string, tree?: TractusTree): boolean {
    // Pattern-based contradiction detection
    const contradictionPatterns = [
      /both .* and not .*/i,
      /neither .* nor .*/i,
      /impossible.*exists/i,
      /cannot.*must/i,
      /always.*never/i,
      /all.*none/i,
      /every.*no/i,
      /never.*always/i,
    ];

    const hasPatternContradiction =
      contradictionPatterns.some(pattern => pattern.test(content)) ||
      content.includes('contradiction') ||
      (content.includes('not') && content.includes(' is ') && content.includes(' and '));

    // If we have access to the tree, check for logical contradictions with existing propositions
    if (tree) {
      const hasLogicalContradiction = this.checkForLogicalContradictions(content, tree);
      return hasPatternContradiction || hasLogicalContradiction;
    }

    return hasPatternContradiction;
  }

  private detectTautology(content: string): boolean {
    // Enhanced tautology detection
    const tautologyPatterns = [
      /always true/i,
      /necessarily/i,
      /by definition/i,
      /logically follows/i,
      /tautolog/i,
      /self[-\s]evident/i,
      /trivially true/i,
      /bachelor.*unmarried.*men?/i, // Classic tautology example
      /triangle.*three.*sides/i,
      /all.*are.*by.*nature/i,
    ];

    return tautologyPatterns.some(pattern => pattern.test(content));
  }

  private checkForLogicalContradictions(newContent: string, tree: TractusTree): boolean {
    // Check if the new proposition contradicts any existing propositions
    for (const existingProp of Array.from(tree.propositions.values())) {
      if (this.areLogicallyContradictory(newContent, existingProp.content)) {
        // Record the contradiction in tree metadata
        tree.metadata.contradictionsFound.push([existingProp.number, 'new']);
        return true;
      }
    }
    return false;
  }

  private areLogicallyContradictory(content1: string, content2: string): boolean {
    // Normalize content for comparison
    const norm1 = content1.toLowerCase().trim();
    const norm2 = content2.toLowerCase().trim();

    // Check for direct negation patterns
    if (this.isDirectNegation(norm1, norm2)) {
      return true;
    }

    // Check for universal vs particular contradictions
    if (this.isUniversalParticularContradiction(norm1, norm2)) {
      return true;
    }

    // Check for always/never contradictions
    if (this.isAlwaysNeverContradiction(norm1, norm2)) {
      return true;
    }

    return false;
  }

  private isDirectNegation(content1: string, content2: string): boolean {
    // Look for "X is Y" vs "X is not Y" patterns
    const patterns = [
      { positive: /(.+)\s+is\s+(.+)/, negative: /(.+)\s+is\s+not\s+(.+)/ },
      { positive: /(.+)\s+are\s+(.+)/, negative: /(.+)\s+are\s+not\s+(.+)/ },
      { positive: /(.+)\s+has\s+(.+)/, negative: /(.+)\s+does\s+not\s+have\s+(.+)/ },
      { positive: /(.+)\s+can\s+(.+)/, negative: /(.+)\s+cannot\s+(.+)/ },
      { positive: /(.+)\s+must\s+(.+)/, negative: /(.+)\s+cannot\s+(.+)/ },
    ];

    for (const pattern of patterns) {
      const match1Pos = content1.match(pattern.positive);
      const match2Neg = content2.match(pattern.negative);
      const match1Neg = content1.match(pattern.negative);
      const match2Pos = content2.match(pattern.positive);

      if (
        (match1Pos && match2Neg && this.sameSubject(match1Pos, match2Neg)) ||
        (match1Neg && match2Pos && this.sameSubject(match1Neg, match2Pos))
      ) {
        return true;
      }
    }

    return false;
  }

  private isUniversalParticularContradiction(content1: string, content2: string): boolean {
    // "All X are Y" vs "Some X are not Y"
    const universalPattern = /(?:all|every)\s+(.+?)\s+are\s+(.+)/;
    const particularNegPattern = /(?:some|not all)\s+(.+?)\s+are\s+not\s+(.+)/;

    const universal1 = content1.match(universalPattern);
    const particular2 = content2.match(particularNegPattern);
    const universal2 = content2.match(universalPattern);
    const particular1 = content1.match(particularNegPattern);

    return (
      (universal1 && particular2 && this.sameSubject(universal1, particular2)) ||
      (universal2 && particular1 && this.sameSubject(universal2, particular1))
    );
  }

  private isAlwaysNeverContradiction(content1: string, content2: string): boolean {
    // "X always Y" vs "X never Y"
    const alwaysPattern = /(.+?)\s+always\s+(.+)/;
    const neverPattern = /(.+?)\s+never\s+(.+)/;

    const always1 = content1.match(alwaysPattern);
    const never2 = content2.match(neverPattern);
    const always2 = content2.match(alwaysPattern);
    const never1 = content1.match(neverPattern);

    return (
      (always1 && never2 && this.sameSubject(always1, never2)) ||
      (always2 && never1 && this.sameSubject(always2, never1))
    );
  }

  private sameSubject(match1: RegExpMatchArray, match2: RegExpMatchArray): boolean {
    if (match1[1] == null || match2[1] == null || match1[1] === '' || match2[1] === '')
      return false;

    // Normalize subjects for comparison
    const subject1 = match1[1].trim().toLowerCase();
    const subject2 = match2[1].trim().toLowerCase();

    // Check for exact match or very similar subjects
    return subject1 === subject2 || this.areSimilarSubjects(subject1, subject2);
  }

  private areSimilarSubjects(subject1: string, subject2: string): boolean {
    // Handle plural/singular variations
    const normalize = (s: string): string => s.replace(/s$/, ''); // Simple pluralization handling
    return normalize(subject1) === normalize(subject2);
  }

  private analyzeShowVsSay(content: string): {
    logicalForm: string;
    structuralRelation: string;
    limitOfLanguage: boolean;
  } {
    // Analyze what the proposition shows vs. what it says (Tractatus principle)
    return {
      logicalForm:
        content.includes('structure') || content.includes('relation') ? 'structural' : 'content',
      structuralRelation:
        content.includes('relationship') || content.includes('between') ? 'relational' : 'property',
      limitOfLanguage:
        content.includes('ineffable') ||
        content.includes('cannot express') ||
        content.includes('beyond words'),
    };
  }

  private isAtomicProposition(content: string): boolean {
    // Check simple atomic patterns first
    if (this.isSimpleAtomicPattern(content)) {
      return true;
    }

    // Check for complexity indicators
    const lowerContent = content.toLowerCase();
    if (
      this.hasAbstractConcepts(lowerContent) ||
      this.hasComplexPredicates(lowerContent) ||
      this.hasDefinitionalLanguage(lowerContent) ||
      this.hasLogicalOperators(lowerContent)
    ) {
      return false;
    }

    // Simple and concrete propositions under 30 chars
    return content.length < 30;
  }

  private isSimpleAtomicPattern(content: string): boolean {
    // Simple patterns that are definitely atomic
    return (
      /^[A-Z][a-z]+ exists$/i.test(content) ||
      /^(The |This )?[A-Z][a-z]+ is (red|blue|green|yellow|black|white|large|small|hot|cold)$/i.test(
        content
      ) ||
      /^[A-Z][a-z]+ (touches|precedes|follows|equals) [A-Z][a-z]+$/i.test(content) ||
      /^[A-Z][a-z]+ (equals|is) \d+$/i.test(content)
    );
  }

  private hasAbstractConcepts(lowerContent: string): boolean {
    const abstractConcepts = [
      'consciousness',
      'knowledge',
      'meaning',
      'purpose',
      'intelligence',
      'understanding',
      'awareness',
      'experience',
      'belief',
      'truth',
      'reality',
      'existence',
      'essence',
      'nature',
      'system',
      'property',
      'relationship',
      'structure',
      'process',
      'function',
      'behavior',
    ];
    return abstractConcepts.some(concept => lowerContent.includes(concept));
  }

  private hasComplexPredicates(lowerContent: string): boolean {
    const complexPredicates = [
      'has',
      'involves',
      'requires',
      'consists of',
      'emerges from',
      'results in',
      'leads to',
      'depends on',
      'relates to',
      'appears to',
      'seems to',
      'tends to',
      'represents',
      'symbolizes',
      'expresses',
    ];
    return complexPredicates.some(predicate => lowerContent.includes(predicate));
  }

  private hasDefinitionalLanguage(lowerContent: string): boolean {
    const definitionalLanguage = [
      'is a',
      'is the',
      'are',
      'means',
      'refers to',
      'denotes',
      'signifies',
      'constitutes',
      'comprises',
      'embodies',
    ];
    return definitionalLanguage.some(phrase => lowerContent.includes(phrase));
  }

  private hasLogicalOperators(lowerContent: string): boolean {
    const logicalOperators = [
      'and',
      'or',
      'if',
      'not',
      'because',
      'therefore',
      'implies',
      'but',
      'however',
      'although',
    ];
    return logicalOperators.some(op => lowerContent.includes(op));
  }

  private ensureLogicalIndependence(decompositions: string[]): string[] {
    // Ensure siblings are logically independent (Tractatus principle)
    // Siblings can share terms from the parent but should explore different aspects
    const independent: string[] = [];

    for (const decomp of decompositions) {
      // Check if this decomposition is substantially different from existing ones
      const isIndependent = independent.every(
        existing => !this.hasSubstantialContentOverlap(decomp, existing)
      );

      if (isIndependent) {
        independent.push(decomp);
      }
    }

    return independent;
  }

  private hasSubstantialContentOverlap(content1: string, content2: string): boolean {
    // Check if two propositions are exploring the same aspect
    // Allow shared subjects/topics but require different predicates/aspects

    const words1 = content1.toLowerCase().split(/\s+/);
    const words2 = content2.toLowerCase().split(/\s+/);

    // Extract key predicates/concepts (excluding shared subject terms)
    const commonSubjects = [
      'consciousness',
      'knowledge',
      'ai',
      'intelligence',
      'system',
      'the',
      'a',
      'an',
      'is',
      'has',
      'have',
    ];

    const concepts1 = words1.filter(
      word =>
        word.length > 3 &&
        !commonSubjects.includes(word) &&
        !['and', 'or', 'but', 'with', 'from', 'that', 'this', 'which'].includes(word)
    );

    const concepts2 = words2.filter(
      word =>
        word.length > 3 &&
        !commonSubjects.includes(word) &&
        !['and', 'or', 'but', 'with', 'from', 'that', 'this', 'which'].includes(word)
    );

    // Check if they share significant conceptual content
    const sharedConcepts = concepts1.filter(c1 =>
      concepts2.some(c2 => c1 === c2 || this.areSimilarConcepts(c1, c2))
    );

    const overlapRatio = sharedConcepts.length / Math.min(concepts1.length, concepts2.length);

    // Consider substantial overlap if >70% of concepts are shared
    return overlapRatio > 0.7;
  }

  private areSimilarConcepts(concept1: string, concept2: string): boolean {
    // Check if concepts are synonyms or very similar
    const synonymGroups = [
      ['experience', 'experiences', 'experiencing'],
      ['emerges', 'emergence', 'emerging', 'arises', 'arising'],
      ['properties', 'property', 'qualities', 'quality', 'characteristics'],
      ['activity', 'activities', 'processes', 'process'],
      ['subjective', 'personal', 'individual'],
      ['neural', 'brain', 'neurological'],
      ['qualitative', 'experiential'],
    ];

    return synonymGroups.some(group => group.includes(concept1) && group.includes(concept2));
  }

  // REMOVED: hasSignificantOverlap, referencesOther, extractKeyTerms, extractSubject
  // These were part of the content generation pattern

  private updateTreeMetadata(tree: TractusTree): void {
    tree.metadata.totalPropositions = tree.propositions.size;
    tree.metadata.maxDepth = Math.max(...Array.from(tree.propositions.values()).map(p => p.level));
    tree.metadata.lastModified = new Date();
  }

  // ==================== NEW THINKING ASSISTANT METHODS ====================
  // These methods implement the thinking assistant pattern where LLM provides
  // content and the engine provides structure management

  /**
   * Initialize a new Tractatus thinking session.
   * Unlike the old think() method, this doesn't generate any content.
   * Returns an empty structure for the LLM to fill with propositions.
   */
  initializeSession(topic: string, options: ThinkOptions = {}): TractusTree {
    return {
      id: uuidv4(),
      topic,
      propositions: new Map(),
      rootNumbers: [],
      currentPosition: '1',
      navigationHistory: ['1'],
      metadata: {
        totalPropositions: 0,
        maxDepth: 0,
        silenceBoundariesHit: [],
        contradictionsFound: [],
        style: options.style || 'analytical',
        created: new Date(),
        lastModified: new Date(),
      },
      options: {
        maxDepth: options.maxDepth ?? 5,
        confidenceThreshold: options.confidenceThreshold ?? 0.3,
        silenceBoundaryStrict: options.silenceBoundaryStrict ?? false,
      },
    };
  }

  /**
   * Add a proposition provided by the LLM.
   * The engine doesn't generate content - it just manages structure.
   */
  addProposition(
    tree: TractusTree,
    content: string,
    parentNumber: string | null = null,
    options: {
      decompositionType?: DecompositionType;
      confidence?: number;
      isAtomic?: boolean;
    } = {}
  ): { number: string; warnings?: string[] } {
    // Use session options for validation (these were set when the session was created)
    const sessionOptions = {
      maxDepth: tree.options.maxDepth,
      confidenceThreshold: tree.options.confidenceThreshold,
    };

    // Validate all parameters first
    const validated = validatePropositionParams(
      content,
      parentNumber,
      options,
      tree,
      sessionOptions
    );

    const warnings: string[] = [];
    const number = this.generatePropositionNumber(tree, validated.parentNumber);

    // Check silence boundaries and collect warnings
    this.checkSilenceBoundaries(validated.content, number, tree, warnings);

    // Create and add the proposition with validated parameters
    const proposition = this.createProposition(
      validated.content,
      number,
      validated.parentNumber,
      {
        decompositionType: validated.decompositionType,
        confidence: validated.confidence,
        isAtomic: validated.isAtomic,
      },
      tree
    );
    tree.propositions.set(number, proposition);

    // Update tree structure
    this.updateTreeStructure(tree, number, validated.parentNumber);

    return { number, warnings };
  }

  private generatePropositionNumber(tree: TractusTree, parentNumber: string | null): string {
    if (parentNumber === null || parentNumber === undefined) {
      const nextRootNumber = tree.rootNumbers.length + 1;
      const number = String(nextRootNumber);
      tree.rootNumbers.push(number);
      return number;
    } else {
      const parent = tree.propositions.get(parentNumber);
      if (!parent) {
        throw new WittgensteinError(
          `Parent proposition ${parentNumber} not found`,
          ErrorCode.INVALID_INPUT
        );
      }
      const childIndex = parent.children.length;
      return this.numberingSystem.generateChildNumber(parentNumber, childIndex);
    }
  }

  private checkSilenceBoundaries(
    content: string,
    number: string,
    tree: TractusTree,
    warnings: string[]
  ): void {
    const silenceCheck = this.silenceDetector.detect(content, this.getLevel(number));
    if (silenceCheck.triggered) {
      warnings.push(`Approaching silence boundary: ${silenceCheck.reason}`);
      tree.metadata.silenceBoundariesHit.push(silenceCheck.reason);
    }
  }

  private createProposition(
    content: string,
    number: string,
    parentNumber: string | null,
    options: { decompositionType?: DecompositionType; confidence?: number; isAtomic?: boolean },
    tree: TractusTree
  ): Proposition {
    return {
      number,
      content,
      parent: parentNumber,
      children: [],
      level: this.getLevel(number),
      metadata: {
        isAtomic: options.isAtomic ?? this.isAtomicProposition(content),
        confidence: options.confidence ?? this.calculateDefaultConfidence(number),
        decompositionType: options.decompositionType ?? DecompositionType.ANALYSIS,
        isContradiction: this.detectContradiction(content, tree),
        isTautology: this.detectTautology(content),
        approachesSilence: false, // Will be set by checkSilenceBoundaries
        created: new Date(),
        modified: new Date(),
      },
    };
  }

  private updateTreeStructure(
    tree: TractusTree,
    number: string,
    parentNumber: string | null
  ): void {
    if (parentNumber !== null && parentNumber !== undefined) {
      const parent = tree.propositions.get(parentNumber);
      if (parent) {
        parent.children.push(number);
      }
    }
    this.updateTreeMetadata(tree);
  }

  /**
   * Check if adding a proposition would violate logical principles.
   * Returns warnings but doesn't prevent the LLM from adding it.
   */
  validateProposition(
    tree: TractusTree,
    content: string,
    parentNumber: string | null
  ): { isValid: boolean; warnings: string[] } {
    const warnings: string[] = [];

    if (parentNumber !== null && parentNumber !== undefined) {
      const parent = tree.propositions.get(parentNumber);
      if (!parent) {
        return { isValid: false, warnings: [`Parent proposition ${parentNumber} not found`] };
      }

      // Check logical independence with siblings
      const siblings = parent.children
        .map(childNumber => tree.propositions.get(childNumber))
        .filter(prop => prop !== undefined)
        .map(prop => prop.content);

      for (const siblingContent of siblings) {
        if (
          siblingContent !== null &&
          siblingContent !== undefined &&
          siblingContent !== '' &&
          this.ensureLogicalIndependence([content, siblingContent]).length === 0
        ) {
          warnings.push(`May violate logical independence with sibling proposition`);
        }
      }
    }

    // Check silence boundaries
    const level =
      parentNumber !== null && parentNumber !== undefined ? this.getLevel(parentNumber) + 1 : 1;
    const silenceCheck = this.silenceDetector.detect(content, level);
    if (silenceCheck.triggered) {
      warnings.push(`Approaches silence boundary: ${silenceCheck.reason}`);
    }

    return { isValid: warnings.length === 0, warnings };
  }

  /**
   * Suggest next steps for developing the analysis.
   * Provides guidance to the LLM without generating content.
   */
  suggestNextSteps(
    tree: TractusTree,
    currentNumber: string
  ): {
    suggestions: string[];
    canDecompose: boolean;
    shouldStop: boolean;
  } {
    const proposition = tree.propositions.get(currentNumber);
    if (!proposition) {
      return { suggestions: [], canDecompose: false, shouldStop: true };
    }

    const suggestions: string[] = [];
    const canDecompose = !proposition.metadata.isAtomic && !proposition.metadata.approachesSilence;
    const shouldStop = proposition.metadata.approachesSilence || proposition.level >= 6;

    if (canDecompose) {
      suggestions.push(
        'Consider what components or aspects this proposition contains',
        'Think about different cases or possibilities within this proposition',
        'Explore what this proposition logically implies',
        'Clarify any vague terms in this proposition'
      );
    }

    if (shouldStop) {
      suggestions.push(
        'This proposition may be approaching silence boundaries',
        'Consider moving to a different branch of analysis',
        'This level of decomposition may be sufficient'
      );
    }

    return { suggestions, canDecompose, shouldStop };
  }

  /**
   * Analyze the overall structure and completeness of the analysis.
   */
  analyzeStructure(tree: TractusTree): {
    totalPropositions: number;
    maxDepth: number;
    averageBranching: number;
    logicalCompleteness: number;
    structuralIssues: string[];
  } {
    const structuralIssues: string[] = [];
    let totalBranching = 0;
    let branchingPoints = 0;

    for (const [number, proposition] of Array.from(tree.propositions.entries())) {
      if (proposition.children.length > 0) {
        totalBranching += proposition.children.length;
        branchingPoints++;

        // Check for logical completeness
        if (proposition.children.length === 1) {
          structuralIssues.push(
            `Proposition ${number} has only one child - consider more complete analysis`
          );
        }
      }
    }

    const averageBranching = branchingPoints > 0 ? totalBranching / branchingPoints : 0;
    const logicalCompleteness = Math.min(1.0, averageBranching / 2.5); // Rough heuristic

    return {
      totalPropositions: tree.metadata.totalPropositions,
      maxDepth: tree.metadata.maxDepth,
      averageBranching,
      logicalCompleteness,
      structuralIssues,
    };
  }

  private calculateDefaultConfidence(number: string): number {
    const depth = this.getLevel(number);
    return Math.max(0.1, 1.0 - (depth - 1) * 0.15);
  }

  private getLevel(number: string): number {
    return this.numberingSystem.getLevel(number);
  }
}
