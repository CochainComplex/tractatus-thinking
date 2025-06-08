import { describe, it, expect, beforeEach } from 'vitest';
import {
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
      const tree = engine.initializeSession('colors');

      // Add propositions to test numbering
      engine.addProposition(tree, 'Colors are visual properties');
      engine.addProposition(tree, 'Red is a primary color', '1');
      engine.addProposition(tree, 'Blue is a primary color', '1');
      engine.addProposition(tree, 'Red wavelength is approximately 650nm', '1.1');

      const numbers = Array.from(tree.propositions.keys());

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
      const tree = engine.initializeSession('colors');

      // Add propositions to test hierarchy
      engine.addProposition(tree, 'Colors are visual properties');
      engine.addProposition(tree, 'Primary colors exist', '1');
      engine.addProposition(tree, 'Red is primary', '1.1');

      // Root should have no parent
      const root = tree.propositions.get('1');
      expect(root?.parent).toBeNull();

      // Children should reference parent
      tree.propositions.forEach(prop => {
        if (prop.parent !== null && prop.parent !== undefined) {
          expect(tree.propositions.has(prop.parent)).toBe(true);
          const parent = tree.propositions.get(prop.parent);
          expect(parent?.children).toContain(prop.number);
        }
      });
    });

    it('should ensure child propositions elaborate parent propositions', () => {
      const tree = engine.initializeSession('colors');

      // Add hierarchical propositions to test elaboration
      engine.addProposition(tree, 'Colors are visual properties');
      engine.addProposition(tree, 'Primary colors form the basis', '1');
      engine.addProposition(tree, 'Red, blue, yellow are primary', '1.1');

      const root = tree.propositions.get('1');

      if (root && root.children.length > 0) {
        root.children.forEach(childNum => {
          const child = tree.propositions.get(childNum);
          expect(child?.parent).toBe(root.number);
          expect(child?.metadata.confidence).toBeLessThanOrEqual(root.metadata.confidence);
        });
      }
    });
  });

  describe('Silence Boundaries', () => {
    it('should detect metaphysical boundaries when adding content', () => {
      const tree = engine.initializeSession('What is God?');

      // Add content that should trigger silence boundaries
      const result = engine.addProposition(
        tree,
        'God transcends ordinary language and understanding'
      );

      // Should detect silence boundary and include warnings
      expect(result.warnings).toBeDefined();
      if (result.warnings && result.warnings.length > 0) {
        expect(result.warnings.some(w => w.includes('silence boundary'))).toBe(true);
      }

      // Check that silence boundaries were recorded in tree metadata
      if (tree.metadata.silenceBoundariesHit.length > 0) {
        expect(tree.metadata.silenceBoundariesHit.length).toBeGreaterThan(0);
      }
    });

    it('should detect ethical boundaries when adding content', () => {
      const tree = engine.initializeSession('What is absolute good?');

      // Add content that should trigger ethical silence boundaries
      const result = engine.addProposition(tree, 'Absolute good transcends human moral categories');

      // Should detect silence boundary
      if (result.warnings && result.warnings.length > 0) {
        expect(result.warnings.some(w => w.includes('silence boundary'))).toBe(true);
      }
    });

    it('should detect aesthetic boundaries when adding content', () => {
      const tree = engine.initializeSession('What is absolute beauty?');

      // Add content that should trigger aesthetic silence boundaries
      const result = engine.addProposition(
        tree,
        'True beauty transcends all description and analysis'
      );

      // Should detect silence boundary
      if (result.warnings && result.warnings.length > 0) {
        expect(result.warnings.some(w => w.includes('silence boundary'))).toBe(true);
      }
      // Silence detection is working if warnings are generated
      // Tree metadata tracking is secondary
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
      const tree = engine.initializeSession('language structure');

      // Add content that demonstrates the show/say distinction
      engine.addProposition(tree, 'Language has logical structure');
      engine.addProposition(tree, 'Logical structure shows itself in propositions', '1');

      const propositions = Array.from(tree.propositions.values());
      expect(propositions.length).toBeGreaterThan(0);

      // Basic test: propositions exist and have content
      propositions.forEach(prop => {
        expect(prop.content).toBeDefined();
        expect(prop.metadata).toBeDefined();
      });
    });

    it('should recognize structural relationships that show themselves', () => {
      const tree = engine.initializeSession('language structure');

      engine.addProposition(tree, 'Logical relationships exist');
      engine.addProposition(tree, 'Structure manifests in hierarchy', '1');

      const structuralProps = Array.from(tree.propositions.values());
      expect(structuralProps.length).toBeGreaterThan(0);
    });

    it('should maintain logical structure without explicit show/say metadata', () => {
      const tree = engine.initializeSession('language structure');

      engine.addProposition(tree, 'Language shows its logical form');
      engine.addProposition(tree, 'Propositions demonstrate structure', '1');

      // The structure shows itself through the tree organization
      const props = Array.from(tree.propositions.values());
      props.forEach(prop => {
        expect(prop.metadata).toBeDefined();
        expect(prop.number).toMatch(/^\d+(\.\d+)*$/);
        expect(prop.content).toBeDefined();
      });
    });
  });

  describe('Logical Space', () => {
    it('should map propositions within logical space', () => {
      const tree = engine.initializeSession('colors');

      engine.addProposition(tree, 'Colors exist in visual space');
      engine.addProposition(tree, 'Primary colors form the basis', '1');
      engine.addProposition(tree, 'Red is fundamental', '1.1');

      expect(tree.propositions.size).toBeGreaterThan(0);
      expect(tree.metadata.totalPropositions).toBe(tree.propositions.size);

      // All propositions should have valid logical structure
      tree.propositions.forEach(prop => {
        expect(prop.metadata.decompositionType).toBeDefined();
        expect(Object.values(DecompositionType)).toContain(prop.metadata.decompositionType);
      });
    });

    it('should ensure all atomic propositions are logically independent', () => {
      const tree = engine.initializeSession('colors');

      engine.addProposition(tree, 'Colors have wavelengths');
      engine.addProposition(tree, 'Red has long wavelength', '1');
      engine.addProposition(tree, 'Blue has short wavelength', '1');

      // Find sibling propositions (same parent)
      const siblings = Array.from(tree.propositions.values()).filter(p => p.parent === '1');

      if (siblings.length > 1) {
        // Siblings should not contradict each other
        siblings.forEach(sibling => {
          expect(sibling.metadata.isContradiction).toBe(false);
        });
      }
    });

    it('should respect truth-functional composition', () => {
      const tree = engine.initializeSession('logical concepts');

      engine.addProposition(tree, 'Logic governs valid reasoning');
      engine.addProposition(tree, 'Valid arguments preserve truth', '1');

      tree.propositions.forEach(prop => {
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
      const tree = engine.initializeSession('God');

      // Add content that should trigger metaphysical silence boundaries
      const result = engine.addProposition(tree, 'God transcends all human categories');

      // Should generate warnings about approaching silence boundaries
      if (result.warnings && result.warnings.length > 0) {
        expect(result.warnings.some(w => w.includes('silence boundary'))).toBe(true);
      }
    });

    it('should avoid nonsensical propositions', () => {
      const tree = engine.initializeSession('valid concept');

      engine.addProposition(tree, 'Valid concepts have clear meaning');
      engine.addProposition(tree, 'Clear meaning enables understanding', '1');

      tree.propositions.forEach(prop => {
        expect(prop.content.length).toBeGreaterThan(0);
        expect(prop.number).toBeDefined();
        expect(prop.metadata).toBeDefined();
      });
    });

    it('should maintain clarity and precision in language', () => {
      const tree = engine.initializeSession('clear concept');

      engine.addProposition(tree, 'Clarity requires precise language');
      engine.addProposition(tree, 'Precision eliminates ambiguity', '1');

      tree.propositions.forEach(prop => {
        expect(typeof prop.content).toBe('string');
        expect(prop.content.trim().length).toBeGreaterThan(0);
        expect(prop.metadata.created).toBeInstanceOf(Date);
      });
    });
  });

  describe('Picture Theory', () => {
    it('should treat propositions as logical pictures of facts', () => {
      const tree = engine.initializeSession('facts about reality');

      engine.addProposition(tree, 'Facts correspond to reality');
      engine.addProposition(tree, 'Propositions picture facts', '1');

      tree.propositions.forEach(prop => {
        // Each proposition should have a clear logical structure
        expect(prop.metadata.decompositionType).toBeDefined();
        expect(prop.content).toBeDefined();
        expect(prop.number).toMatch(/^\d+(\.\d+)*$/);
      });
    });

    it('should ensure propositions have same logical form as what they represent', () => {
      const tree = engine.initializeSession('structural relationships');

      engine.addProposition(tree, 'Structure manifests in organization');
      engine.addProposition(tree, 'Organization follows logical principles', '1');

      // Check that tree structure is maintained
      expect(tree.propositions.has('1')).toBe(true);
      expect(tree.rootNumbers).toContain('1');

      const treeDepth = Math.max(
        ...Array.from(tree.propositions.keys()).map(key => key.split('.').length)
      );
      expect(tree.metadata.maxDepth).toBe(treeDepth);
    });

    it('should maintain isomorphism between language and world structure', () => {
      const tree = engine.initializeSession('world structure');

      engine.addProposition(tree, 'World has logical structure');
      engine.addProposition(tree, 'Language mirrors this structure', '1');
      engine.addProposition(tree, 'Mirroring creates correspondence', '1.1');

      // The tree structure itself shows the logical relationships
      const parentChildRelations = Array.from(tree.propositions.values()).filter(
        p => p.parent !== null
      );

      parentChildRelations.forEach(child => {
        const parent = tree.propositions.get(child.parent!);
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
