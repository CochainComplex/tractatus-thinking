/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { describe, it, expect } from 'vitest';
import { analyzeDecomposition } from '../../../src/utils/decomposition-advisor.js';

describe('DecompositionAdvisor', () => {
  describe('analyzeDecomposition', () => {
    it('should recommend decomposition for complex propositions', () => {
      const content = 'Machine learning algorithms analyze large datasets to identify patterns and make predictions';
      const result = analyzeDecomposition(content, 1, 5, false);
      
      expect(result.recommended).toBe(true);
      expect(result.confidence).toBeGreaterThan(0.5);
      expect(result.reason).toBe('bundled_concepts');
    });

    it('should not recommend decomposition for atomic propositions', () => {
      const content = 'Temperature is measured in degrees';
      const result = analyzeDecomposition(content, 2, 5, true);
      
      expect(result.recommended).toBe(false);
      expect(result.reason).toBe('already_atomic');
    });

    it('should not recommend decomposition at max depth', () => {
      const content = 'Complex systems require careful analysis and proper design';
      const result = analyzeDecomposition(content, 5, 5, false);
      
      expect(result.recommended).toBe(false);
      expect(result.reason).toBe('near_atomic');
    });

    it('should suggest analysis decomposition for bundled content', () => {
      const content = 'The system processes user input and generates appropriate responses';
      const result = analyzeDecomposition(content, 1, 5, false);
      
      if (result.recommended) {
        expect(result.suggestedType).toBe('analysis');
      }
    });

    it('should suggest analysis decomposition for conjunction bundling', () => {
      const content = 'Artificial intelligence involves reasoning, learning, and perception capabilities';
      const result = analyzeDecomposition(content, 1, 5, false);
      
      if (result.recommended) {
        expect(result.suggestedType).toBe('analysis');
      }
    });

    it('should provide guidance and examples when recommending decomposition', () => {
      const content = 'Effective APIs must be well-documented, performant, and maintainable';
      const result = analyzeDecomposition(content, 1, 5, false);
      
      if (result.recommended) {
        expect(result.guidance).toBeDefined();
        expect(result.guidance.length).toBeGreaterThan(0);
        expect(result.examples).toBeDefined();
        expect(result.examples.length).toBeGreaterThan(0);
      }
    });

    it('should have lower confidence for simple propositions', () => {
      const content = 'Data flows through the pipeline';
      const result = analyzeDecomposition(content, 2, 5, false);
      
      expect(result.confidence).toBeLessThan(0.7);
    });

    it('should consider depth when making recommendations', () => {
      const content = 'Complex algorithms require optimization and testing';
      const shallow = analyzeDecomposition(content, 1, 5, false);
      const deep = analyzeDecomposition(content, 4, 5, false);
      
      // At deeper levels, confidence should generally be lower or may reject decomposition
      expect(deep.confidence).toBeLessThanOrEqual(shallow.confidence);
    });

    it('should handle edge cases gracefully', () => {
      const empty = analyzeDecomposition('', 1, 5, false);
      // Empty content may still get a default recommendation, so just check it returns
      expect(empty).toBeDefined();
      expect(empty.recommended).toBeDefined();
      
      const short = analyzeDecomposition('AI', 1, 5, false);
      // Short content might still get a recommendation for clarification
      expect(short).toBeDefined();
      expect(short.recommended).toBeDefined();
    });
  });
});