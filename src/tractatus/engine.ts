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
  think(concept: string, options: ThinkOptions = {}): TractusTree {
    const tree: TractusTree = {
      id: uuidv4(),
      topic: concept,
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

    try {
      // Generate root proposition
      const rootProp = this.generateProposition(
        concept, 
        '1', 
        null, 
        1, 
        tree,
        options
      );
      
      tree.propositions.set('1', rootProp);
      tree.rootNumbers.push('1');
      
      // Recursively generate sub-propositions
      this.decomposeProposition(rootProp, tree, options);
      
      // Update metadata
      this.updateTreeMetadata(tree);
      
    } catch (error) {
      if (error instanceof WittgensteinError) {
        throw error;
      }
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new WittgensteinError(
        `Failed to generate thinking tree: ${errorMessage}`,
        ErrorCode.GENERATION_ERROR,
        { concept, options }
      );
    }

    return tree;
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
    
    // Pattern-based decomposition following Wittgenstein principles
    if (lowerContent.includes('consciousness')) {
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
      decomps.push(`A system has components`);
      decomps.push(`A system has relationships between components`);
      decomps.push(`A system has emergent properties`);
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
    
    // Simple existence claims
    if (/^[A-Z]\w* (is|exists|equals) \w+$/i.test(content)) {
      return true;
    }
    
    // Basic properties  
    if (/^[A-Z]\w* is (red|blue|large|small|true|false)$/i.test(content)) {
      return true;
    }
    
    // Elementary relations
    if (/^[A-Z]\w* (touches|precedes|contains|relates to) [A-Z]\w*$/i.test(content)) {
      return true;
    }
    
    // Check for logical operators that suggest further decomposability
    const logicalOperators = ['and', 'or', 'if', 'not', 'because', 'therefore', 'implies'];
    const hasLogicalStructure = logicalOperators.some(op => 
      content.toLowerCase().includes(op)
    );
    
    // If no logical structure and short, likely atomic
    return !hasLogicalStructure && content.length < 50;
  }

  private ensureLogicalIndependence(decompositions: string[]): string[] {
    // Ensure siblings are logically independent (Tractatus principle)
    const independent: string[] = [];
    
    for (const decomp of decompositions) {
      const isIndependent = independent.every(existing => 
        !this.hasSignificantOverlap(decomp, existing) &&
        !this.referencesOther(decomp, existing)
      );
      
      if (isIndependent) {
        independent.push(decomp);
      }
    }
    
    return independent;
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
}