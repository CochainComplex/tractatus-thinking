import { describe, it, beforeEach, afterEach, vi, expect } from 'vitest';
import {
  DecompositionType,
  ErrorCode,
  WittgensteinError,
  SilenceBoundaryError,
} from '../../src/types/index.js';
import { TractusEngine } from '../../src/tractatus/engine.js';

describe('TractusEngine', () => {
  let engine: TractusEngine;

  beforeEach(() => {
    vi.clearAllMocks();
    engine = new TractusEngine();
  });

  afterEach(() => {
    // Cleanup
  });

  describe('Session Initialization', () => {
    it('should initialize empty session structure', () => {
      const result = engine.think('consciousness');

      // NEW: Thinking assistant starts with empty structure
      expect(result.propositions.size).toBe(0);
      expect(result.rootNumbers).toEqual([]);
      expect(result.topic).toBe('consciousness');
      expect(result.id).toBeDefined();
      expect(result.metadata.style).toBe('analytical');
    });

    it('should handle session options correctly', () => {
      const result = engine.think('simple concept', {
        style: 'exhaustive',
        maxDepth: 3,
        confidenceThreshold: 0.8,
      });

      // NEW: Test that options are preserved in empty structure
      expect(result.propositions.size).toBe(0);
      expect(result.topic).toBe('simple concept');
      expect(result.metadata.style).toBe('exhaustive');
    });
  });

  describe('Thinking Assistant - Add Propositions', () => {
    it('should add root proposition from user content', () => {
      const tree = engine.think('consciousness');
      const result = engine.addProposition(tree, 'Consciousness involves subjective experience');

      expect(result.number).toBe('1');
      expect(tree.propositions.size).toBe(1);
      expect(tree.rootNumbers).toContain('1');

      const proposition = tree.propositions.get('1');
      expect(proposition?.content).toBe('Consciousness involves subjective experience');
      expect(proposition?.number).toBe('1');
      expect(proposition?.parent).toBeNull();
    });

    it('should add child propositions with correct Tractatus numbering', () => {
      const tree = engine.think('knowledge');

      // Add root proposition
      engine.addProposition(tree, 'Knowledge is justified true belief');

      // Add child propositions
      const result1 = engine.addProposition(tree, 'Justification requires evidence', '1');
      const result2 = engine.addProposition(tree, 'Truth corresponds to reality', '1');

      expect(result1.number).toBe('1.1');
      expect(result2.number).toBe('1.2');
      expect(tree.propositions.size).toBe(3);

      // Check numbering format (no 1.1.1 allowed - only Tractatus style)
      const numbers = Array.from(tree.propositions.keys());
      numbers.forEach(num => {
        expect(num).toMatch(/^\d+(\.\d+)*$/);
        expect(num).not.toMatch(/\.\d+\.\d+\.\d+/); // No triple nesting
      });
    });

    it('should maintain confidence with user-provided content', () => {
      const tree = engine.think('colors');

      // Add with custom confidence
      engine.addProposition(tree, 'Color is a perceptual property', null, { confidence: 0.9 });
      engine.addProposition(tree, 'Red is a specific color experience', '1', { confidence: 0.8 });

      const rootProp = tree.propositions.get('1');
      const childProp = tree.propositions.get('1.1');

      expect(rootProp?.metadata.confidence).toBe(0.9);
      expect(childProp?.metadata.confidence).toBe(0.8);
    });
  });

  describe('Silence Boundaries', () => {
    it('should detect metaphysical content when user adds it', () => {
      const tree = engine.think('meaning of life');

      // NEW: User adds content that definitely triggers silence boundaries
      const result = engine.addProposition(
        tree,
        'God is the absolute infinite eternal divine essence'
      );

      // Check if silence boundaries were detected
      const silenceDetected =
        result.warnings && result.warnings.some(w => w.includes('silence boundary'));
      const metadataSilence = tree.metadata.silenceBoundariesHit.length > 0;

      // Either warnings should be generated OR metadata should be updated
      expect(silenceDetected === true || metadataSilence === true).toBe(true);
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
      const tree = engine.think('knowledge');

      // NEW: First add propositions to have something to navigate
      engine.addProposition(tree, 'Knowledge requires evidence');
      engine.addProposition(tree, 'Evidence must be verifiable', '1');

      const childProp = tree.propositions.get('1.1');
      expect(childProp?.parent).toBe('1');

      const parentProp = tree.propositions.get(childProp!.parent!);
      expect(parentProp?.number).toBe('1');
    });

    it('should handle root navigation correctly', () => {
      const tree = engine.think('concepts');

      // NEW: Add root proposition first
      engine.addProposition(tree, 'Concepts are mental representations');

      const rootProp = tree.propositions.get('1');
      expect(rootProp?.parent).toBeNull();
      expect(tree.rootNumbers).toContain('1');
    });
  });

  describe('Logical Constraints', () => {
    it('should ensure proposition metadata validity when user adds content', () => {
      const tree = engine.think('colors');

      // NEW: Add propositions first, then test metadata
      engine.addProposition(tree, 'Colors are visual perceptions');
      engine.addProposition(tree, 'Red is a warm color', '1');

      tree.propositions.forEach(prop => {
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
      const tree = engine.think('knowledge');

      // NEW: Add content first, then test export structure
      engine.addProposition(tree, 'Knowledge involves justified belief');

      expect(tree.id).toBeDefined();
      expect(tree.topic).toBe('knowledge');
      expect(tree.propositions.size).toBeGreaterThan(0);
      expect(tree.metadata.totalPropositions).toBeGreaterThan(0);
    });

    it('should have proper metadata structure', () => {
      const tree = engine.think('consciousness');

      // NEW: Add content to test metadata calculation
      engine.addProposition(tree, 'Consciousness is subjective experience');
      engine.addProposition(tree, 'Experience has qualitative aspects', '1');

      expect(tree.metadata.maxDepth).toBeGreaterThan(0);
      expect(tree.metadata.style).toMatch(/analytical|exhaustive|creative/);
      expect(Array.isArray(tree.metadata.silenceBoundariesHit)).toBe(true);
      expect(Array.isArray(tree.metadata.contradictionsFound)).toBe(true);
    });
  });

  describe('Error Handling', () => {
    it('should handle WittgensteinError properly', () => {
      const error = new WittgensteinError('Test error', ErrorCode.GENERATION_ERROR, {
        test: 'context',
      });

      expect(error.name).toBe('WittgensteinError');
      expect(error.code).toBe(ErrorCode.GENERATION_ERROR);
      expect(error.context?.['test']).toBe('context');
    });

    it('should validate proposition structure', () => {
      const tree = engine.think('test concept');

      // NEW: Add proposition first, then validate structure
      engine.addProposition(tree, 'Test concepts require clear definitions');
      const prop = tree.propositions.get('1');

      expect(prop?.number).toBeDefined();
      expect(prop?.content).toBeDefined();
      expect(prop?.metadata).toBeDefined();
      expect(prop?.metadata.created).toBeInstanceOf(Date);
      expect(prop?.metadata.modified).toBeInstanceOf(Date);
    });
  });

  describe('Performance', () => {
    it('should create valid tree structures', () => {
      const tree = engine.think('complex topic');

      // NEW: Empty tree should still have valid structure
      expect(tree.propositions instanceof Map).toBe(true);
      expect(Array.isArray(tree.rootNumbers)).toBe(true);
      expect(typeof tree.currentPosition).toBe('string');
      expect(Array.isArray(tree.navigationHistory)).toBe(true);

      // And should work correctly when content is added
      engine.addProposition(tree, 'Complex topics require systematic analysis');
      expect(tree.propositions.size).toBe(1);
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
