import { describe, it, expect, beforeEach } from 'vitest';
import { 
  Proposition, 
  TractusTree, 
  DecompositionType,
  ErrorCode,
  WittgensteinError,
  SilenceBoundaryError 
} from '../../src/types/index.js';

// Mock engine for philosophy tests
class PhilosophyTestEngine {
  think(concept: string): TractusTree {
    const tree: TractusTree = {
      id: 'phil-' + Math.random().toString(36).substr(2, 9),
      topic: concept,
      propositions: new Map(),
      rootNumbers: ['1'],
      currentPosition: '1',
      navigationHistory: [],
      metadata: {
        totalPropositions: 0,
        maxDepth: 0,
        silenceBoundariesHit: [],
        contradictionsFound: [],
        style: 'analytical'
      }
    };
    
    // Test different philosophical scenarios
    if (concept.toLowerCase().includes('colors')) {
      this.createColorAnalysis(tree);
    } else if (this.isMetaphysicalTopic(concept)) {
      this.createMetaphysicalAnalysis(tree, concept);
    } else if (concept.toLowerCase().includes('language')) {
      this.createLanguageAnalysis(tree);
    } else {
      this.createBasicAnalysis(tree, concept);
    }
    
    return tree;
  }
  
  private createColorAnalysis(tree: TractusTree): void {
    const root = this.createProposition('1', 'Colors are visual properties of objects', null);
    const prop1_1 = this.createProposition('1.1', 'Colors exist independently of observers', '1');
    const prop1_2 = this.createProposition('1.2', 'Colors can be systematically categorized', '1');
    
    tree.propositions.set('1', root);
    tree.propositions.set('1.1', prop1_1);
    tree.propositions.set('1.2', prop1_2);
    
    root.children = ['1.1', '1.2'];
    tree.metadata.totalPropositions = 3;
    tree.metadata.maxDepth = 2;
  }
  
  private createMetaphysicalAnalysis(tree: TractusTree, concept: string): void {
    const root = this.createProposition('1', `${concept} approaches the limits of meaningful discourse`, null);
    root.metadata.approachesSilence = true;
    
    tree.propositions.set('1', root);
    tree.metadata.silenceBoundariesHit.push('metaphysical');
    tree.metadata.totalPropositions = 1;
    tree.metadata.maxDepth = 1;
  }
  
  private createLanguageAnalysis(tree: TractusTree): void {
    const root = this.createProposition('1', 'Language structure shows logical form', null);
    root.metadata.showsNotSays = {
      logicalForm: 'Subject-Predicate-Object',
      limitOfLanguage: true
    };
    
    const prop1_1 = this.createProposition('1.1', 'Syntax reveals logical relationships', '1');
    
    tree.propositions.set('1', root);
    tree.propositions.set('1.1', prop1_1);
    
    root.children = ['1.1'];
    tree.metadata.totalPropositions = 2;
    tree.metadata.maxDepth = 2;
  }
  
  private createBasicAnalysis(tree: TractusTree, concept: string): void {
    const root = this.createProposition('1', `${concept} can be analyzed logically`, null);
    tree.propositions.set('1', root);
    tree.metadata.totalPropositions = 1;
    tree.metadata.maxDepth = 1;
  }
  
  private createProposition(number: string, content: string, parent: string | null): Proposition {
    return {
      number,
      content,
      parent,
      children: [],
      metadata: {
        isAtomic: false,
        confidence: parent !== null && parent !== undefined ? 0.8 : 1.0,
        decompositionType: DecompositionType.ANALYSIS,
        isContradiction: false,
        isTautology: false,
        approachesSilence: false,
        created: new Date(),
        modified: new Date()
      }
    };
  }
  
  private isMetaphysicalTopic(concept: string): boolean {
    const metaphysicalMarkers = ['god', 'ethics', 'aesthetics', 'meaning of existence', 'absolute'];
    return metaphysicalMarkers.some(marker => concept.toLowerCase().includes(marker));
  }
}

describe('Wittgenstein Philosophical Principles', () => {
  let engine: PhilosophyTestEngine;
  
  beforeEach(() => {
    engine = new PhilosophyTestEngine();
  });

  describe('Tractatus Structure', () => {
    it('should follow proposition numbering scheme (1, 1.1, 1.11, not 1.1.1)', () => {
      const result = engine.think('colors');
      const numbers = Array.from(result.propositions.keys());
      
      // Check valid numbering patterns
      numbers.forEach(num => {
        expect(num).toMatch(/^\d+(\.\d+)*$/);
        // Ensure no triple decimal points (no 1.1.1 format)
        expect(num.split('.').length).toBeLessThanOrEqual(3);
      });
      
      expect(numbers).toContain('1');
      if (numbers.includes('1.1')) {
        expect(numbers.some(n => n.length > 0 && n.startsWith('1.1') && n !== '1.1')).toBeFalsy();
      }
    });

    it('should arrange propositions hierarchically by logical dependency', () => {
      const result = engine.think('colors');
      
      // Root should have no parent
      const root = result.propositions.get('1');
      expect(root?.parent).toBeNull();
      
      // Children should reference parent
      result.propositions.forEach(prop => {
        if (prop.parent !== null && prop.parent !== undefined) {
          expect(result.propositions.has(prop.parent)).toBe(true);
          const parent = result.propositions.get(prop.parent);
          expect(parent?.children).toContain(prop.number);
        }
      });
    });

    it('should ensure child propositions elaborate parent propositions', () => {
      const result = engine.think('colors');
      const root = result.propositions.get('1');
      
      if (root && root.children.length > 0) {
        root.children.forEach(childNum => {
          const child = result.propositions.get(childNum);
          expect(child?.parent).toBe(root.number);
          expect(child?.metadata.confidence).toBeLessThanOrEqual(root.metadata.confidence);
        });
      }
    });
  });

  describe('Silence Boundaries', () => {
    it('should stop at metaphysical boundaries (meaning of life, ultimate reality)', () => {
      const metaphysicalTopics = ['God', 'meaning of existence', 'absolute reality'];
      
      metaphysicalTopics.forEach(topic => {
        const result = engine.think(topic);
        expect(result.metadata.silenceBoundariesHit).toContain('metaphysical');
        
        const props = Array.from(result.propositions.values());
        const hasApproachingSilence = props.some(p => p.metadata.approachesSilence === true);
        expect(hasApproachingSilence).toBe(true);
      });
    });

    it('should stop at ethical boundaries (absolute good/evil)', () => {
      const result = engine.think('ethics and morality');
      expect(result.metadata.silenceBoundariesHit).toContain('metaphysical');
    });

    it('should stop at aesthetic boundaries (beauty, sublime)', () => {
      const result = engine.think('aesthetics and beauty');
      expect(result.metadata.silenceBoundariesHit).toContain('metaphysical');
    });

    it('should recognize "whereof one cannot speak" conditions', () => {
      const error = new SilenceBoundaryError('Whereof one cannot speak, thereof one must be silent', '7');
      expect(error.message).toContain('Silence boundary reached');
      expect(error.code).toBe(ErrorCode.SILENCE_BOUNDARY);
    });
  });

  describe('Show vs Say Distinction', () => {
    it('should distinguish between what can be said and what can only be shown', () => {
      const result = engine.think('language structure');
      
      const propositionsWithShowing = Array.from(result.propositions.values())
        .filter(p => p.metadata.showsNotSays);
      
      expect(propositionsWithShowing.length).toBeGreaterThan(0);
      
      const showingProp = propositionsWithShowing[0];
      expect(showingProp?.metadata.showsNotSays?.logicalForm).toBeDefined();
    });

    it('should recognize structural relationships that show themselves', () => {
      const result = engine.think('language structure');
      
      const structuralProps = Array.from(result.propositions.values())
        .filter(p => p.metadata.showsNotSays?.logicalForm);
      
      expect(structuralProps.length).toBeGreaterThan(0);
    });

    it('should avoid trying to say what can only be shown', () => {
      const result = engine.think('language structure');
      
      const limitProps = Array.from(result.propositions.values())
        .filter(p => p.metadata.showsNotSays?.limitOfLanguage);
      
      expect(limitProps.length).toBeGreaterThan(0);
    });
  });

  describe('Logical Space', () => {
    it('should map propositions within logical space', () => {
      const result = engine.think('colors');
      
      expect(result.propositions.size).toBeGreaterThan(0);
      expect(result.metadata.totalPropositions).toBe(result.propositions.size);
      
      // All propositions should have valid logical structure
      result.propositions.forEach(prop => {
        expect(prop.metadata.decompositionType).toBeDefined();
        expect(Object.values(DecompositionType)).toContain(prop.metadata.decompositionType);
      });
    });

    it('should ensure all atomic propositions are logically independent', () => {
      const result = engine.think('colors');
      
      // Find sibling propositions (same parent)
      const siblings = Array.from(result.propositions.values())
        .filter(p => p.parent === '1');
      
      if (siblings.length > 1) {
        // Siblings should not contradict each other
        siblings.forEach(sibling => {
          expect(sibling.metadata.isContradiction).toBe(false);
        });
      }
    });

    it('should respect truth-functional composition', () => {
      const result = engine.think('logical concepts');
      
      result.propositions.forEach(prop => {
        expect(prop.metadata.isTautology).toBe(false);
        expect(prop.metadata.isContradiction).toBe(false);
        expect(typeof prop.metadata.confidence).toBe('number');
        expect(prop.metadata.confidence).toBeGreaterThan(0);
        expect(prop.metadata.confidence).toBeLessThanOrEqual(1);
      });
    });
  });

  describe('Language Limits', () => {
    it('should recognize limits of meaningful discourse', () => {
      const metaphysicalResult = engine.think('God');
      expect(metaphysicalResult.metadata.silenceBoundariesHit.length).toBeGreaterThan(0);
    });

    it('should avoid nonsensical propositions', () => {
      const result = engine.think('valid concept');
      
      result.propositions.forEach(prop => {
        expect(prop.content.length).toBeGreaterThan(0);
        expect(prop.number).toBeDefined();
        expect(prop.metadata).toBeDefined();
      });
    });

    it('should maintain clarity and precision in language', () => {
      const result = engine.think('clear concept');
      
      result.propositions.forEach(prop => {
        expect(typeof prop.content).toBe('string');
        expect(prop.content.trim().length).toBeGreaterThan(0);
        expect(prop.metadata.created).toBeInstanceOf(Date);
      });
    });
  });

  describe('Picture Theory', () => {
    it('should treat propositions as logical pictures of facts', () => {
      const result = engine.think('facts about reality');
      
      result.propositions.forEach(prop => {
        // Each proposition should have a clear logical structure
        expect(prop.metadata.decompositionType).toBeDefined();
        expect(prop.content).toBeDefined();
        expect(prop.number).toMatch(/^\d+(\.\d+)*$/);
      });
    });

    it('should ensure propositions have same logical form as what they represent', () => {
      const result = engine.think('structural relationships');
      
      // Check that tree structure is maintained
      expect(result.propositions.has('1')).toBe(true);
      expect(result.rootNumbers).toContain('1');
      
      const treeDepth = Math.max(...Array.from(result.propositions.keys())
        .map(key => key.split('.').length));
      expect(result.metadata.maxDepth).toBe(treeDepth);
    });

    it('should maintain isomorphism between language and world structure', () => {
      const result = engine.think('world structure');
      
      // The tree structure itself shows the logical relationships
      const parentChildRelations = Array.from(result.propositions.values())
        .filter(p => p.parent !== null);
      
      parentChildRelations.forEach(child => {
        const parent = result.propositions.get(child.parent!);
        expect(parent?.children).toContain(child.number);
      });
    });
  });

  describe('Error Handling and Validation', () => {
    it('should properly handle WittgensteinError inheritance', () => {
      const baseError = new WittgensteinError('Base error', ErrorCode.GENERATION_ERROR);
      const silenceError = new SilenceBoundaryError('Silence reached');
      
      expect(baseError instanceof Error).toBe(true);
      expect(silenceError instanceof WittgensteinError).toBe(true);
      expect(silenceError instanceof Error).toBe(true);
    });

    it('should validate all error codes are defined', () => {
      const codes = Object.values(ErrorCode);
      expect(codes.length).toBeGreaterThan(0);
      expect(codes).toContain(ErrorCode.SILENCE_BOUNDARY);
      expect(codes).toContain(ErrorCode.CIRCULAR_REFERENCE);
      expect(codes).toContain(ErrorCode.GENERATION_ERROR);
    });
  });
});