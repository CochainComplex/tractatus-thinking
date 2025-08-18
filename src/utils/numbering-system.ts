export enum NumberingMode {
  TRACTATUS = 'tractatus', // Classic Wittgenstein: 1, 1.1, 1.11
  HIERARCHICAL = 'hierarchical', // Standard outline: 1, 1.1, 1.1.1
  SEMANTIC = 'semantic', // Meaningful IDs: concept.aspect.detail
  HYBRID = 'hybrid', // Mix based on context
}

export class NumberingSystem {
  private mode: NumberingMode;
  private customSeparator: string;

  constructor(mode: NumberingMode = NumberingMode.TRACTATUS, separator: string = '.') {
    this.mode = mode;
    this.customSeparator = separator;
  }

  /**
   * Generate child proposition number following configured format.
   *
   * Tractatus mode (default):
   * 1 -> 1.1, 1.2, 1.3, etc.
   * 1.1 -> 1.11, 1.12, 1.13, etc.
   * 1.11 -> 1.111, 1.112, 1.113, etc.
   *
   * Hierarchical mode:
   * 1 -> 1.1, 1.2, 1.3
   * 1.1 -> 1.1.1, 1.1.2, 1.1.3
   *
   * Semantic mode:
   * concept -> concept.aspect1, concept.aspect2
   * concept.aspect1 -> concept.aspect1.detail1
   */
  generateChildNumber(parentNumber: string, childIndex: number): string {
    const childSuffix = childIndex + 1; // 1-based indexing

    switch (this.mode) {
      case NumberingMode.TRACTATUS:
        // Classic Wittgenstein format
        if (/^\d+$/.test(parentNumber)) {
          return `${parentNumber}.${childSuffix}`;
        }
        // Nested propositions append the child index directly
        return `${parentNumber}${childSuffix}`;

      case NumberingMode.HIERARCHICAL:
        // Standard outline format with dots
        return `${parentNumber}${this.customSeparator}${childSuffix}`;

      case NumberingMode.SEMANTIC:
        // Allow meaningful segment names
        return `${parentNumber}${this.customSeparator}sub${childSuffix}`;

      case NumberingMode.HYBRID: {
        // Use Tractatus for first 3 levels, then hierarchical
        const depth = this.getLevel(parentNumber);
        if (depth <= 2) {
          // Use Tractatus style
          if (/^\d+$/.test(parentNumber)) {
            return `${parentNumber}.${childSuffix}`;
          }
          return `${parentNumber}${childSuffix}`;
        } else {
          // Switch to hierarchical for deeper levels
          return `${parentNumber}${this.customSeparator}${childSuffix}`;
        }
      }

      default:
        // Fallback to Tractatus
        if (/^\d+$/.test(parentNumber)) {
          return `${parentNumber}.${childSuffix}`;
        }
        return `${parentNumber}${childSuffix}`;
    }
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
   * Get level/depth of proposition based on numbering mode.
   *
   * Tractatus: 1 -> 1, 1.1 -> 2, 1.11 -> 3
   * Hierarchical: 1 -> 1, 1.1 -> 2, 1.1.1 -> 3
   * Semantic: concept -> 1, concept.aspect -> 2
   */
  getLevel(number: string): number {
    switch (this.mode) {
      case NumberingMode.TRACTATUS: {
        if (/^\d+$/.test(number)) {
          return 1; // Root level (1, 2, 3...)
        }
        if (!number.includes('.')) {
          return 1; // Also root level for multi-digit roots
        }
        // Each additional digit after the first decimal represents one more level
        const dotIndex = number.indexOf('.');
        if (dotIndex === -1) return 1;
        const afterDot = number.substring(dotIndex + 1);
        return 1 + afterDot.length; // 1 (root) + depth from decimal part
      }

      case NumberingMode.HIERARCHICAL:
      case NumberingMode.SEMANTIC: {
        // Count separators
        const separators = number.split(this.customSeparator).length;
        return separators;
      }

      case NumberingMode.HYBRID: {
        // Detect which mode was used based on pattern
        if (/^\d+$/.test(number)) {
          return 1;
        }
        if (/^\d+\.\d+$/.test(number)) {
          return 2;
        }
        if (/^\d+\.\d{2,}$/.test(number)) {
          // Tractatus style for early levels
          const hybridDotIndex = number.indexOf('.');
          const hybridAfterDot = number.substring(hybridDotIndex + 1);
          return 1 + hybridAfterDot.length;
        }
        // Hierarchical for deeper levels
        return number.split(this.customSeparator).length;
      }

      default:
        return 1;
    }
  }

  /**
   * Validate a proposition number format based on current mode.
   *
   * @param number - The proposition number to validate
   * @returns true if valid for current mode
   */
  isValidNumber(number: string): boolean {
    switch (this.mode) {
      case NumberingMode.TRACTATUS:
        // Must be digits and at most one dot
        return /^\d+(\.\d+)?$/.test(number);

      case NumberingMode.HIERARCHICAL: {
        // Digits separated by separator
        const pattern = new RegExp(`^\\d+(\\${this.customSeparator}\\d+)*$`);
        return pattern.test(number);
      }

      case NumberingMode.SEMANTIC: {
        // Allow alphanumeric segments
        const semanticPattern = new RegExp(
          `^[a-zA-Z0-9]+(\\${this.customSeparator}[a-zA-Z0-9]+)*$`
        );
        return semanticPattern.test(number);
      }

      case NumberingMode.HYBRID:
        // Accept multiple formats
        return (
          this.isValidNumber(number) ||
          /^\d+(\.\d+)?$/.test(number) ||
          new RegExp(`^\\d+(\\${this.customSeparator}\\d+)*$`).test(number)
        );

      default:
        return false;
    }
  }

  /**
   * Convert between numbering modes.
   *
   * @param number - Proposition number in current format
   * @param targetMode - Target numbering mode
   * @returns Converted number or null if conversion not possible
   */
  convertToMode(number: string, targetMode: NumberingMode): string | null {
    if (this.mode === targetMode) return number;

    const pathSegments = this.getPathSegments(number);

    if (!pathSegments) return null;

    switch (targetMode) {
      case NumberingMode.TRACTATUS: {
        // Convert to Tractatus format
        if (pathSegments.length === 1) {
          return pathSegments[0] ?? null;
        }
        let result = pathSegments[0] + '.';
        for (let i = 1; i < pathSegments.length; i++) {
          result += pathSegments[i];
        }
        return result;
      }

      case NumberingMode.HIERARCHICAL:
        // Convert to hierarchical format
        return pathSegments.join('.');

      case NumberingMode.SEMANTIC:
        // Convert to semantic (best effort)
        return pathSegments.map((seg, i) => (i === 0 ? `concept${seg}` : `sub${seg}`)).join('.');

      default:
        return null;
    }
  }

  /**
   * Extract path segments from a proposition number.
   *
   * @param number - The proposition number
   * @returns Array of segments or null if invalid
   */
  private getPathSegments(number: string): string[] | null {
    switch (this.mode) {
      case NumberingMode.TRACTATUS:
        if (/^\d+$/.test(number)) {
          return [number];
        }
        if (/^\d+\.\d+$/.test(number)) {
          const [root, rest] = number.split('.');
          return [root ?? '', ...(rest !== undefined && rest !== '' ? rest.split('') : [])];
        }
        return null;

      case NumberingMode.HIERARCHICAL:
      case NumberingMode.SEMANTIC:
        return number.split(this.customSeparator);

      case NumberingMode.HYBRID:
        // Try to parse based on detected format
        if (/^\d+\.\d+$/.test(number) || /^\d+$/.test(number)) {
          return this.getPathSegments(number); // Recursive with Tractatus logic
        }
        return number.split(this.customSeparator);

      default:
        return null;
    }
  }

  /**
   * Get the current numbering mode.
   */
  getMode(): NumberingMode {
    return this.mode;
  }

  /**
   * Switch to a different numbering mode.
   *
   * @param newMode - The new numbering mode
   * @param separator - Optional custom separator
   */
  setMode(newMode: NumberingMode, separator?: string): void {
    this.mode = newMode;
    if (separator !== undefined) {
      this.customSeparator = separator;
    }
  }
}
