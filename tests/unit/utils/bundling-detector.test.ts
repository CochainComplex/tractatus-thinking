/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { describe, it, expect } from 'vitest';
import { 
  detectBundling, 
  getPrimaryBundlingAlert,
  hasBundling,
  validateAtomicity,
  BundlingType
} from '../../../src/utils/bundling-detector.js';

describe('BundlingDetector', () => {
  describe('detectBundling', () => {
    it('should detect conjunction bundling with "and"', () => {
      const content = 'APIs must be fast and reliable';
      const alerts = detectBundling(content);
      
      expect(alerts).toHaveLength(1);
      expect(alerts[0].type).toBe('conjunction');
      expect(alerts[0].pattern).toBe(' and ');
      expect(alerts[0].confidence).toBeGreaterThan(0.7);
    });

    it('should detect compound bundling with "because...therefore"', () => {
      const content = 'Because the system is reliable therefore users will trust it';
      const alerts = detectBundling(content);
      
      expect(alerts.some(alert => alert.type === BundlingType.COMPOUND)).toBe(true);
    });

    it('should detect multiple claims', () => {
      const content = 'The system is fast. It also provides good security features.';
      const alerts = detectBundling(content);
      
      expect(alerts.some(alert => alert.type === BundlingType.MULTIPLE_CLAIMS)).toBe(true);
    });

    it('should not flag simple propositions', () => {
      const content = 'Machine learning uses mathematical algorithms';
      const alerts = detectBundling(content);
      
      expect(alerts).toHaveLength(0);
    });

    it('should detect level confusion', () => {
      const content = 'Machine learning involves implementation such as neural networks';
      const alerts = detectBundling(content);
      
      expect(alerts.some(alert => alert.type === BundlingType.LEVEL_CONFUSION)).toBe(true);
    });
  });

  describe('getPrimaryBundlingAlert', () => {
    it('should return highest confidence alert', () => {
      const content = 'APIs must be fast and reliable, which is better than slow systems';
      const alert = getPrimaryBundlingAlert(content);
      
      expect(alert).toBeDefined();
      expect(alert?.confidence).toBeGreaterThan(0);
    });

    it('should return null for clean propositions', () => {
      const content = 'Machine learning creates predictive models';
      const alert = getPrimaryBundlingAlert(content);
      
      expect(alert).toBeNull();
    });
  });

  describe('hasBundling', () => {
    it('should return true for bundled content', () => {
      const content = 'Systems should be fast and secure';
      expect(hasBundling(content)).toBe(true);
    });

    it('should return false for clean content', () => {
      const content = 'Machine learning processes data';
      expect(hasBundling(content)).toBe(false);
    });
  });

  describe('validateAtomicity', () => {
    it('should validate truly atomic propositions', () => {
      const content = 'Temperature is measured in degrees';
      const result = validateAtomicity(content, true);
      
      expect(result.isValid).toBe(true);
      expect(result.warnings).toHaveLength(0);
    });

    it('should throw error for complex propositions marked as atomic', () => {
      const content = 'Temperature is measured in degrees and affects chemical reactions';
      
      expect(() => validateAtomicity(content, true)).toThrow();
    });

    it('should allow complex propositions when not marked atomic', () => {
      const content = 'Systems must balance performance and security concerns';
      const result = validateAtomicity(content, false);
      
      expect(result.isValid).toBe(true);
    });
  });
});