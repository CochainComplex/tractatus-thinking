import { describe, it, expect, beforeEach } from 'vitest';
import { TractusEngine } from '../../src/tractatus/engine.js';
import { WittgensteinError, ErrorCode } from '../../src/types/index.js';

describe('Threshold and Limit Enforcement Tests', () => {
  let engine: TractusEngine;

  beforeEach(() => {
    engine = new TractusEngine();
  });

  describe('Confidence Threshold Enforcement', () => {
    it('should enforce confidence threshold from session options', () => {
      // Create session with high confidence threshold
      const tree = engine.initializeSession('Test topic', {
        confidenceThreshold: 0.8,
      });

      // Add root proposition first (with high confidence)
      engine.addProposition(tree, 'Root proposition', null, { confidence: 0.9 });

      // This should be rejected (below threshold)
      expect(() => {
        engine.addProposition(tree, 'Low confidence proposition', '1', { confidence: 0.5 });
      }).toThrow(WittgensteinError);

      // This should be accepted (above threshold)
      expect(() => {
        engine.addProposition(tree, 'High confidence proposition', '1', { confidence: 0.85 });
      }).not.toThrow();
    });

    it('should use default threshold when not specified', () => {
      // Create session without specifying threshold (should default to 0.3)
      const tree = engine.initializeSession('Test topic');

      engine.addProposition(tree, 'Root proposition');

      // This should be rejected (below default threshold of 0.3)
      expect(() => {
        engine.addProposition(tree, 'Very low confidence', '1', { confidence: 0.1 });
      }).toThrow(WittgensteinError);

      // This should be accepted (above default threshold)
      expect(() => {
        engine.addProposition(tree, 'Acceptable confidence', '1', { confidence: 0.5 });
      }).not.toThrow();
    });
  });

  describe('Depth Limit Enforcement', () => {
    it('should enforce depth limit from session options', () => {
      // Create session with strict depth limit
      const tree = engine.initializeSession('Test topic', {
        maxDepth: 2,
      });

      // Build structure to depth limit
      engine.addProposition(tree, 'Level 1'); // depth 1: "1"
      engine.addProposition(tree, 'Level 2', '1'); // depth 2: "1.1"

      // This should be rejected (would exceed depth limit of 2)
      expect(() => {
        engine.addProposition(tree, 'Level 3 - should fail', '1.1');
      }).toThrow(WittgensteinError);

      // Verify the error is specifically about depth limit
      try {
        engine.addProposition(tree, 'Level 3 - should fail', '1.1');
      } catch (error) {
        expect(error).toBeInstanceOf(WittgensteinError);
        expect((error as WittgensteinError).code).toBe(ErrorCode.DEPTH_LIMIT_EXCEEDED);
      }
    });

    it('should use default depth limit when not specified', () => {
      // Create session without specifying depth limit (should default to 5)
      const tree = engine.initializeSession('Test topic');

      // Build structure to exactly the default limit
      engine.addProposition(tree, 'Level 1'); // depth 1: "1"
      engine.addProposition(tree, 'Level 2', '1'); // depth 2: "1.1"
      engine.addProposition(tree, 'Level 3', '1.1'); // depth 3: "1.11"
      engine.addProposition(tree, 'Level 4', '1.11'); // depth 4: "1.111"
      engine.addProposition(tree, 'Level 5', '1.111'); // depth 5: "1.1111" (at limit)

      // This should fail as it would exceed the default depth limit of 5
      expect(() => {
        engine.addProposition(tree, 'Level 6 - should fail', '1.1111');
      }).toThrow(WittgensteinError);
    });
  });

  describe('Session Options Storage', () => {
    it('should store session options correctly', () => {
      const tree = engine.initializeSession('Test topic', {
        maxDepth: 3,
        confidenceThreshold: 0.7,
        silenceBoundaryStrict: true,
      });

      expect(tree.options.maxDepth).toBe(3);
      expect(tree.options.confidenceThreshold).toBe(0.7);
      expect(tree.options.silenceBoundaryStrict).toBe(true);
    });

    it('should use defaults for unspecified options', () => {
      const tree = engine.initializeSession('Test topic', {
        maxDepth: 4, // Only specify one option
      });

      expect(tree.options.maxDepth).toBe(4); // Specified
      expect(tree.options.confidenceThreshold).toBe(0.3); // Default
      expect(tree.options.silenceBoundaryStrict).toBe(false); // Default
    });
  });
});
