import { describe, it, expect, beforeEach } from 'vitest';
import { TractusEngine } from '../../src/tractatus/engine.js';

describe('Logic Detection Tests', () => {
  let engine: TractusEngine;

  beforeEach(() => {
    engine = new TractusEngine();
  });

  describe('Contradiction Detection', () => {
    it('should detect universal vs particular contradictions', () => {
      const tree = engine.initializeSession('Logic test');

      // Add universal statement
      const p1 = engine.addProposition(tree, 'All ravens are black');
      expect(tree.propositions.get(p1.number)?.metadata.isContradiction).toBe(false);

      // Add contradictory particular statement
      const p2 = engine.addProposition(tree, 'Some ravens are not black');
      expect(tree.propositions.get(p2.number)?.metadata.isContradiction).toBe(true);

      // Check that contradiction was recorded in metadata
      expect(tree.metadata.contradictionsFound.length).toBeGreaterThan(0);
    });

    it('should detect direct negation contradictions', () => {
      const tree = engine.initializeSession('Direct negation test');

      engine.addProposition(tree, 'The sky is blue');
      const p2 = engine.addProposition(tree, 'The sky is not blue');

      expect(tree.propositions.get(p2.number)?.metadata.isContradiction).toBe(true);
    });

    it('should detect always/never contradictions', () => {
      const tree = engine.initializeSession('Always/never test');

      engine.addProposition(tree, 'Water always flows downhill');
      const p2 = engine.addProposition(tree, 'Water never flows downhill');

      expect(tree.propositions.get(p2.number)?.metadata.isContradiction).toBe(true);
    });

    it('should not detect false positive contradictions', () => {
      const tree = engine.initializeSession('Non-contradiction test');

      engine.addProposition(tree, 'All birds can fly');
      const p2 = engine.addProposition(tree, 'Some mammals can swim');

      expect(tree.propositions.get(p2.number)?.metadata.isContradiction).toBe(false);
    });
  });

  describe('Tautology Detection', () => {
    it('should detect classic tautologies', () => {
      const tree = engine.initializeSession('Tautology test');

      const p1 = engine.addProposition(tree, 'All bachelors are unmarried men');
      expect(tree.propositions.get(p1.number)?.metadata.isTautology).toBe(true);
    });

    it('should detect definitional tautologies', () => {
      const tree = engine.initializeSession('Definition test');

      const p1 = engine.addProposition(tree, 'Triangles have three sides by definition');
      expect(tree.propositions.get(p1.number)?.metadata.isTautology).toBe(true);
    });

    it('should detect logical necessity patterns', () => {
      const tree = engine.initializeSession('Necessity test');

      const p1 = engine.addProposition(tree, 'This statement is necessarily true');
      expect(tree.propositions.get(p1.number)?.metadata.isTautology).toBe(true);
    });

    it('should not detect false positive tautologies', () => {
      const tree = engine.initializeSession('Non-tautology test');

      const p1 = engine.addProposition(tree, 'Some people like chocolate');
      expect(tree.propositions.get(p1.number)?.metadata.isTautology).toBe(false);
    });
  });

  describe('Logic Analysis in Structure', () => {
    it('should maintain contradiction metadata across multiple propositions', () => {
      const tree = engine.initializeSession('Complex logic test');

      engine.addProposition(tree, 'All swans are white');
      engine.addProposition(tree, 'Black swans exist in Australia');
      const p3 = engine.addProposition(tree, 'Some swans are not white');

      // Should detect contradiction with first proposition
      expect(tree.propositions.get(p3.number)?.metadata.isContradiction).toBe(true);
      expect(tree.metadata.contradictionsFound.length).toBeGreaterThan(0);
    });

    it('should handle simpler direct contradictions', () => {
      const tree = engine.initializeSession('Direct contradiction test');

      engine.addProposition(tree, 'Students must pass exams');
      const p2 = engine.addProposition(tree, 'Students cannot pass exams');

      // This creates a direct contradiction
      expect(tree.propositions.get(p2.number)?.metadata.isContradiction).toBe(true);
    });
  });
});
