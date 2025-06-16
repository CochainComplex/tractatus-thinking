import {
  TractusTree,
  Proposition,
  ThinkOptions,
  DecompositionType,
  WittgensteinError,
  ErrorCode,
  RevisionRecord,
  UndoAction,
  CoherenceValidation,
  ParsedStructure,
} from '../types/index.js';
import { SilenceDetector } from '../utils/silence-detector.js';
import { NumberingSystem } from '../utils/numbering-system.js';
import { validatePropositionParams } from '../utils/validation.js';
import { detectBundling } from '../utils/bundling-detector.js';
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

    return Boolean(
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

    return Boolean(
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
      // Initialize new fields for enhanced operations
      revisionHistory: new Map(),
      undoStack: [],
      parseHistory: [],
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

    // Add to undo stack
    tree.undoStack.push({
      type: 'add',
      timestamp: new Date(),
      affectedPropositions: [number],
      reversalData: { propositionNumber: number, parentNumber: validated.parentNumber },
      description: `Added proposition ${number}: "${validated.content.substring(0, 50)}${validated.content.length > 50 ? '...' : ''}"`,
    });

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
      return this.createRevisionFailureResult(`Proposition ${propositionNumber} not found`);
    }

    // 2. Check for bundling in new content
    const bundlingAlerts = detectBundling(newContent);
    if (bundlingAlerts.length > 0) {
      return this.createRevisionFailureResult(
        `New content contains bundling: ${bundlingAlerts[0]?.suggestion ?? 'content is bundled'}`
      );
    }

    // 3. Validate coherence with children if requested
    const coherenceValidation = this.performCoherenceValidation(
      newContent,
      proposition,
      options.validateCoherence,
      tree
    );

    // 4-7. Execute the revision
    const revisionNumber = this.executeRevision(
      tree,
      proposition,
      propositionNumber,
      newContent,
      options.reason
    );

    return {
      success: true,
      warnings: coherenceValidation.conflicts.map(c => c.conflictReason),
      conflicts: coherenceValidation,
      revisionNumber,
    };
  }

  private createRevisionFailureResult(warningMessage: string): {
    success: boolean;
    warnings: string[];
    conflicts: CoherenceValidation;
    revisionNumber: number;
  } {
    return {
      success: false,
      warnings: [warningMessage],
      conflicts: { isCoherent: false, conflicts: [] },
      revisionNumber: 0,
    };
  }

  private performCoherenceValidation(
    newContent: string,
    proposition: Proposition,
    shouldValidate: boolean,
    tree: TractusTree
  ): CoherenceValidation {
    if (shouldValidate && proposition.children.length > 0) {
      return this.validateRevisionCoherence(newContent, proposition.children, tree);
    }
    return { isCoherent: true, conflicts: [] };
  }

  private executeRevision(
    tree: TractusTree,
    proposition: Proposition,
    propositionNumber: string,
    newContent: string,
    reason?: string
  ): number {
    // Record revision in history
    const currentRevisions = tree.revisionHistory.get(propositionNumber) || [];
    const newRevisionNumber = currentRevisions.length + 1;

    const revisionRecord: RevisionRecord = {
      timestamp: new Date(),
      oldContent: proposition.content,
      newContent: newContent,
      reason: reason ?? 'Content revision',
      revisionNumber: newRevisionNumber,
    };

    // Perform the revision
    proposition.content = newContent;
    proposition.metadata.modified = new Date();

    // Update revision history
    tree.revisionHistory.set(propositionNumber, [...currentRevisions, revisionRecord]);

    // Add to undo stack
    tree.undoStack.push({
      type: 'revise',
      timestamp: new Date(),
      affectedPropositions: [propositionNumber],
      reversalData: { oldContent: revisionRecord.oldContent, propositionNumber },
      description: `Revised ${propositionNumber}: "${proposition.content.substring(0, 50)}..."`,
    });

    return newRevisionNumber;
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
          severity: 'error',
        });
      }

      // Check for logical inconsistency
      if (this.detectLogicalInconsistency(newContent, child.content)) {
        conflicts.push({
          childNumber: childNumber,
          childContent: child.content,
          conflictReason: `Child proposition no longer follows logically from revised parent`,
          severity: 'warning',
        });
      }
    }

    return {
      isCoherent: conflicts.filter(c => c.severity === 'error').length === 0,
      conflicts,
    };
  }

  private detectDirectContradiction(parentContent: string, childContent: string): boolean {
    // Implement logical contradiction patterns based on Wittgenstein's logical principles
    const parent = parentContent.toLowerCase().trim();
    const child = childContent.toLowerCase().trim();

    // 1. Direct negation patterns: "X is Y" vs "X is not Y"
    if (this.hasDirectNegation(parent, child)) {
      return true;
    }

    // 2. Universal vs particular contradictions: "All X are Y" vs "Some X are not Y"
    if (this.isUniversalParticularContradiction(parent, child)) {
      return true;
    }

    // 3. Modal contradictions: "X must Y" vs "X cannot Y"
    if (this.hasModalContradiction(parent, child)) {
      return true;
    }

    // 4. Temporal contradictions: "X always Y" vs "X never Y"
    if (this.hasTemporalContradiction(parent, child)) {
      return true;
    }

    // 5. Existential contradictions: "X exists" vs "X does not exist"
    if (this.hasExistentialContradiction(parent, child)) {
      return true;
    }

    // 6. Property contradictions: "X has property P" vs "X lacks property P"
    if (this.hasPropertyContradiction(parent, child)) {
      return true;
    }

    return false;
  }

  private hasDirectNegation(content1: string, content2: string): boolean {
    // Check for "X is Y" vs "X is not Y" patterns
    const patterns = [
      { positive: /(.+?)\s+is\s+(.+)/, negative: /(.+?)\s+is\s+not\s+(.+)/ },
      { positive: /(.+?)\s+are\s+(.+)/, negative: /(.+?)\s+are\s+not\s+(.+)/ },
      { positive: /(.+?)\s+has\s+(.+)/, negative: /(.+?)\s+does\s+not\s+have\s+(.+)/ },
      { positive: /(.+?)\s+can\s+(.+)/, negative: /(.+?)\s+cannot\s+(.+)/ },
    ];

    for (const pattern of patterns) {
      const match1Pos = content1.match(pattern.positive);
      const match2Neg = content2.match(pattern.negative);
      const match1Neg = content1.match(pattern.negative);
      const match2Pos = content2.match(pattern.positive);

      if (
        (match1Pos && match2Neg && this.isSameLogicalSubject(match1Pos, match2Neg)) ||
        (match1Neg && match2Pos && this.isSameLogicalSubject(match1Neg, match2Pos))
      ) {
        return true;
      }
    }

    return false;
  }

  private hasModalContradiction(content1: string, content2: string): boolean {
    // Check for modal operator contradictions
    const modalPatterns: Array<{ necessity: RegExp; impossibility: RegExp }> = [
      { necessity: /(.+?)\s+must\s+(.+)/, impossibility: /(.+?)\s+cannot\s+(.+)/ },
      { necessity: /(.+?)\s+necessarily\s+(.+)/, impossibility: /(.+?)\s+impossibly\s+(.+)/ },
    ];

    for (const pattern of modalPatterns) {
      const match1Nec = content1.match(pattern.necessity);
      const match2Imp = content2.match(pattern.impossibility);
      const match1Imp = content1.match(pattern.impossibility);
      const match2Nec = content2.match(pattern.necessity);

      if (
        (match1Nec && match2Imp && this.isSameLogicalSubject(match1Nec, match2Imp)) ||
        (match1Imp && match2Nec && this.isSameLogicalSubject(match1Imp, match2Nec))
      ) {
        return true;
      }
    }

    // Also check possibility vs impossibility
    const possibilityPattern = /(.+?)\s+can\s+(.+)/;
    const impossibilityPattern = /(.+?)\s+cannot\s+(.+)/;

    const match1Poss = content1.match(possibilityPattern);
    const match2Imp = content2.match(impossibilityPattern);
    const match1Imp = content1.match(impossibilityPattern);
    const match2Poss = content2.match(possibilityPattern);

    if (
      (match1Poss && match2Imp && this.isSameLogicalSubject(match1Poss, match2Imp)) ||
      (match1Imp && match2Poss && this.isSameLogicalSubject(match1Imp, match2Poss))
    ) {
      return true;
    }

    return false;
  }

  private hasTemporalContradiction(content1: string, content2: string): boolean {
    // Check for temporal contradictions - refactored to reduce complexity
    return (
      this.checkAlwaysNeverContradiction(content1, content2) ||
      this.checkConstantlyNeverContradiction(content1, content2) ||
      this.checkSometimesNeverContradiction(content1, content2)
    );
  }

  private checkAlwaysNeverContradiction(content1: string, content2: string): boolean {
    const alwaysPattern = /(.+?)\s+always\s+(.+)/;
    const neverPattern = /(.+?)\s+never\s+(.+)/;

    const match1Always = content1.match(alwaysPattern);
    const match2Never = content2.match(neverPattern);
    const match1Never = content1.match(neverPattern);
    const match2Always = content2.match(alwaysPattern);

    return (
      ((match1Always && match2Never && this.isSameLogicalSubject(match1Always, match2Never)) ||
        (match1Never && match2Always && this.isSameLogicalSubject(match1Never, match2Always))) ??
      false
    );
  }

  private checkConstantlyNeverContradiction(content1: string, content2: string): boolean {
    const constantlyPattern = /(.+?)\s+constantly\s+(.+)/;
    const neverPattern = /(.+?)\s+never\s+(.+)/;

    const match1Constantly = content1.match(constantlyPattern);
    const match2Never = content2.match(neverPattern);
    const match1Never = content1.match(neverPattern);
    const match2Constantly = content2.match(constantlyPattern);

    return (
      ((match1Constantly &&
        match2Never &&
        this.isSameLogicalSubject(match1Constantly, match2Never)) ||
        (match1Never &&
          match2Constantly &&
          this.isSameLogicalSubject(match1Never, match2Constantly))) ??
      false
    );
  }

  private checkSometimesNeverContradiction(content1: string, content2: string): boolean {
    const sometimesPattern = /(.+?)\s+sometimes\s+(.+)/;
    const neverPattern = /(.+?)\s+never\s+(.+)/;

    const match1Sometimes = content1.match(sometimesPattern);
    const match2Never = content2.match(neverPattern);
    const match1Never = content1.match(neverPattern);
    const match2Sometimes = content2.match(sometimesPattern);

    return (
      ((match1Sometimes &&
        match2Never &&
        this.isSameLogicalSubject(match1Sometimes, match2Never)) ||
        (match1Never &&
          match2Sometimes &&
          this.isSameLogicalSubject(match1Never, match2Sometimes))) ??
      false
    );
  }

  private hasExistentialContradiction(content1: string, content2: string): boolean {
    // Check for existence contradictions
    const existentialPatterns = [
      { exists: /(.+?)\s+exists?/, notExists: /(.+?)\s+does\s+not\s+exist/ },
      { exists: /there\s+is\s+(.+)/, notExists: /there\s+is\s+no\s+(.+)/ },
      { exists: /(.+?)\s+is\s+real/, notExists: /(.+?)\s+is\s+not\s+real/ },
    ];

    for (const pattern of existentialPatterns) {
      const match1Exists = content1.match(pattern.exists);
      const match2NotExists = content2.match(pattern.notExists);
      const match1NotExists = content1.match(pattern.notExists);
      const match2Exists = content2.match(pattern.exists);

      if (
        (match1Exists &&
          match2NotExists &&
          this.isSameLogicalSubject(match1Exists, match2NotExists)) ||
        (match1NotExists &&
          match2Exists &&
          this.isSameLogicalSubject(match1NotExists, match2Exists))
      ) {
        return true;
      }
    }

    return false;
  }

  private hasPropertyContradiction(content1: string, content2: string): boolean {
    // Check for property-based contradictions - refactored to reduce complexity
    return (
      this.checkHasLacksContradiction(content1, content2) ||
      this.checkContainsExcludesContradiction(content1, content2) ||
      this.checkIncludesOmitsContradiction(content1, content2)
    );
  }

  private checkHasLacksContradiction(content1: string, content2: string): boolean {
    const hasPattern = /(.+?)\s+has\s+(.+)/;
    const lacksPattern = /(.+?)\s+lacks\s+(.+)/;

    const match1Has = content1.match(hasPattern);
    const match2Lacks = content2.match(lacksPattern);
    const match1Lacks = content1.match(lacksPattern);
    const match2Has = content2.match(hasPattern);

    return (
      ((match1Has && match2Lacks && this.isSameLogicalSubject(match1Has, match2Lacks)) ||
        (match1Lacks && match2Has && this.isSameLogicalSubject(match1Lacks, match2Has))) ??
      false
    );
  }

  private checkContainsExcludesContradiction(content1: string, content2: string): boolean {
    const containsPattern = /(.+?)\s+contains\s+(.+)/;
    const excludesPattern = /(.+?)\s+excludes\s+(.+)/;

    const match1Contains = content1.match(containsPattern);
    const match2Excludes = content2.match(excludesPattern);
    const match1Excludes = content1.match(excludesPattern);
    const match2Contains = content2.match(containsPattern);

    return (
      ((match1Contains &&
        match2Excludes &&
        this.isSameLogicalSubject(match1Contains, match2Excludes)) ||
        (match1Excludes &&
          match2Contains &&
          this.isSameLogicalSubject(match1Excludes, match2Contains))) ??
      false
    );
  }

  private checkIncludesOmitsContradiction(content1: string, content2: string): boolean {
    const includesPattern = /(.+?)\s+includes\s+(.+)/;
    const omitsPattern = /(.+?)\s+omits\s+(.+)/;

    const match1Includes = content1.match(includesPattern);
    const match2Omits = content2.match(omitsPattern);
    const match1Omits = content1.match(omitsPattern);
    const match2Includes = content2.match(includesPattern);

    return (
      ((match1Includes && match2Omits && this.isSameLogicalSubject(match1Includes, match2Omits)) ||
        (match1Omits &&
          match2Includes &&
          this.isSameLogicalSubject(match1Omits, match2Includes))) ??
      false
    );
  }

  private isSameLogicalSubject(match1: RegExpMatchArray, match2: RegExpMatchArray): boolean {
    if (match1[1] == null || match2[1] == null || match1[1] === '' || match2[1] === '')
      return false;

    const subject1 = match1[1].trim().toLowerCase();
    const subject2 = match2[1].trim().toLowerCase();

    // Exact match
    if (subject1 === subject2) return true;

    // Handle variations (plural/singular, articles)
    const normalized1 = this.normalizeLogicalSubject(subject1);
    const normalized2 = this.normalizeLogicalSubject(subject2);

    return normalized1 === normalized2;
  }

  private normalizeLogicalSubject(subject: string): string {
    return subject
      .replace(/^(the|a|an)\s+/, '') // Remove articles
      .replace(/s$/, '') // Remove plural 's'
      .replace(/ies$/, 'y') // Handle -ies endings
      .replace(/es$/, '') // Remove -es endings
      .trim();
  }

  private detectLogicalInconsistency(parentContent: string, childContent: string): boolean {
    // Logical consistency validation based on Wittgenstein's principles
    // A child is inconsistent if it doesn't logically follow from or elaborate on the parent

    const parent = parentContent.toLowerCase().trim();
    const child = childContent.toLowerCase().trim();

    // 1. Check if child contradicts parent (using our existing contradiction logic)
    if (this.detectDirectContradiction(parentContent, childContent)) {
      return true;
    }

    // 2. Check for scope violations - child should be narrower than parent
    if (this.hasScopeViolation(parent, child)) {
      return true;
    }

    // 3. Check for definitional inconsistencies
    if (this.hasDefinitionalInconsistency(parent, child)) {
      return true;
    }

    // 4. Check for irrelevant content - child should relate to parent
    if (this.hasIrrelevantContent(parent, child)) {
      return true;
    }

    // 5. Check for modal inconsistencies (weaker/stronger claims than justified)
    if (this.hasModalInconsistency(parent, child)) {
      return true;
    }

    return false;
  }

  private hasScopeViolation(parent: string, child: string): boolean {
    // Child should be more specific than parent, not broader

    // Universal parent with universal child of different scope
    const parentUniversal = /(?:all|every|any)\s+(.+?)\s+(are|is|have|has)/;
    const childUniversal = /(?:all|every|any)\s+(.+?)\s+(are|is|have|has)/;

    const parentMatch = parent.match(parentUniversal);
    const childMatch = child.match(childUniversal);

    if (parentMatch && childMatch && parentMatch[1] != null && childMatch[1] != null) {
      const parentSubject = this.normalizeLogicalSubject(parentMatch[1]);
      const childSubject = this.normalizeLogicalSubject(childMatch[1]);

      // If child subject is broader than parent subject, it's a scope violation
      if (this.isBroaderSubject(childSubject, parentSubject)) {
        return true;
      }
    }

    // Check for temporal scope violations
    const parentSpecific = /(?:sometimes|often|usually)\s+(.+)/;
    const childGeneral = /(?:always|never)\s+(.+)/;

    const parentSpecificMatch = parent.match(parentSpecific);
    const childGeneralMatch = child.match(childGeneral);

    if (
      parentSpecificMatch &&
      childGeneralMatch &&
      parentSpecificMatch[1] != null &&
      childGeneralMatch[1] != null
    ) {
      const parentAction = parentSpecificMatch[1];
      const childAction = childGeneralMatch[1];

      if (this.isSimilarAction(parentAction, childAction)) {
        return true; // Child makes a stronger claim than parent justifies
      }
    }

    return false;
  }

  private hasDefinitionalInconsistency(parent: string, child: string): boolean {
    // Check if child redefines terms used in parent in incompatible ways

    const parentDefinition = /(.+?)\s+(?:is|means|refers to|denotes)\s+(.+)/;
    const childDefinition = /(.+?)\s+(?:is|means|refers to|denotes)\s+(.+)/;

    const parentMatch = parent.match(parentDefinition);
    const childMatch = child.match(childDefinition);

    if (
      parentMatch &&
      childMatch &&
      parentMatch[1] != null &&
      childMatch[1] != null &&
      parentMatch[2] != null &&
      childMatch[2] != null
    ) {
      const parentTerm = this.normalizeLogicalSubject(parentMatch[1]);
      const childTerm = this.normalizeLogicalSubject(childMatch[1]);

      // If child redefines the same term with incompatible definition
      if (parentTerm === childTerm) {
        const parentDef = parentMatch[2].trim();
        const childDef = childMatch[2].trim();

        // Simple check for incompatible definitions
        if (this.areIncompatibleDefinitions(parentDef, childDef)) {
          return true;
        }
      }
    }

    return false;
  }

  private hasIrrelevantContent(parent: string, child: string): boolean {
    // Check if child is completely unrelated to parent topic

    // Extract key terms from parent
    const parentTerms = this.extractKeyTerms(parent);
    const childTerms = this.extractKeyTerms(child);

    // Check for any semantic overlap
    const hasOverlap = parentTerms.some(pTerm =>
      childTerms.some(cTerm => this.areSemanticallySimilar(pTerm, cTerm))
    );

    // If no overlap and child isn't a meta-comment about the parent, it's irrelevant
    if (!hasOverlap && !this.isMetaComment(child)) {
      return true;
    }

    return false;
  }

  private hasModalInconsistency(parent: string, child: string): boolean {
    // Check if child makes claims not justified by parent's modal strength

    const parentModal = this.extractModalStrength(parent);
    const childModal = this.extractModalStrength(child);

    // Child cannot be more certain than parent unless adding new evidence
    if (childModal.strength > parentModal.strength && !this.addsNewEvidence(child)) {
      return true;
    }

    return false;
  }

  private isBroaderSubject(subject1: string, subject2: string): boolean {
    // Simple heuristic: shorter, more general terms are often broader
    const hierarchies = [
      ['thing', 'object', 'entity'],
      ['animal', 'mammal', 'dog'],
      ['vehicle', 'car', 'sedan'],
      ['system', 'software', 'application'],
      ['concept', 'idea', 'thought'],
    ];

    for (const hierarchy of hierarchies) {
      const index1 = hierarchy.indexOf(subject1);
      const index2 = hierarchy.indexOf(subject2);

      if (index1 >= 0 && index2 >= 0) {
        return index1 < index2; // Earlier in hierarchy = broader
      }
    }

    // Fallback: shorter terms are often more general
    return subject1.length < subject2.length * 0.7;
  }

  private isSimilarAction(action1: string, action2: string): boolean {
    // Simple similarity check for actions
    const normalized1 = action1.replace(/s$/, '').replace(/ing$/, '').trim();
    const normalized2 = action2.replace(/s$/, '').replace(/ing$/, '').trim();

    return normalized1 === normalized2 || this.areSemanticallySimilar(normalized1, normalized2);
  }

  private areIncompatibleDefinitions(def1: string, def2: string): boolean {
    // Check if two definitions are fundamentally incompatible
    const negationWords = ['not', 'never', 'without', 'lacks', 'excludes'];

    const def1HasNegation = negationWords.some(neg => def1.includes(neg));
    const def2HasNegation = negationWords.some(neg => def2.includes(neg));

    // If one has negation and other doesn't for similar content, they're incompatible
    if (def1HasNegation !== def2HasNegation) {
      const cleanDef1 = def1.replace(/\b(?:not|never|without|lacks|excludes)\b/g, '').trim();
      const cleanDef2 = def2.replace(/\b(?:not|never|without|lacks|excludes)\b/g, '').trim();

      if (this.areSemanticallySimilar(cleanDef1, cleanDef2)) {
        return true;
      }
    }

    return false;
  }

  private extractKeyTerms(text: string): string[] {
    // Extract meaningful terms, excluding common words
    const commonWords = new Set([
      'the',
      'a',
      'an',
      'is',
      'are',
      'was',
      'were',
      'has',
      'have',
      'had',
      'do',
      'does',
      'did',
      'will',
      'would',
      'could',
      'should',
      'may',
      'might',
      'and',
      'or',
      'but',
      'if',
      'then',
      'when',
      'where',
      'why',
      'how',
      'this',
      'that',
      'these',
      'those',
      'it',
      'they',
      'them',
      'their',
    ]);

    return text
      .split(/\s+/)
      .map(word => word.replace(/[^\w]/g, '').toLowerCase())
      .filter(word => word.length > 2 && !commonWords.has(word));
  }

  private areSemanticallySimilar(term1: string, term2: string): boolean {
    // Simple semantic similarity check
    if (term1 === term2) return true;

    // Check for common synonyms and related terms
    const semanticGroups = [
      ['think', 'thought', 'thinking', 'consider', 'contemplate'],
      ['know', 'knowledge', 'understand', 'comprehend', 'grasp'],
      ['see', 'observe', 'perceive', 'notice', 'view'],
      ['create', 'make', 'build', 'construct', 'develop'],
      ['system', 'structure', 'framework', 'architecture'],
      ['process', 'procedure', 'method', 'approach', 'technique'],
    ];

    return semanticGroups.some(group => group.includes(term1) && group.includes(term2));
  }

  private isMetaComment(text: string): boolean {
    // Check if text is a meta-comment about the analysis itself
    const metaIndicators = [
      'this shows',
      'this means',
      'this implies',
      'therefore',
      'in other words',
      'specifically',
      'for example',
      'namely',
      'that is',
      'i.e.',
      'e.g.',
      'because',
    ];

    return metaIndicators.some(indicator => text.includes(indicator));
  }

  private extractModalStrength(text: string): { strength: number; type: string } {
    // Extract modal strength from text (0 = weak, 1 = strong)
    const strongModals = ['must', 'necessarily', 'always', 'definitely', 'certainly'];
    const weakModals = ['might', 'possibly', 'sometimes', 'perhaps', 'maybe'];
    const mediumModals = ['usually', 'often', 'typically', 'generally'];

    if (strongModals.some(modal => text.includes(modal))) {
      return { strength: 1, type: 'strong' };
    }
    if (mediumModals.some(modal => text.includes(modal))) {
      return { strength: 0.5, type: 'medium' };
    }
    if (weakModals.some(modal => text.includes(modal))) {
      return { strength: 0.2, type: 'weak' };
    }

    return { strength: 0.7, type: 'neutral' }; // Default strength
  }

  private addsNewEvidence(text: string): boolean {
    // Check if text adds new evidence or reasoning
    const evidenceIndicators = [
      'evidence',
      'proof',
      'data',
      'research',
      'study',
      'experiment',
      'observation',
      'fact',
      'analysis',
      'because',
      'since',
      'given that',
    ];

    return evidenceIndicators.some(indicator => text.includes(indicator));
  }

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
    // Validate undo stack has actions
    const validationResult = this.validateUndoStack(tree);
    if (!validationResult.isValid) {
      return validationResult.result!;
    }

    const lastAction = validationResult.lastAction!;

    // Check for orphaning implications
    const orphaningCheck = this.checkOrphaningImplications(tree, lastAction, options);
    if (!orphaningCheck.canProceed) {
      return orphaningCheck.result!;
    }

    // Execute the undo operation
    this.executeUndoOperation(tree, lastAction);

    // Clean up and return success
    tree.undoStack.pop();
    return {
      success: true,
      undoneAction: lastAction,
      orphanedPropositions: orphaningCheck.orphanedPropositions,
      message: `Undone: ${lastAction.description}`,
    };
  }

  private validateUndoStack(tree: TractusTree): {
    isValid: boolean;
    lastAction?: UndoAction;
    result?: { success: false; orphanedPropositions: string[]; message: string };
  } {
    if (tree.undoStack.length === 0) {
      return {
        isValid: false,
        result: {
          success: false,
          orphanedPropositions: [],
          message: 'No actions to undo',
        },
      };
    }

    const lastAction = tree.undoStack[tree.undoStack.length - 1];
    if (!lastAction) {
      return {
        isValid: false,
        result: {
          success: false,
          orphanedPropositions: [],
          message: 'No actions to undo.',
        },
      };
    }

    return { isValid: true, lastAction };
  }

  private checkOrphaningImplications(
    tree: TractusTree,
    lastAction: UndoAction,
    options: { allowOrphaning: boolean }
  ): {
    canProceed: boolean;
    orphanedPropositions: string[];
    result?: { success: false; orphanedPropositions: string[]; message: string };
  } {
    let orphanedPropositions: string[] = [];

    if (lastAction.type === 'add') {
      orphanedPropositions = this.findOrphanedPropositions(tree, lastAction.affectedPropositions);
      if (orphanedPropositions.length > 0 && !options.allowOrphaning) {
        return {
          canProceed: false,
          orphanedPropositions,
          result: {
            success: false,
            orphanedPropositions,
            message: `Undoing would orphan ${orphanedPropositions.length} propositions. Set confirm_orphaning=true to proceed.`,
          },
        };
      }
    }

    return { canProceed: true, orphanedPropositions };
  }

  private executeUndoOperation(tree: TractusTree, lastAction: UndoAction): void {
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
    const { oldContent, propositionNumber } = action.reversalData as {
      oldContent: string;
      propositionNumber: string;
    };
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
    // Restore original positions and numbering for move operations
    const { originalState, renumbering } = action.reversalData as {
      originalState: {
        number: string;
        parent: string | null;
        position: number;
      };
      renumbering: Map<string, string>;
    };

    if (originalState == null) {
      console.error('No original state found for move undo operation');
      return;
    }

    // 1. Get the current proposition using the new number from renumbering
    const originalPropositionNumber = action.affectedPropositions[0];
    if (originalPropositionNumber == null) {
      console.error('No affected propositions found for move undo operation');
      return;
    }
    const currentPropositionNumber = renumbering.get(originalPropositionNumber);

    if (currentPropositionNumber == null || currentPropositionNumber === '') {
      console.error(`Could not find current number for proposition ${originalPropositionNumber}`);
      return;
    }

    const proposition = tree.propositions.get(currentPropositionNumber);
    if (!proposition) {
      console.error(`Proposition ${currentPropositionNumber} not found`);
      return;
    }

    // 2. Remove proposition from current position
    this.removeFromCurrentPosition(tree, proposition);

    // 3. Reverse the entire branch renumbering
    const reverseRenumbering = this.createReverseRenumbering(renumbering);

    // 4. Apply reverse renumbering to restore original numbers
    this.applyBranchRenumbering(tree, reverseRenumbering);

    // 5. Restore proposition to original position
    this.restoreToOriginalPosition(tree, originalState, originalPropositionNumber);

    // 6. Update tree metadata
    this.updateTreeMetadata(tree);
  }

  private createReverseRenumbering(renumbering: Map<string, string>): Map<string, string> {
    // Create reverse mapping: new number -> old number
    const reverse = new Map<string, string>();
    for (const [oldNum, newNum] of renumbering) {
      reverse.set(newNum, oldNum);
    }
    return reverse;
  }

  private restoreToOriginalPosition(
    tree: TractusTree,
    originalState: { number: string; parent: string | null; position: number },
    propositionNumber: string
  ): void {
    const proposition = tree.propositions.get(propositionNumber);
    if (!proposition) return;

    // Restore proposition properties
    proposition.number = originalState.number;
    proposition.parent = originalState.parent;
    proposition.level = originalState.number.split('.').length;

    // Restore to original position in parent or root
    if (originalState.parent !== null && originalState.parent !== undefined) {
      const parent = tree.propositions.get(originalState.parent);
      if (parent) {
        // Insert at original position in parent's children array
        if (originalState.position >= 0 && originalState.position <= parent.children.length) {
          parent.children.splice(originalState.position, 0, originalState.number);
        } else {
          // Fallback: add at end if position is invalid
          parent.children.push(originalState.number);
        }
      }
    } else {
      // Restore to root position
      if (originalState.position >= 0 && originalState.position <= tree.rootNumbers.length) {
        tree.rootNumbers.splice(originalState.position, 0, originalState.number);
      } else {
        // Fallback: add at end if position is invalid
        tree.rootNumbers.push(originalState.number);
      }
    }
  }

  private removePropositionAndChildren(tree: TractusTree, propositionNumber: string): void {
    const prop = tree.propositions.get(propositionNumber);
    if (!prop) return;

    // Remove all children recursively
    for (const childNum of prop.children) {
      this.removePropositionAndChildren(tree, childNum);
    }

    // Remove from parent's children list
    if (prop.parent !== null && prop.parent !== undefined) {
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
      return { success: false, renumberedPropositions, warnings: validation.violations };
    }

    const proposition = tree.propositions.get(propositionNumber)!;

    // 2-7. Execute the move operation
    const moveResult = this.executeMoveOperation(
      tree,
      proposition,
      propositionNumber,
      newParent,
      insertPosition
    );

    // 8. Validate logical independence at new location
    const independenceCheck = this.validateIndependenceAtNewLocation(tree, moveResult.newNumber);
    if (independenceCheck.violations.length > 0) {
      warnings.push(...independenceCheck.violations);
    }

    return {
      success: true,
      newNumber: moveResult.newNumber,
      renumberedPropositions: moveResult.branchRenumbering,
      warnings,
    };
  }

  private executeMoveOperation(
    tree: TractusTree,
    proposition: Proposition,
    propositionNumber: string,
    newParent: string | null,
    insertPosition?: number
  ): { newNumber: string; branchRenumbering: Map<string, string> } {
    // Calculate new numbering scheme
    const newNumber = this.calculateNewNumber(tree, newParent, insertPosition);

    // Store original state for undo
    const originalState = this.capturePropositionState(tree, propositionNumber);

    // Remove from current position
    this.removeFromCurrentPosition(tree, proposition);

    // Calculate and apply renumbering for the entire moved branch
    const branchRenumbering = this.calculateBranchRenumbering(tree, propositionNumber, newNumber);
    this.applyBranchRenumbering(tree, branchRenumbering);

    // Insert at new position
    this.insertAtNewPosition(tree, proposition, newParent, newNumber);

    // Add to undo stack
    tree.undoStack.push({
      type: 'move',
      timestamp: new Date(),
      affectedPropositions: [propositionNumber],
      reversalData: { originalState, renumbering: branchRenumbering },
      description: `Moved ${propositionNumber} to ${newNumber}`,
    });

    return { newNumber, branchRenumbering };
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
    if (target !== null && target !== undefined && !tree.propositions.has(target)) {
      violations.push(`Target proposition ${target} not found`);
    }

    // Check for circular dependency (source cannot be moved under its own descendant)
    if (target !== null && target !== undefined && this.isDescendant(tree, source, target)) {
      violations.push(`Cannot move ${source} under its descendant ${target}`);
    }

    // Check depth limits
    const targetDepth =
      target !== null && target !== undefined ? tree.propositions.get(target)!.level : 0;
    const sourceSubtreeDepth = this.calculateSubtreeDepth(tree, source);
    if (targetDepth + sourceSubtreeDepth > tree.options.maxDepth) {
      violations.push(`Move would exceed maximum depth of ${tree.options.maxDepth}`);
    }

    return { isValid: violations.length === 0, violations };
  }

  private calculateNewNumber(
    tree: TractusTree,
    parentNumber: string | null,
    position?: number
  ): string {
    if (parentNumber === null || parentNumber === undefined) {
      // Moving to root level
      const rootNumbers = tree.rootNumbers.map(n => parseInt(n)).sort((a, b) => a - b);
      const nextRoot =
        position !== undefined ? position + 1 : (rootNumbers[rootNumbers.length - 1] ?? 0) + 1;
      return String(nextRoot);
    }

    // Moving under a parent
    const parent = tree.propositions.get(parentNumber)!;
    const siblingNumbers = parent.children
      .map(n => {
        const parts = n.split('.');
        return parseInt(parts[parts.length - 1] ?? '1');
      })
      .sort((a, b) => a - b);

    const nextSibling =
      position !== undefined ? position + 1 : (siblingNumbers[siblingNumbers.length - 1] ?? 0) + 1;

    return parent.level === 1 ? `${parentNumber}.${nextSibling}` : `${parentNumber}${nextSibling}`;
  }

  private capturePropositionState(tree: TractusTree, propositionNumber: string): unknown {
    const prop = tree.propositions.get(propositionNumber);
    if (!prop) return null;

    return {
      number: prop.number,
      parent: prop.parent,
      position:
        prop.parent !== null && prop.parent !== undefined
          ? tree.propositions.get(prop.parent)?.children.indexOf(propositionNumber)
          : tree.rootNumbers.indexOf(propositionNumber),
    };
  }

  private removeFromCurrentPosition(tree: TractusTree, proposition: Proposition): void {
    if (proposition.parent !== null && proposition.parent !== undefined) {
      const parent = tree.propositions.get(proposition.parent);
      if (parent) {
        parent.children = parent.children.filter(num => num !== proposition.number);
      }
    } else {
      tree.rootNumbers = tree.rootNumbers.filter(num => num !== proposition.number);
    }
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
        if (prop.parent !== null && prop.parent !== undefined && renumbering.has(prop.parent)) {
          prop.parent = renumbering.get(prop.parent)!;
        }

        // Update children references
        prop.children = prop.children.map(childNum => renumbering.get(childNum) ?? childNum);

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

  private insertAtNewPosition(
    tree: TractusTree,
    proposition: Proposition,
    newParent: string | null,
    newNumber: string
  ): void {
    proposition.parent = newParent;
    proposition.number = newNumber;
    proposition.level = newNumber.split('.').length;

    if (newParent !== null && newParent !== undefined) {
      const parent = tree.propositions.get(newParent);
      if (parent) {
        parent.children.push(newNumber);
      }
    } else {
      tree.rootNumbers.push(newNumber);
    }
  }

  private validateIndependenceAtNewLocation(
    tree: TractusTree,
    propositionNumber: string
  ): { violations: string[] } {
    const violations: string[] = [];
    const proposition = tree.propositions.get(propositionNumber);

    if (!proposition || proposition.parent === null || proposition.parent === undefined) {
      return { violations };
    }

    const parent = tree.propositions.get(proposition.parent);
    if (!parent) {
      return { violations };
    }

    // Check logical independence with new siblings
    const siblings = parent.children
      .filter(childNum => childNum !== propositionNumber)
      .map(childNumber => tree.propositions.get(childNumber))
      .filter(prop => prop !== undefined)
      .map(prop => prop.content);

    for (const siblingContent of siblings) {
      if (this.hasSubstantialContentOverlap(proposition.content, siblingContent)) {
        violations.push(
          `May violate logical independence with sibling proposition at new location`
        );
        break;
      }
    }

    return { violations };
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

    return (
      1 + Math.max(...prop.children.map(childNum => this.calculateSubtreeDepth(tree, childNum)))
    );
  }

  private generateChildNumber(parentNumber: string, childIndex: number): string {
    return parentNumber.includes('.')
      ? `${parentNumber}${childIndex}`
      : `${parentNumber}.${childIndex}`;
  }

  /**
   * Parse natural language into atomic propositions.
   * Returns structured breakdown with confidence scores.
   */
  parseNaturalLanguage(
    text: string,
    _context?: { existingTree?: TractusTree; parentNumber?: string },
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

  private detectParsingStrategy(
    text: string
  ): 'conjunction' | 'causal' | 'definition' | 'enumeration' {
    const lowerText = text.toLowerCase();

    if (this.hasCausalIndicators(lowerText)) {
      return 'causal';
    }

    if (this.hasDefinitionIndicators(lowerText, text)) {
      return 'definition';
    }

    if (this.hasEnumerationIndicators(lowerText, text)) {
      return 'enumeration';
    }

    return 'conjunction';
  }

  private hasCausalIndicators(lowerText: string): boolean {
    const causalWords = ['because', 'since', 'therefore', 'if', 'results from', 'leads to'];
    return causalWords.some(word => lowerText.includes(word));
  }

  private hasDefinitionIndicators(lowerText: string, text: string): boolean {
    const definitionWords = ['is defined as', 'means', 'is when', 'refers to'];
    return (
      definitionWords.some(word => lowerText.includes(word)) ||
      (text.includes(':') && lowerText.includes('is'))
    );
  }

  private hasEnumerationIndicators(lowerText: string, text: string): boolean {
    const enumerationWords = ['includes', 'consists of', 'types', 'categories'];
    return (
      enumerationWords.some(word => lowerText.includes(word)) ||
      /,.*,/.test(text) ||
      (lowerText.includes('and') && lowerText.includes('also'))
    );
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
            reasonsForSplit: [
              `Conjunction split: "${text.match(conjunctionPattern)?.[index - 1] ?? 'and'}"`,
            ],
          });
        }
      });
    } else {
      // No clear conjunctions - return as single proposition
      propositions.push({
        content: text.trim(),
        level: 1,
        confidence: 0.9,
        reasonsForSplit: ['No conjunctions detected - single atomic proposition'],
      });
    }

    return {
      originalText: text,
      propositions,
      parseMethod: 'conjunction_split',
      ambiguityWarnings: [],
      atomicityScore: 0,
    };
  }

  private parseCausalRelationships(text: string): ParsedStructure {
    const propositions: ParsedStructure['propositions'] = [];

    // Look for causal patterns
    const causalPatterns = [
      { pattern: /(.+?)\s+because\s+(.+)/i, relation: 'because' },
      { pattern: /if\s+(.+?)\s+then\s+(.+)/i, relation: 'if-then' },
      { pattern: /(.+?)\s+therefore\s+(.+)/i, relation: 'therefore' },
      { pattern: /(.+?)\s+results from\s+(.+)/i, relation: 'results from' },
    ];

    for (const { pattern, relation } of causalPatterns) {
      const match = text.match(pattern);
      if (match && match[1] != null && match[2] != null) {
        const [, effect, cause] = match;

        // Main proposition (effect)
        propositions.push({
          content: effect.trim(),
          level: 1,
          confidence: 0.9,
          reasonsForSplit: [`Main proposition from ${relation} relationship`],
        });

        // Causal proposition (child)
        propositions.push({
          content: `${effect.trim()} ${relation} ${cause.trim()}`,
          level: 2,
          parentRelation: 'causal_explanation',
          confidence: 0.8,
          reasonsForSplit: [`Causal relationship: ${relation}`],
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
        reasonsForSplit: ['No clear causal relationship detected'],
      });
    }

    return {
      originalText: text,
      propositions,
      parseMethod: 'causal_hierarchy',
      ambiguityWarnings: [],
      atomicityScore: 0,
    };
  }

  private parseDefinitions(text: string): ParsedStructure {
    const propositions: ParsedStructure['propositions'] = [];

    // Look for definition patterns
    const definitionPatterns = [
      { pattern: /(.+?)\s+is defined as\s+(.+)/i, relation: 'is defined as' },
      { pattern: /(.+?)\s+means\s+(.+)/i, relation: 'means' },
      { pattern: /(.+?)\s+is when\s+(.+)/i, relation: 'is when' },
      { pattern: /(.+?):\s*(.+)/i, relation: ':' },
    ];

    for (const { pattern, relation } of definitionPatterns) {
      const match = text.match(pattern);
      if (match && match[1] != null && match[2] != null) {
        const [, term, definition] = match;

        // Main term
        propositions.push({
          content: term.trim(),
          level: 1,
          confidence: 0.9,
          reasonsForSplit: [`Main term from definition using "${relation}"`],
        });

        // Definition
        propositions.push({
          content: `${term.trim()} ${relation} ${definition.trim()}`,
          level: 2,
          parentRelation: 'definitional',
          confidence: 0.85,
          reasonsForSplit: [`Definition using: ${relation}`],
        });

        break;
      }
    }

    if (propositions.length === 0) {
      propositions.push({
        content: text.trim(),
        level: 1,
        confidence: 0.7,
        reasonsForSplit: ['No clear definition pattern detected'],
      });
    }

    return {
      originalText: text,
      propositions,
      parseMethod: 'definition_expansion',
      ambiguityWarnings: [],
      atomicityScore: 0,
    };
  }

  private parseEnumerations(text: string): ParsedStructure {
    const propositions: ParsedStructure['propositions'] = [];

    // Look for enumeration patterns
    const enumerationPatterns = [
      /(.+?)\s+includes?\s+(.+)/i,
      /(.+?)\s+consists of\s+(.+)/i,
      /(.+?)\s+contains?\s+(.+)/i,
      /there are .+?types of (.+?):\s*(.+)/i,
    ];

    for (const pattern of enumerationPatterns) {
      const match = text.match(pattern);
      if (match && match[1] != null && match[2] != null) {
        const [, container, items] = match;

        // Main container proposition
        propositions.push({
          content: container.trim(),
          level: 1,
          confidence: 0.9,
          reasonsForSplit: ['Main concept from enumeration'],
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
              reasonsForSplit: [`Item ${index + 1} from enumeration`],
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
        reasonsForSplit: ['No clear enumeration pattern detected'],
      });
    }

    return {
      originalText: text,
      propositions,
      parseMethod: 'list_enumeration',
      ambiguityWarnings: [],
      atomicityScore: 0,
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
      warnings.push(
        `Low atomicity score (${(result.atomicityScore * 100).toFixed(0)}%) - propositions may still contain bundled concepts`
      );
    }

    // Check for very long propositions
    for (const prop of result.propositions) {
      if (prop.content.length > 100) {
        warnings.push(
          `Proposition "${prop.content.substring(0, 50)}..." is quite long - consider further decomposition`
        );
      }
    }

    // Check for low confidence
    const lowConfidenceProps = result.propositions.filter(p => p.confidence < 0.7);
    if (lowConfidenceProps.length > 0) {
      warnings.push(
        `${lowConfidenceProps.length} propositions have low confidence - parsing may be ambiguous`
      );
    }

    return warnings;
  }

  private calculateDefaultConfidence(number: string): number {
    const depth = this.getLevel(number);
    return Math.max(0.1, 1.0 - (depth - 1) * 0.15);
  }

  private getLevel(number: string): number {
    return this.numberingSystem.getLevel(number);
  }
}
