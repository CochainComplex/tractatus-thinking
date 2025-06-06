import { 
  TractusTree, 
  Proposition, 
  ThinkOptions,
  DecompositionType,
  WittgensteinError,
  ErrorCode
} from '../types/index.js';
import { SilenceDetector } from '../utils/silence-detector.js';
import { NumberingSystem } from '../utils/numbering-system.js';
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

  private generateProposition(
    content: string,
    number: string,
    parentNumber: string | null,
    level: number,
    tree: TractusTree,
    options: ThinkOptions
  ): Proposition {
    // Check silence boundaries first
    const silenceDetection = this.silenceDetector.detect(content, level);
    if (silenceDetection.triggered) {
      tree.metadata.silenceBoundariesHit.push(silenceDetection.reason);
      
      return {
        number,
        content: silenceDetection.suggestion ?? content,
        parent: parentNumber,
        children: [],
        level,
        metadata: {
          isAtomic: true,
          confidence: 0.3,
          decompositionType: DecompositionType.CLARIFICATION,
          isContradiction: false,
          isTautology: false,
          approachesSilence: true,
          showsNotSays: {
            limitOfLanguage: true,
            logicalForm: 'silence boundary',
            structuralRelation: 'shows what cannot be said'
          },
          created: new Date(),
          modified: new Date()
        }
      };
    }

    // Generate proposition with appropriate decomposition
    const confidence = this.calculateConfidence(content, level, options);
    
    return {
      number,
      content,
      parent: parentNumber,
      children: [],
      level,
      metadata: {
        isAtomic: false, // Will be determined during decomposition
        confidence,
        decompositionType: this.determineDecompositionType(content),
        isContradiction: this.detectContradiction(content),
        isTautology: this.detectTautology(content),
        approachesSilence: false,
        showsNotSays: this.analyzeShowVsSay(content),
        created: new Date(),
        modified: new Date()
      }
    };
  }

  private decomposeProposition(
    proposition: Proposition,
    tree: TractusTree,
    options: ThinkOptions
  ): void {
    const maxDepth = options.maxDepth ?? 5;
    const maxProps = 50; // Fixed limit since max_propositions not in current ThinkOptions
    
    // Check decomposition limits
    
    // Stop if limits reached
    if (proposition.level >= maxDepth || 
        tree.propositions.size >= maxProps ||
        proposition.metadata.approachesSilence) {
      proposition.metadata.isAtomic = true;
      return;
    }

    // Check if proposition is already atomic
    if (this.isAtomicProposition(proposition.content)) {
      proposition.metadata.isAtomic = true;
      return;
    }

    const decompositions = this.generateDecompositions(proposition.content, options);
    
    // If no decompositions possible, mark as atomic
    if (decompositions.length === 0) {
      proposition.metadata.isAtomic = true;
      return;
    }

    // Ensure logical independence
    const independentDecompositions = this.ensureLogicalIndependence(decompositions);
    
    independentDecompositions.forEach((decomp, index) => {
      const childNumber = this.numberingSystem.generateChildNumber(
        proposition.number, 
        index
      );
      
      const childProp = this.generateProposition(
        decomp,
        childNumber,
        proposition.number,
        proposition.level + 1,
        tree,
        options
      );
      
      tree.propositions.set(childNumber, childProp);
      proposition.children.push(childNumber);
      
      // Recursively decompose if not atomic
      if (!childProp.metadata.isAtomic && !childProp.metadata.approachesSilence) {
        this.decomposeProposition(childProp, tree, options);
      }
    });
  }

  private generateDecompositions(content: string, options: ThinkOptions): string[] {
    const style = options.style ?? 'analytical';
    
    switch (style) {
      case 'analytical':
        return this.generateAnalyticalDecompositions(content);
      case 'exhaustive':
        return this.generateExhaustiveDecompositions(content);
      case 'creative':
        return this.generateCreativeDecompositions(content);
      default:
        return this.generateAnalyticalDecompositions(content);
    }
  }

  private generateAnalyticalDecompositions(content: string): string[] {
    // Focus on logical structure and clear analysis
    const decomps: string[] = [];
    const lowerContent = content.toLowerCase();
    
    
    // Context-aware decomposition based on specific content
    if (lowerContent.includes('subjective experience')) {
      decomps.push('Subjective experience has qualitative aspects');
      decomps.push('Subjective experience is privately accessible');
      decomps.push('Subjective experience involves phenomenal properties');
    } else if (lowerContent.includes('neural activity')) {
      decomps.push('Neural activity consists of electrical patterns');
      decomps.push('Neural activity occurs in brain networks');
      decomps.push('Neural activity correlates with mental states');
    } else if (lowerContent.includes('qualitative properties')) {
      decomps.push('Qualitative properties are directly experienced');
      decomps.push('Qualitative properties resist physical description');
      decomps.push('Qualitative properties distinguish conscious states');
    } else if (lowerContent.includes('consciousness') && !lowerContent.includes('ai has')) {
      // Generic consciousness decomposition (avoid infinite recursion)
      decomps.push('Consciousness involves self-awareness');
      decomps.push('Consciousness has temporal continuity');
      decomps.push('Consciousness exhibits intentionality');
    } else if (lowerContent.includes('ai has consciousness')) {
      // Original root proposition decomposition
      decomps.push('Consciousness involves subjective experience');
      decomps.push('Consciousness appears to emerge from neural activity');
      decomps.push('Consciousness has qualitative properties');
    } else if (lowerContent.includes('knowledge')) {
      decomps.push('Knowledge requires justified belief');
      decomps.push('Knowledge must correspond to reality');
      decomps.push('Knowledge involves truth conditions');
    } else if (lowerContent.includes('language')) {
      decomps.push('Language represents logical structure');
      decomps.push('Language has limits of expression');
      decomps.push('Language enables thought communication');
    } else if (lowerContent.includes('system')) {
      const extractedSubject = this.extractSubject(content);
      const subject = extractedSubject !== null && extractedSubject !== undefined ? extractedSubject : 'A system';
      decomps.push(`${subject} has components`);
      decomps.push(`${subject} has relationships between components`);
      decomps.push(`${subject} has emergent properties`);
    } else if (lowerContent.includes('experience')) {
      decomps.push('Experience has content');
      decomps.push('Experience has a subject');
      decomps.push('Experience occurs in time');
    } else if (lowerContent.includes('involves')) {
      // Break down "X involves Y" statements
      const parts = content.split(' involves ');
      if (parts.length === 2 && parts[0] !== null && parts[0] !== undefined && parts[0] !== '' && 
          parts[1] !== null && parts[1] !== undefined && parts[1] !== '') {
        const subject = parts[0];
        const object = parts[1];
        decomps.push(`${subject} requires ${object}`);
        decomps.push(`${subject} is constituted by ${object}`);
        decomps.push(`${object} is necessary for ${subject}`);
      }
    } else if (lowerContent.includes(' is ')) {
      // Generic analysis for definitional statements
      const subject = this.extractSubject(content);
      if (subject !== null) {
        decomps.push(`${subject} has essential properties`);
        decomps.push(`${subject} exists in relationship to other things`);
        decomps.push(`${subject} can be distinguished from what it is not`);
      }
    } else {
      // Fallback analytical decomposition
      decomps.push(`${content} has constituent elements`);
      decomps.push(`${content} exhibits specific characteristics`);
      decomps.push(`${content} exists in specific contexts`);
    }
    
    return decomps.slice(0, 3); // Limit to 3 for analytical style
  }

  private generateExhaustiveDecompositions(content: string): string[] {
    // Comprehensive analysis with more sub-propositions
    const analytical = this.generateAnalyticalDecompositions(content);
    const additional = [
      `${content} can be understood through different perspectives`,
      `${content} has historical development`,
      `${content} relates to empirical observations`,
      `${content} has practical implications`
    ];
    
    return [...analytical, ...additional].slice(0, 5);
  }

  private generateCreativeDecompositions(content: string): string[] {
    // Creative connections and novel insights
    const decomps = [
      `${content} reveals unexpected patterns`,
      `${content} connects to seemingly unrelated phenomena`,
      `${content} suggests new ways of understanding`
    ];
    
    return decomps.slice(0, 2); // Fewer but more creative
  }

  private calculateConfidence(content: string, level: number, options: ThinkOptions): number {
    let confidence = 1.0;
    
    // Decrease confidence with depth (following algorithmic specification)
    confidence -= (level - 1) * 0.1;
    
    // Decrease confidence for abstract concepts
    const abstractTerms = ['meaning', 'essence', 'absolute', 'ultimate', 'pure', 'perfect'];
    const abstractCount = abstractTerms.filter(term => 
      content.toLowerCase().includes(term)
    ).length;
    confidence -= abstractCount * 0.15;
    
    // Decrease confidence for modal operators
    if (content.includes('necessarily') || content.includes('possibly')) {
      confidence -= 0.15;
    }
    
    // Decrease confidence for uncertainty markers
    const uncertaintyMarkers = ['perhaps', 'maybe', 'possibly', 'might', 'seems', 'appears'];
    const uncertaintyCount = uncertaintyMarkers.filter(marker => 
      content.toLowerCase().includes(marker)
    ).length;
    confidence -= uncertaintyCount * 0.05;
    
    // Apply threshold
    const threshold = options.confidenceThreshold ?? 0.3;
    return Math.max(confidence, threshold);
  }

  private determineDecompositionType(content: string): DecompositionType {
    const lowerContent = content.toLowerCase();
    
    if (lowerContent.includes('not') || lowerContent.includes('cannot')) {
      return DecompositionType.NEGATION;
    }
    if (lowerContent.includes('if') || lowerContent.includes('implies') || lowerContent.includes('therefore')) {
      return DecompositionType.IMPLICATION;
    }
    if (lowerContent.includes('case') || lowerContent.includes('either') || lowerContent.includes('or')) {
      return DecompositionType.CASES;
    }
    if (lowerContent.includes('is') || lowerContent.includes('means') || lowerContent.includes('defined as')) {
      return DecompositionType.CLARIFICATION;
    }
    return DecompositionType.ANALYSIS;
  }

  private detectContradiction(content: string): boolean {
    // Enhanced contradiction detection
    const contradictionPatterns = [
      /both .* and not .*/i,
      /neither .* nor .*/i,
      /impossible.*exists/i,
      /cannot.*must/i
    ];
    
    return contradictionPatterns.some(pattern => pattern.test(content)) ||
           (content.includes('contradiction') || 
            (content.includes('not') && content.includes(' is ') && content.includes(' and ')));
  }

  private detectTautology(content: string): boolean {
    // Enhanced tautology detection
    const tautologyPatterns = [
      /always true/i,
      /necessarily/i,
      /by definition/i,
      /logically follows/i
    ];
    
    return tautologyPatterns.some(pattern => pattern.test(content));
  }

  private analyzeShowVsSay(content: string): {
    logicalForm: string;
    structuralRelation: string;
    limitOfLanguage: boolean;
  } {
    // Analyze what the proposition shows vs. what it says (Tractatus principle)
    return {
      logicalForm: content.includes('structure') || content.includes('relation') ? 'structural' : 'content',
      structuralRelation: content.includes('relationship') || content.includes('between') ? 'relational' : 'property',
      limitOfLanguage: content.includes('ineffable') || content.includes('cannot express') || content.includes('beyond words')
    };
  }

  private isAtomicProposition(content: string): boolean {
    // Following algorithmic specification for atomic proposition detection
    
    // True atomic propositions: simple, undecomposable facts
    
    // 1. Simple existence claims with proper nouns or basic entities
    if (/^[A-Z][a-z]+ exists$/i.test(content)) {
      return true;
    }
    
    // 2. Basic color/size properties with specific objects
    if (/^(The |This )?[A-Z][a-z]+ is (red|blue|green|yellow|black|white|large|small|hot|cold)$/i.test(content)) {
      return true;
    }
    
    // 3. Elementary spatial/temporal relations
    if (/^[A-Z][a-z]+ (touches|precedes|follows|equals) [A-Z][a-z]+$/i.test(content)) {
      return true;
    }
    
    // 4. Basic numerical facts
    if (/^[A-Z][a-z]+ (equals|is) \d+$/i.test(content)) {
      return true;
    }
    
    // Complex propositions that should NOT be atomic:
    
    // Contains abstract concepts (consciousness, knowledge, meaning, etc.)
    const abstractConcepts = [
      'consciousness', 'knowledge', 'meaning', 'purpose', 'intelligence', 
      'understanding', 'awareness', 'experience', 'belief', 'truth',
      'reality', 'existence', 'essence', 'nature', 'system', 'property',
      'relationship', 'structure', 'process', 'function', 'behavior'
    ];
    
    const hasAbstractConcept = abstractConcepts.some(concept => 
      content.toLowerCase().includes(concept)
    );
    
    if (hasAbstractConcept) {
      return false;
    }
    
    // Contains complex predicates that need analysis
    const complexPredicates = [
      'has', 'involves', 'requires', 'consists of', 'emerges from',
      'results in', 'leads to', 'depends on', 'relates to', 'appears to',
      'seems to', 'tends to', 'represents', 'symbolizes', 'expresses'
    ];
    
    const hasComplexPredicate = complexPredicates.some(predicate => 
      content.toLowerCase().includes(predicate)
    );
    
    if (hasComplexPredicate) {
      return false;
    }
    
    // Contains definitional language
    const definitionalLanguage = [
      'is a', 'is the', 'are', 'means', 'refers to', 'denotes',
      'signifies', 'constitutes', 'comprises', 'embodies'
    ];
    
    const hasDefinitionalLanguage = definitionalLanguage.some(phrase => 
      content.toLowerCase().includes(phrase)
    );
    
    if (hasDefinitionalLanguage) {
      return false;
    }
    
    // Check for logical operators that suggest further decomposability
    const logicalOperators = ['and', 'or', 'if', 'not', 'because', 'therefore', 'implies', 'but', 'however', 'although'];
    const hasLogicalStructure = logicalOperators.some(op => 
      content.toLowerCase().includes(op)
    );
    
    if (hasLogicalStructure) {
      return false;
    }
    
    // Only very simple, concrete statements should be atomic
    // Must be short AND concrete AND not contain complex concepts
    const isSimpleAndConcrete = content.length < 30 && 
                               !hasAbstractConcept && 
                               !hasComplexPredicate &&
                               !hasDefinitionalLanguage;
    
    return isSimpleAndConcrete;
  }

  private ensureLogicalIndependence(decompositions: string[]): string[] {
    // Ensure siblings are logically independent (Tractatus principle)
    // Siblings can share terms from the parent but should explore different aspects
    const independent: string[] = [];
    
    for (const decomp of decompositions) {
      // Check if this decomposition is substantially different from existing ones
      const isIndependent = independent.every(existing => 
        !this.hasSubstantialContentOverlap(decomp, existing)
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
    const commonSubjects = ['consciousness', 'knowledge', 'ai', 'intelligence', 'system', 'the', 'a', 'an', 'is', 'has', 'have'];
    
    const concepts1 = words1.filter(word => 
      word.length > 3 && 
      !commonSubjects.includes(word) &&
      !['and', 'or', 'but', 'with', 'from', 'that', 'this', 'which'].includes(word)
    );
    
    const concepts2 = words2.filter(word => 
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
      ['qualitative', 'experiential']
    ];
    
    return synonymGroups.some(group => 
      group.includes(concept1) && group.includes(concept2)
    );
  }

  private hasSignificantOverlap(content1: string, content2: string): boolean {
    const words1 = content1.toLowerCase().split(/\s+/);
    const words2 = content2.toLowerCase().split(/\s+/);
    const intersection = words1.filter(word => words2.includes(word));
    
    // More than 50% overlap suggests lack of independence
    return intersection.length / Math.min(words1.length, words2.length) > 0.5;
  }

  private referencesOther(content: string, other: string): boolean {
    // Check if one proposition references concepts defined in another
    const keyTerms = this.extractKeyTerms(other);
    return keyTerms.some(term => 
      content.toLowerCase().includes(term.toLowerCase())
    );
  }

  private extractKeyTerms(content: string): string[] {
    // Extract significant terms (nouns, key concepts)
    const words = content.split(/\s+/);
    return words.filter(word => 
      word.length > 3 && 
      !['the', 'and', 'or', 'but', 'has', 'have', 'with', 'from', 'that', 'this'].includes(word.toLowerCase())
    );
  }

  private extractSubject(content: string): string | null {
    // Extract subject from "X is Y" statements
    const match = content.match(/^([^is]+)\s+is\s+/i);
    return (match !== null && match[1] !== undefined) ? match[1].trim() : null;
  }

  private updateTreeMetadata(tree: TractusTree): void {
    tree.metadata.totalPropositions = tree.propositions.size;
    tree.metadata.maxDepth = Math.max(
      ...Array.from(tree.propositions.values()).map(p => p.level)
    );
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
        lastModified: new Date()
      }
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
    const warnings: string[] = [];
    
    // Determine the proposition number
    let number: string;
    if (parentNumber === null || parentNumber === undefined) {
      // Root proposition
      const nextRootNumber = tree.rootNumbers.length + 1;
      number = String(nextRootNumber);
      tree.rootNumbers.push(number);
    } else {
      // Child proposition
      const parent = tree.propositions.get(parentNumber);
      if (!parent) {
        throw new WittgensteinError(
          `Parent proposition ${parentNumber} not found`,
          ErrorCode.INVALID_INPUT
        );
      }
      const childIndex = parent.children.length;
      number = this.numberingSystem.generateChildNumber(parentNumber, childIndex);
    }
    
    // Check for silence boundaries (but don't prevent adding)
    const silenceCheck = this.silenceDetector.detect(content, this.getLevel(number));
    if (silenceCheck.triggered) {
      warnings.push(`Approaching silence boundary: ${silenceCheck.reason}`);
      tree.metadata.silenceBoundariesHit.push(silenceCheck.reason);
    }
    
    // Create the proposition
    const proposition: Proposition = {
      number,
      content,
      parent: parentNumber,
      children: [],
      level: this.getLevel(number),
      metadata: {
        isAtomic: options.isAtomic ?? this.isAtomicProposition(content),
        confidence: options.confidence ?? this.calculateDefaultConfidence(number),
        decompositionType: options.decompositionType ?? DecompositionType.ANALYSIS,
        isContradiction: this.detectContradiction(content),
        isTautology: this.detectTautology(content),
        approachesSilence: silenceCheck.triggered,
        created: new Date(),
        modified: new Date()
      }
    };
    
    // Add to tree
    tree.propositions.set(number, proposition);
    
    // Update parent's children list
    if (parentNumber !== null && parentNumber !== undefined) {
      const parent = tree.propositions.get(parentNumber);
      if (parent) {
        parent.children.push(number);
      }
    }
    
    // Update metadata
    this.updateTreeMetadata(tree);
    
    return { number, warnings };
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
        if (siblingContent !== null && siblingContent !== undefined && siblingContent !== '' && 
            !this.ensureLogicalIndependence([content, siblingContent])) {
          warnings.push(`May violate logical independence with sibling proposition`);
        }
      }
    }
    
    // Check silence boundaries
    const level = (parentNumber !== null && parentNumber !== undefined) ? this.getLevel(parentNumber) + 1 : 1;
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
  suggestNextSteps(tree: TractusTree, currentNumber: string): {
    suggestions: string[];
    canDecompose: boolean;
    shouldStop: boolean;
  } {
    const proposition = tree.propositions.get(currentNumber);
    if (!proposition) {
      return { suggestions: [], canDecompose: false, shouldStop: true };
    }

    const suggestions: string[] = [];
    const canDecompose = !proposition.metadata.isAtomic && 
                        !proposition.metadata.approachesSilence;
    const shouldStop = proposition.metadata.approachesSilence ||
                      proposition.level >= 6;

    if (canDecompose) {
      suggestions.push(
        "Consider what components or aspects this proposition contains",
        "Think about different cases or possibilities within this proposition",
        "Explore what this proposition logically implies",
        "Clarify any vague terms in this proposition"
      );
    }

    if (shouldStop) {
      suggestions.push(
        "This proposition may be approaching silence boundaries",
        "Consider moving to a different branch of analysis",
        "This level of decomposition may be sufficient"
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

    for (const [number, proposition] of tree.propositions) {
      if (proposition.children.length > 0) {
        totalBranching += proposition.children.length;
        branchingPoints++;
        
        // Check for logical completeness
        if (proposition.children.length === 1) {
          structuralIssues.push(`Proposition ${number} has only one child - consider more complete analysis`);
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
      structuralIssues
    };
  }

  private calculateDefaultConfidence(number: string): number {
    const depth = this.getLevel(number);
    return Math.max(0.1, 1.0 - (depth - 1) * 0.15);
  }

  private getLevel(number: string): number {
    if (!number.includes('.')) return 1;
    return number.split('.').length;
  }
}