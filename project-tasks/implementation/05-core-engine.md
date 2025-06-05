# Task 05: Implement TractusEngine Core ❌

**Status:** Not Started  
**Dependencies:** `06-utilities.md` completed  
**Estimated Time:** 45 minutes  
**Priority:** Critical

## Prerequisites Check
- [x] Task 06 completed (✅ in `implementation/06-utilities.md`)
- [x] Types and interfaces complete (`01-types.md`, `02-interfaces.md`)
- [x] Utility modules available (SilenceDetector, NumberingSystem, Formatter)

## Objective
Implement the core TractusEngine class that generates hierarchical proposition trees following Wittgenstein's Tractatus methodology.

## Implementation Steps

### 1. Create Core Engine File
Create `src/tractatus/engine.ts`:

```typescript
import { 
  TractusTree, 
  Proposition, 
  ThinkOptions, 
  PropositionMetadata,
  DecompositionType,
  WittgensteinError,
  ErrorCode,
  SilenceBoundary
} from '../types/index.js';
import { SilenceDetector } from '../utils/silence-detector.js';
import { NumberingSystem } from '../utils/numbering-system.js';
import { v4 as uuidv4 } from 'uuid';

export class TractusEngine {
  private silenceDetector: SilenceDetector;
  private numberingSystem: NumberingSystem;
  
  constructor() {
    this.silenceDetector = new SilenceDetector();
    this.numberingSystem = new NumberingSystem();
  }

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
      throw new WittgensteinError(
        `Failed to generate thinking tree: ${error.message}`,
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
    const silenceBoundary = this.silenceDetector.detect(content, level);
    if (silenceBoundary.triggered) {
      tree.metadata.silenceBoundariesHit.push(silenceBoundary.reason);
      
      return {
        number,
        content: silenceBoundary.suggestion || content,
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
    const decompositions = this.generateDecompositions(content, options);
    const confidence = this.calculateConfidence(content, level, options);
    
    return {
      number,
      content,
      parent: parentNumber,
      children: [],
      level,
      metadata: {
        isAtomic: decompositions.length === 0,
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
    const maxDepth = options.depth_limit || 5;
    const maxProps = options.max_propositions || 50;
    
    // Stop if limits reached
    if (proposition.level >= maxDepth || 
        tree.propositions.size >= maxProps ||
        proposition.metadata.approachesSilence) {
      return;
    }

    const decompositions = this.generateDecompositions(proposition.content, options);
    
    decompositions.forEach((decomp, index) => {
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
    const style = options.style || 'analytical';
    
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
    
    if (content.includes('consciousness')) {
      decomps.push('Consciousness involves subjective experience');
      decomps.push('Consciousness appears to emerge from brain activity');
    } else if (content.includes('knowledge')) {
      decomps.push('Knowledge requires justified belief');
      decomps.push('Knowledge must correspond to reality');
    } else if (content.includes('language')) {
      decomps.push('Language represents logical structure');
      decomps.push('Language has limits of expression');
    } else {
      // Generic analytical decomposition
      decomps.push(`${content} has essential properties`);
      decomps.push(`${content} exists in relationship to other things`);
    }
    
    return decomps.slice(0, 3); // Limit to 3 for analytical style
  }

  private generateExhaustiveDecompositions(content: string): string[] {
    // Comprehensive analysis with more sub-propositions
    const analytical = this.generateAnalyticalDecompositions(content);
    const additional = [
      `${content} can be understood through different perspectives`,
      `${content} has historical development`,
      `${content} relates to empirical observations`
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
    
    // Decrease confidence with depth
    confidence -= (level - 1) * 0.1;
    
    // Decrease confidence for abstract concepts
    const abstractTerms = ['meaning', 'essence', 'absolute', 'ultimate', 'pure'];
    const abstractCount = abstractTerms.filter(term => 
      content.toLowerCase().includes(term)
    ).length;
    confidence -= abstractCount * 0.15;
    
    // Apply threshold
    const threshold = options.confidence_threshold || 0.3;
    return Math.max(confidence, threshold);
  }

  private determineDecompositionType(content: string): DecompositionType {
    if (content.includes('not') || content.includes('cannot')) {
      return DecompositionType.NEGATION;
    }
    if (content.includes('if') || content.includes('implies')) {
      return DecompositionType.IMPLICATION;
    }
    if (content.includes('case') || content.includes('either')) {
      return DecompositionType.CASES;
    }
    if (content.includes('is') || content.includes('means')) {
      return DecompositionType.CLARIFICATION;
    }
    return DecompositionType.ANALYSIS;
  }

  private detectContradiction(content: string): boolean {
    // Simple contradiction detection
    return content.includes('contradiction') || 
           (content.includes('not') && content.includes('is'));
  }

  private detectTautology(content: string): boolean {
    // Simple tautology detection
    return content.includes('always true') || 
           content.includes('necessarily');
  }

  private analyzeShowVsSay(content: string): any {
    // Analyze what the proposition shows vs. what it says
    return {
      logicalForm: content.includes('structure') ? 'structural' : 'content',
      structuralRelation: content.includes('relationship') ? 'relational' : 'property',
      limitOfLanguage: content.includes('ineffable') || content.includes('cannot express')
    };
  }

  private updateTreeMetadata(tree: TractusTree): void {
    tree.metadata.totalPropositions = tree.propositions.size;
    tree.metadata.maxDepth = Math.max(
      ...Array.from(tree.propositions.values()).map(p => p.level)
    );
    tree.metadata.lastModified = new Date();
  }
}
```

### 2. Export Engine from Tractatus Module
Update `src/tractatus/index.ts`:

```typescript
export { TractusEngine } from './engine.js';
export * from './tree.js';
export * from './navigator.js';
```

## Validation Commands
```bash
# Check TypeScript compilation
npm run typecheck

# Verify file exists and has expected exports
test -f src/tractatus/engine.ts && grep -q "export class TractusEngine" src/tractatus/engine.ts

# Run specific engine tests
npm test -- tractatus-engine

# Check line count (should be substantial)
wc -l src/tractatus/engine.ts
```

## Success Criteria
- [ ] TractusEngine class implemented with all core methods
- [ ] TypeScript compiles without errors
- [ ] Engine generates valid proposition trees
- [ ] Numbering follows Tractatus format (1, 1.1, 1.11)
- [ ] Silence boundary detection integrated
- [ ] Different thinking styles supported (analytical, exhaustive, creative)
- [ ] Confidence calculation working
- [ ] Decomposition type assignment accurate
- [ ] Show vs. Say analysis implemented
- [ ] File has 200+ lines (comprehensive implementation)
- [ ] Core tests pass

## Next Task
Once complete, proceed to `implementation/06-utilities.md`

## References
- `.claude/algorithmic-specification.md` (Core engine algorithms)
- `.claude/implementation-examples.md` (Engine examples)
- `src/types/index.ts` (Type definitions)

---
**Auto-Status Update:** This task is ❌ Not Started. Mark as ✅ Complete when all success criteria met.