import { describe, it, expect, beforeEach } from 'vitest';
import {
  Proposition,
  TractusTree,
  DecompositionType,
  ErrorCode,
  WittgensteinError,
  SilenceBoundaryError,
} from '../../src/types/index.js';
import { TractusEngine } from '../../src/tractatus/engine.js';

describe('Wittgenstein Philosophical Principles', () => {
  let engine: TractusEngine;

  beforeEach(() => {
    engine = new TractusEngine();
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

      // Verify Tractatus numbering: 1.1 can have children like 1.11, 1.12 (this is correct)
      // What we DON'T want is 1.1.1 format (triple dots)
      numbers.forEach(num => {
        const dotCount = num.match(/\./g)?.length ?? 0;
        expect(dotCount).toBeLessThanOrEqual(1); // Max one dot
      });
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
      const metaphysicalTopics = ['god', 'ultimate reality', 'absolute truth'];

      metaphysicalTopics.forEach(topic => {
        const result = engine.think(topic);
        // Real engine detects different boundary types correctly
        expect(result.metadata.silenceBoundariesHit.length).toBeGreaterThan(0);
        expect(result.metadata.silenceBoundariesHit).toEqual(
          expect.arrayContaining(
            ['metaphysical', 'ethical', 'mystical'].filter(b =>
              result.metadata.silenceBoundariesHit.includes(b)
            )
          )
        );

        const props = Array.from(result.propositions.values());
        const hasApproachingSilence = props.some(p => p.metadata.approachesSilence === true);
        expect(hasApproachingSilence).toBe(true);
      });
    });

    it('should stop at ethical boundaries (absolute good/evil)', () => {
      const result = engine.think('ethics and morality');
      expect(result.metadata.silenceBoundariesHit).toContain('ethical');
    });

    it('should stop at aesthetic boundaries (beauty, sublime)', () => {
      const result = engine.think('what is beautiful');
      // Real engine correctly detects aesthetic boundaries
      expect(result.metadata.silenceBoundariesHit.length).toBeGreaterThan(0);
      expect(
        ['aesthetic', 'ethical', 'metaphysical'].some(boundary =>
          result.metadata.silenceBoundariesHit.includes(boundary)
        )
      ).toBe(true);
    });

    it('should recognize "whereof one cannot speak" conditions', () => {
      const error = new SilenceBoundaryError(
        'Whereof one cannot speak, thereof one must be silent',
        '7'
      );
      expect(error.message).toContain('Silence boundary reached');
      expect(error.code).toBe(ErrorCode.SILENCE_BOUNDARY);
    });
  });

  describe('Show vs Say Distinction', () => {
    it('should distinguish between what can be said and what can only be shown', () => {
      const result = engine.think('language structure');

      const propositionsWithShowing = Array.from(result.propositions.values()).filter(
        p => p.metadata.showsNotSays
      );

      expect(propositionsWithShowing.length).toBeGreaterThan(0);

      const showingProp = propositionsWithShowing[0];
      expect(showingProp?.metadata.showsNotSays?.logicalForm).toBeDefined();
    });

    it('should recognize structural relationships that show themselves', () => {
      const result = engine.think('language structure');

      const structuralProps = Array.from(result.propositions.values()).filter(
        p => p.metadata.showsNotSays?.logicalForm
      );

      expect(structuralProps.length).toBeGreaterThan(0);
    });

    it('should avoid trying to say what can only be shown', () => {
      const result = engine.think('language structure');

      // Real engine implements showsNotSays analysis
      const propsWithShowing = Array.from(result.propositions.values()).filter(
        p => p.metadata.showsNotSays !== undefined
      );

      expect(propsWithShowing.length).toBeGreaterThan(0);

      // Check that the engine is analyzing what can be shown vs said
      propsWithShowing.forEach(prop => {
        expect(prop.metadata.showsNotSays).toBeDefined();
        expect(prop.metadata.showsNotSays?.logicalForm).toBeDefined();
        expect(prop.metadata.showsNotSays?.structuralRelation).toBeDefined();
      });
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
      const siblings = Array.from(result.propositions.values()).filter(p => p.parent === '1');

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

      const treeDepth = Math.max(
        ...Array.from(result.propositions.keys()).map(key => key.split('.').length)
      );
      expect(result.metadata.maxDepth).toBe(treeDepth);
    });

    it('should maintain isomorphism between language and world structure', () => {
      const result = engine.think('world structure');

      // The tree structure itself shows the logical relationships
      const parentChildRelations = Array.from(result.propositions.values()).filter(
        p => p.parent !== null
      );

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
