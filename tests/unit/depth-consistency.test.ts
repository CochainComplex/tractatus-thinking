import { describe, it, expect } from 'vitest';
import { TractusEngine } from '../../src/tractatus/engine.js';
import { NumberingSystem } from '../../src/utils/numbering-system.js';
import { getPropositionDepth } from '../../src/utils/validation.js';

describe('Depth Calculation Consistency', () => {
  it('should have consistent depth calculations across all methods', () => {
    const engine = new TractusEngine();
    const numberingSystem = new NumberingSystem();

    const testNumbers = ['1', '1.1', '1.11', '1.111', '1.1111'];

    testNumbers.forEach(number => {
      const engineLevel = numberingSystem.getLevel(number);
      const validationLevel = getPropositionDepth(number);

      expect(engineLevel).toBe(validationLevel);
    });
  });

  it('should show actual tree depth calculation', () => {
    const engine = new TractusEngine();
    const tree = engine.initializeSession('Depth test');

    const p1 = engine.addProposition(tree, 'Level 1');
    const p2 = engine.addProposition(tree, 'Level 2', '1');
    const p3 = engine.addProposition(tree, 'Level 3', '1.1');

    // Test that metadata is consistent with proposition levels
    const actualMaxDepth = Math.max(...Array.from(tree.propositions.values()).map(p => p.level));
    expect(tree.metadata.maxDepth).toBe(actualMaxDepth);
  });
});
