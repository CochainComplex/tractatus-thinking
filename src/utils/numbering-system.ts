export class NumberingSystem {
  /**
   * Generate child proposition number following Tractatus format
   * 1 -> 1.1, 1.2, 1.3, etc.
   * 1.1 -> 1.11, 1.12, 1.13, etc.
   * 1.11 -> 1.111, 1.112, 1.113, etc.
   */
  generateChildNumber(parentNumber: string, childIndex: number): string {
    const childSuffix = childIndex + 1; // 1-based indexing

    // Root level propositions (1, 2, 3, etc.) get dot notation
    if (/^\d+$/.test(parentNumber)) {
      return `${parentNumber}.${childSuffix}`;
    }

    // Nested propositions append the child index directly
    return `${parentNumber}${childSuffix}`;
  }

  /**
   * Get parent number from child number
   * 1.11 -> 1.1
   * 1.1 -> 1
   * 1 -> null
   */
  getParentNumber(number: string): string | null {
    if (number === '1' || number === '2' || number === '3') {
      return null; // Root propositions have no parent
    }

    const dotIndex = number.lastIndexOf('.');
    if (dotIndex === -1) {
      // Single digit like '2' -> no parent in this context
      return null;
    }

    if (dotIndex === 1 && number.length > 3) {
      // Something like '1.11' -> '1.1'
      return number.substring(0, number.length - 1);
    } else if (dotIndex === 1 && number.length === 3) {
      // Something like '1.1' -> '1'
      return number.substring(0, dotIndex);
    }

    // For more complex cases, remove last digit
    return number.substring(0, number.length - 1);
  }

  /**
   * Get all sibling numbers for a given proposition
   */
  getSiblings(number: string, allNumbers: string[]): string[] {
    const parent = this.getParentNumber(number);

    if (parent === null) {
      // Root level siblings
      return allNumbers.filter(n => /^\d$/.test(n) && n !== number);
    }

    // Find siblings with same parent
    const parentPrefix = parent + (parent.includes('.') ? '' : '.');
    return allNumbers.filter(
      n => n !== number && n.startsWith(parentPrefix) && this.getParentNumber(n) === parent
    );
  }

  /**
   * Get level/depth of proposition
   * 1 -> 1
   * 1.1 -> 2
   * 1.11 -> 3
   */
  getLevel(number: string): number {
    if (/^\d$/.test(number)) {
      return 1; // Root level (1, 2, 3...)
    }

    if (!number.includes('.')) {
      return 1; // Also root level for multi-digit roots
    }

    // Count the logical nesting depth by examining the structure
    // 1.1 → level 2 (child of 1)
    // 1.11 → level 3 (child of 1.1)
    // 1.111 → level 4 (child of 1.11)

    // Each additional digit after the first decimal represents one more level
    const dotIndex = number.indexOf('.');
    if (dotIndex === -1) return 1;

    const afterDot = number.substring(dotIndex + 1);
    return 1 + afterDot.length; // 1 (root) + depth from decimal part
  }
}
