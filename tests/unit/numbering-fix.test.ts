import { describe, it, expect } from 'vitest';
import { NumberingSystem } from '../../src/utils/numbering-system.js';

describe('NumberingSystem - Critical Numbering Bug Fix', () => {
  const ns = new NumberingSystem();

  it('should generate correct children for root proposition 1', () => {
    expect(ns.generateChildNumber('1', 0)).toBe('1.1');
    expect(ns.generateChildNumber('1', 1)).toBe('1.2');
    expect(ns.generateChildNumber('1', 2)).toBe('1.3');
  });

  it('should generate correct children for root proposition 2 (CRITICAL BUG FIX)', () => {
    // This was the critical bug: was generating '21', '22' instead of '2.1', '2.2'
    expect(ns.generateChildNumber('2', 0)).toBe('2.1');
    expect(ns.generateChildNumber('2', 1)).toBe('2.2');
    expect(ns.generateChildNumber('2', 2)).toBe('2.3');
  });

  it('should generate correct children for root proposition 3', () => {
    expect(ns.generateChildNumber('3', 0)).toBe('3.1');
    expect(ns.generateChildNumber('3', 1)).toBe('3.2');
  });

  it('should generate correct children for nested propositions', () => {
    expect(ns.generateChildNumber('1.1', 0)).toBe('1.11');
    expect(ns.generateChildNumber('1.1', 1)).toBe('1.12');
    expect(ns.generateChildNumber('2.1', 0)).toBe('2.11');
    expect(ns.generateChildNumber('2.1', 1)).toBe('2.12');
  });

  it('should generate correct children for deeply nested propositions', () => {
    expect(ns.generateChildNumber('1.11', 0)).toBe('1.111');
    expect(ns.generateChildNumber('1.11', 1)).toBe('1.112');
    expect(ns.generateChildNumber('2.11', 0)).toBe('2.111');
  });
});
