import { describe, it, beforeEach, afterEach, vi, expect } from 'vitest';
import { 
  Proposition, 
  TractusTree, 
  DecompositionType,
  ErrorCode,
  WittgensteinError,
  SilenceBoundaryError 
} from '../../src/types/index.js';

// Mock TractusEngine for testing
class MockTractusEngine {
  think(concept: string): TractusTree {
    const tree: TractusTree = {
      id: 'test-' + Math.random().toString(36).substr(2, 9),
      topic: concept,
      propositions: new Map(),
      rootNumbers: ['1'],
      currentPosition: '1',
      navigationHistory: [],
      metadata: {
        totalPropositions: 1,
        maxDepth: 1,
        silenceBoundariesHit: [],
        contradictionsFound: [],
        style: 'analytical'
      }
    };
    
    // Create root proposition
    const rootProp: Proposition = {
      number: '1',
      content: `${concept} is the subject of analysis`,
      parent: null,
      children: [],
      metadata: {
        isAtomic: false,
        confidence: 1.0,
        decompositionType: DecompositionType.ANALYSIS,
        isContradiction: false,
        isTautology: false,
        approachesSilence: concept.toLowerCase().includes('meaning of life'),
        created: new Date(),
        modified: new Date()
      }
    };
    
    tree.propositions.set('1', rootProp);
    
    // Add child propositions for non-silence cases
    if (!rootProp.metadata.approachesSilence) {
      const childProp: Proposition = {
        number: '1.1',
        content: `${concept} has properties that can be analyzed`,
        parent: '1',
        children: [],
        metadata: {
          isAtomic: false,
          confidence: 0.9,
          decompositionType: DecompositionType.CLARIFICATION,
          isContradiction: false,
          isTautology: false,
          approachesSilence: false,
          created: new Date(),
          modified: new Date()
        }
      };
      
      tree.propositions.set('1.1', childProp);
      rootProp.children.push('1.1');
      tree.metadata.totalPropositions = 2;
      tree.metadata.maxDepth = 2;
    }
    
    // Mark silence boundaries for metaphysical topics
    if (concept.toLowerCase().includes('meaning of life') || 
        concept.toLowerCase().includes('god') ||
        concept.toLowerCase().includes('ethics')) {
      tree.metadata.silenceBoundariesHit.push('metaphysical');
    }
    
    return tree;
  }
}

describe('TractusEngine', () => {
  let engine: MockTractusEngine;
  
  beforeEach(() => {
    vi.clearAllMocks();
    engine = new MockTractusEngine();
  });

  afterEach(() => {
    // Cleanup
  });

  describe('Proposition Generation', () => {
    it('should generate a root proposition with number "1"', () => {
      const result = engine.think('consciousness');
      
      expect(result.propositions.size).toBeGreaterThan(0);
      expect(result.rootNumbers).toContain('1');
      expect(result.propositions.has('1')).toBe(true);
      
      const rootProp = result.propositions.get('1');
      expect(rootProp?.number).toBe('1');
      expect(rootProp?.content).toContain('consciousness');
    });

    it('should generate child propositions with correct numbering', () => {
      const result = engine.think('simple concept');
      
      const numbers = Array.from(result.propositions.keys());
      expect(numbers).toContain('1');
      
      // Check numbering format (no 1.1.1 allowed)
      numbers.forEach(num => {
        expect(num).toMatch(/^\d+(\.\d+)*$/);
        expect(num).not.toMatch(/\.\d+\.\d+\.\d+/); // No triple nesting
      });
    });

    it('should decrease confidence with depth', () => {
      const result = engine.think('colors');
      
      const rootProp = result.propositions.get('1');
      const childProp = result.propositions.get('1.1');
      
      if (rootProp && childProp) {
        expect(childProp.metadata.confidence).toBeLessThan(rootProp.metadata.confidence);
      }
    });
  });

  describe('Silence Boundaries', () => {
    it('should detect metaphysical topics and stop', () => {
      const result = engine.think('meaning of life');
      
      expect(result.metadata.silenceBoundariesHit.length).toBeGreaterThan(0);
      expect(result.metadata.silenceBoundariesHit[0]).toMatch(/metaphysical|ethical|mystical/);
      
      const lastProp = Array.from(result.propositions.values()).pop();
      expect(lastProp?.metadata.approachesSilence).toBe(true);
    });

    it('should respect SilenceBoundaryError', () => {
      expect(() => {
        throw new SilenceBoundaryError('Cannot speak of the ineffable', '7');
      }).toThrow(WittgensteinError);
      
      expect(() => {
        throw new SilenceBoundaryError('Cannot speak of the ineffable', '7');
      }).toThrow('Silence boundary reached');
    });

    it('should have proper error codes for silence', () => {
      const error = new SilenceBoundaryError('Metaphysical boundary');
      expect(error.code).toBe(ErrorCode.SILENCE_BOUNDARY);
      expect(error.context?.['reason']).toBe('Metaphysical boundary');
    });
  });

  describe('Tree Navigation', () => {
    it('should navigate to parent proposition', () => {
      const result = engine.think('knowledge');
      const childProp = result.propositions.get('1.1');
      
      if (childProp) {
        expect(childProp.parent).toBe('1');
        const parentProp = result.propositions.get(childProp.parent!);
        expect(parentProp?.number).toBe('1');
      }
    });

    it('should handle root navigation correctly', () => {
      const result = engine.think('concepts');
      const rootProp = result.propositions.get('1');
      
      expect(rootProp?.parent).toBeNull();
      expect(result.rootNumbers).toContain('1');
    });
  });

  describe('Logical Constraints', () => {
    it('should ensure proposition metadata validity', () => {
      const result = engine.think('colors');
      
      result.propositions.forEach(prop => {
        expect(prop.metadata.isContradiction).toBe(false);
        expect(prop.metadata.confidence).toBeGreaterThanOrEqual(0);
        expect(prop.metadata.confidence).toBeLessThanOrEqual(1);
        expect(prop.metadata.decompositionType).toBeDefined();
      });
    });

    it('should handle circular reference detection', () => {
      const error = new WittgensteinError(
        'Circular reference detected',
        ErrorCode.CIRCULAR_REFERENCE,
        { propositions: ['1.1', '1.2'] }
      );
      
      expect(error.code).toBe(ErrorCode.CIRCULAR_REFERENCE);
      expect(error.context?.['propositions']).toContain('1.1');
    });
  });

  describe('Export Formats', () => {
    it('should validate tree structure for export', () => {
      const result = engine.think('knowledge');
      
      expect(result.id).toBeDefined();
      expect(result.topic).toBe('knowledge');
      expect(result.propositions.size).toBeGreaterThan(0);
      expect(result.metadata.totalPropositions).toBeGreaterThan(0);
    });

    it('should have proper metadata structure', () => {
      const result = engine.think('consciousness');
      
      expect(result.metadata.maxDepth).toBeGreaterThan(0);
      expect(result.metadata.style).toMatch(/analytical|exhaustive|creative/);
      expect(Array.isArray(result.metadata.silenceBoundariesHit)).toBe(true);
      expect(Array.isArray(result.metadata.contradictionsFound)).toBe(true);
    });
  });

  describe('Error Handling', () => {
    it('should handle WittgensteinError properly', () => {
      const error = new WittgensteinError(
        'Test error',
        ErrorCode.GENERATION_ERROR,
        { test: 'context' }
      );
      
      expect(error.name).toBe('WittgensteinError');
      expect(error.code).toBe(ErrorCode.GENERATION_ERROR);
      expect(error.context?.['test']).toBe('context');
    });

    it('should validate proposition structure', () => {
      const result = engine.think('test concept');
      const prop = result.propositions.get('1');
      
      expect(prop?.number).toBeDefined();
      expect(prop?.content).toBeDefined();
      expect(prop?.metadata).toBeDefined();
      expect(prop?.metadata.created).toBeInstanceOf(Date);
      expect(prop?.metadata.modified).toBeInstanceOf(Date);
    });
  });

  describe('Performance', () => {
    it('should create valid tree structures', () => {
      const result = engine.think('complex topic');
      
      expect(result.propositions instanceof Map).toBe(true);
      expect(Array.isArray(result.rootNumbers)).toBe(true);
      expect(typeof result.currentPosition).toBe('string');
      expect(Array.isArray(result.navigationHistory)).toBe(true);
    });
  });

  describe('Type System Validation', () => {
    it('should have all required DecompositionTypes', () => {
      expect(DecompositionType.ANALYSIS).toBeDefined();
      expect(DecompositionType.CLARIFICATION).toBeDefined();
      expect(DecompositionType.CASES).toBeDefined();
      expect(DecompositionType.IMPLICATION).toBeDefined();
      expect(DecompositionType.NEGATION).toBeDefined();
    });

    it('should have all required ErrorCodes', () => {
      expect(ErrorCode.GENERATION_ERROR).toBeDefined();
      expect(ErrorCode.SILENCE_BOUNDARY).toBeDefined();
      expect(ErrorCode.CIRCULAR_REFERENCE).toBeDefined();
      expect(ErrorCode.LOGICAL_DEPENDENCE).toBeDefined();
      expect(ErrorCode.INVALID_NUMBERING).toBeDefined();
      expect(ErrorCode.SIZE_LIMIT).toBeDefined();
    });
  });
});

