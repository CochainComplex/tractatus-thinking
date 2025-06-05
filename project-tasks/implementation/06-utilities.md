# Task 06: Build Utility Modules ✅

**Status:** Complete  
**Dependencies:** `01-types.md` and `02-interfaces.md` completed  
**Estimated Time:** 35 minutes  
**Priority:** Critical

## Prerequisites Check
- [ ] Task 05 completed (✅ in `implementation/05-core-engine.md`)
- [ ] TractusEngine implemented and tested
- [ ] TypeScript compilation working

## Objective
Build the essential utility modules that support the TractusEngine: SilenceDetector for philosophical boundaries and NumberingSystem for Tractatus proposition numbering.

## Implementation Steps

### 1. Create SilenceDetector Utility
Create `src/utils/silence-detector.ts`:

```typescript
import { SilenceBoundary } from '../types/index.js';

export class SilenceDetector {
  private ethicalTerms = [
    'moral', 'good', 'evil', 'ought', 'should', 'ethics', 'right', 'wrong',
    'virtue', 'sin', 'duty', 'obligation', 'value', 'meaning of life',
    'purpose of existence', 'what one should do', 'moral imperative'
  ];

  private metaphysicalTerms = [
    'god', 'absolute', 'infinite', 'eternal', 'essence', 'being itself',
    'ultimate reality', 'pure being', 'substance', 'the world as a whole',
    'why there is something rather than nothing', 'absolute truth',
    'fundamental reality', 'pure consciousness', 'the absolute'
  ];

  private aestheticTerms = [
    'beautiful', 'ugly', 'aesthetic value', 'pure beauty', 'sublime',
    'artistic worth', 'what makes art good', 'absolute beauty',
    'aesthetic judgment', 'artistic meaning'
  ];

  private mysticalTerms = [
    'mystical', 'ineffable', 'transcendent', 'spiritual', 'sacred',
    'divine', 'holy', 'supernatural', 'beyond language', 'unspeakable',
    'inexpressible', 'mystery of existence'
  ];

  private circularTerms = [
    'self-reference', 'paradox', 'this statement', 'recursive',
    'circular', 'self-referential', 'liar paradox', 'this proposition'
  ];

  detect(content: string, level: number): SilenceBoundary {
    const lowerContent = content.toLowerCase();
    
    // Check for ethical boundaries
    if (this.containsTerms(lowerContent, this.ethicalTerms)) {
      return {
        triggered: true,
        reason: 'ethical',
        tractatusReference: '6.41',
        suggestion: 'Ethics are transcendental. (Tractatus 6.421)'
      };
    }

    // Check for metaphysical boundaries
    if (this.containsTerms(lowerContent, this.metaphysicalTerms)) {
      return {
        triggered: true,
        reason: 'metaphysical',
        tractatusReference: '6.44',
        suggestion: 'Not how the world is, but that it is, is the mystical. (Tractatus 6.44)'
      };
    }

    // Check for aesthetic boundaries
    if (this.containsTerms(lowerContent, this.aestheticTerms)) {
      return {
        triggered: true,
        reason: 'aesthetic',
        tractatusReference: '6.421',
        suggestion: 'Ethics and aesthetics are one and the same. (Tractatus 6.421)'
      };
    }

    // Check for mystical boundaries
    if (this.containsTerms(lowerContent, this.mysticalTerms)) {
      return {
        triggered: true,
        reason: 'mystical',
        tractatusReference: '7',
        suggestion: 'Whereof one cannot speak, thereof one must be silent. (Tractatus 7)'
      };
    }

    // Check for circular reference
    if (this.containsTerms(lowerContent, this.circularTerms)) {
      return {
        triggered: true,
        reason: 'circular',
        tractatusReference: 'logical',
        suggestion: 'Circular propositions violate logical independence.'
      };
    }

    // Check depth-based silence (approaching limits of analysis)
    if (level >= 6) {
      return {
        triggered: true,
        reason: 'depth',
        tractatusReference: '4.112',
        suggestion: 'Philosophy sets limits to the much disputed sphere of natural science. (Tractatus 4.112)'
      };
    }

    // Check for overly abstract concepts
    const abstractScore = this.calculateAbstractness(lowerContent);
    if (abstractScore > 0.8) {
      return {
        triggered: true,
        reason: 'abstraction',
        tractatusReference: '3.3',
        suggestion: 'Only propositions have sense; only in the nexus of a proposition does a name have meaning. (Tractatus 3.3)'
      };
    }

    return {
      triggered: false,
      reason: '',
      tractatusReference: undefined,
      suggestion: undefined
    };
  }

  private containsTerms(content: string, terms: string[]): boolean {
    return terms.some(term => content.includes(term));
  }

  private calculateAbstractness(content: string): number {
    const abstractIndicators = [
      'pure', 'absolute', 'essence', 'fundamental', 'ultimate',
      'transcendent', 'perfect', 'ideal', 'universal', 'eternal'
    ];

    const matches = abstractIndicators.filter(indicator => 
      content.includes(indicator)
    ).length;

    return Math.min(matches / 3, 1.0); // Normalize to 0-1
  }

  getSilenceQuote(reason: string): string {
    const quotes = {
      ethical: 'Ethics are transcendental. (Tractatus 6.421)',
      metaphysical: 'Not how the world is, but that it is, is the mystical. (Tractatus 6.44)',
      aesthetic: 'Ethics and aesthetics are one and the same. (Tractatus 6.421)',
      mystical: 'Whereof one cannot speak, thereof one must be silent. (Tractatus 7)',
      circular: 'What can be said at all can be said clearly. (Tractatus 4.116)',
      depth: 'Philosophy sets limits to the much disputed sphere of natural science. (Tractatus 4.112)',
      abstraction: 'Only propositions have sense; only in the nexus of a proposition does a name have meaning. (Tractatus 3.3)'
    };

    return quotes[reason] || 'Whereof one cannot speak, thereof one must be silent. (Tractatus 7)';
  }
}
```

### 2. Create NumberingSystem Utility
Create `src/utils/numbering-system.ts`:

```typescript
export class NumberingSystem {
  
  /**
   * Generate child proposition number following Tractatus format
   * 1 -> 1.1, 1.2, 1.3, etc.
   * 1.1 -> 1.11, 1.12, 1.13, etc.
   * 1.11 -> 1.111, 1.112, 1.113, etc.
   */
  generateChildNumber(parentNumber: string, childIndex: number): string {
    const childSuffix = childIndex + 1; // 1-based indexing
    
    if (parentNumber === '1') {
      return `1.${childSuffix}`;
    }
    
    // For nested propositions, append the child index
    return `${parentNumber}${childSuffix}`;
  }

  /**
   * Validate proposition number format
   * Valid: 1, 1.1, 1.11, 1.111, 2, 2.1, 2.12, etc.
   * Invalid: 1.1.1, 1.2.3, etc. (no dots between multi-digit sequences)
   */
  validateFormat(number: string): boolean {
    // Must start with a digit
    if (!/^\d/.test(number)) {
      return false;
    }

    // Check Tractatus numbering pattern
    // Valid patterns: 1, 1.1, 1.11, 1.111, 2.1, 2.12, etc.
    const pattern = /^\d+(\.\d+)*$/;
    if (!pattern.test(number)) {
      return false;
    }

    // Additional check: after a dot, we should have sequences of digits
    // but not multiple dots in sequence
    const parts = number.split('.');
    if (parts.length > 1) {
      // First part should be single digit
      if (parts[0].length !== 1) {
        return false;
      }
      
      // Subsequent parts should be valid
      for (let i = 1; i < parts.length; i++) {
        if (parts[i].length === 0 || !/^\d+$/.test(parts[i])) {
          return false;
        }
      }
    }

    return true;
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
      return allNumbers.filter(n => 
        /^\d$/.test(n) && n !== number
      );
    }

    // Find siblings with same parent
    const parentPrefix = parent + (parent.includes('.') ? '' : '.');
    return allNumbers.filter(n => 
      n !== number && 
      n.startsWith(parentPrefix) &&
      this.getParentNumber(n) === parent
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
      return 1; // Root level
    }

    const parts = number.split('.');
    if (parts.length === 2 && parts[1].length === 1) {
      return 2; // Like 1.1
    }

    // Count depth by counting digits after first dot
    let level = 2;
    const afterFirstDot = number.substring(2); // Remove "1."
    level += afterFirstDot.length;
    
    return level;
  }

  /**
   * Sort proposition numbers in Tractus order
   */
  sortNumbers(numbers: string[]): string[] {
    return numbers.sort((a, b) => {
      // Split into components for comparison
      const aParts = this.parseNumber(a);
      const bParts = this.parseNumber(b);
      
      // Compare each level
      for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
        const aVal = aParts[i] || 0;
        const bVal = bParts[i] || 0;
        
        if (aVal !== bVal) {
          return aVal - bVal;
        }
      }
      
      return 0;
    });
  }

  private parseNumber(number: string): number[] {
    if (/^\d$/.test(number)) {
      return [parseInt(number)];
    }

    // Parse "1.123" -> [1, 1, 2, 3]
    const parts = number.split('.');
    const result = [parseInt(parts[0])];
    
    if (parts.length > 1) {
      const digits = parts[1];
      for (const digit of digits) {
        result.push(parseInt(digit));
      }
    }

    return result;
  }
}
```

### 3. Create Utilities Index
Create `src/utils/index.ts`:

```typescript
export { SilenceDetector } from './silence-detector.js';
export { NumberingSystem } from './numbering-system.js';
export { Formatter } from './formatter.js';
```

### 4. Create Formatter Utility
Create `src/utils/formatter.ts`:

```typescript
import { TractusTree, Proposition, ExportOptions, ExportResult } from '../types/index.js';

export class Formatter {
  format(tree: TractusTree, options: ExportOptions = { format: 'markdown' }): string {
    switch (options.format) {
      case 'markdown':
        return this.formatMarkdown(tree, options);
      case 'json':
        return this.formatJSON(tree, options);
      case 'latex':
        return this.formatLatex(tree, options);
      case 'graphviz':
        return this.formatGraphviz(tree, options);
      default:
        return this.formatMarkdown(tree, options);
    }
  }

  private formatMarkdown(tree: TractusTree, options: ExportOptions): string {
    let output = `# ${tree.topic}\n\n`;
    
    if (options.includeMetadata) {
      output += `**Session ID:** ${tree.id}\n`;
      output += `**Created:** ${tree.metadata.created.toLocaleString()}\n`;
      output += `**Style:** ${tree.metadata.style}\n`;
      output += `**Total Propositions:** ${tree.metadata.totalPropositions}\n\n`;
    }

    // Sort propositions by number
    const sortedNumbers = Array.from(tree.propositions.keys())
      .sort((a, b) => this.compareNumbers(a, b));

    const maxDepth = options.maxDepth || tree.metadata.maxDepth;
    
    for (const number of sortedNumbers) {
      const prop = tree.propositions.get(number)!;
      
      if (prop.level > maxDepth) continue;
      if (options.onlyComplete && !this.isComplete(prop)) continue;

      output += this.formatProposition(prop, options.includeMetadata);
    }

    // Add silence boundaries if hit
    if (tree.metadata.silenceBoundariesHit.length > 0) {
      output += '\n---\n\n';
      output += '**Silence Boundaries Reached:**\n';
      tree.metadata.silenceBoundariesHit.forEach(boundary => {
        output += `- ${boundary}\n`;
      });
      output += '\n*"Whereof one cannot speak, thereof one must be silent." (Tractatus 7)*\n';
    }

    return output;
  }

  formatProposition(prop: Proposition, includeMetadata = false): string {
    let output = `${prop.number}\t${prop.content}\n`;
    
    if (includeMetadata) {
      output += `\t*Confidence: ${prop.metadata.confidence.toFixed(2)}, `;
      output += `Type: ${prop.metadata.decompositionType}*\n`;
    }

    return output;
  }

  private formatJSON(tree: TractusTree, options: ExportOptions): string {
    const treeObj = {
      id: tree.id,
      topic: tree.topic,
      propositions: Array.from(tree.propositions.entries()).map(([num, prop]) => ({
        number: num,
        content: prop.content,
        level: prop.level,
        parent: prop.parent,
        children: prop.children,
        metadata: options.includeMetadata ? prop.metadata : undefined
      })),
      metadata: options.includeMetadata ? tree.metadata : undefined
    };

    return JSON.stringify(treeObj, null, 2);
  }

  private formatLatex(tree: TractusTree, options: ExportOptions): string {
    let output = `\\section{${tree.topic}}\n\n`;
    output += '\\begin{enumerate}\n';

    const sortedNumbers = Array.from(tree.propositions.keys())
      .sort((a, b) => this.compareNumbers(a, b));

    for (const number of sortedNumbers) {
      const prop = tree.propositions.get(number)!;
      const indent = '\t'.repeat(prop.level - 1);
      output += `${indent}\\item[${prop.number}] ${prop.content}\n`;
    }

    output += '\\end{enumerate}\n';
    return output;
  }

  private formatGraphviz(tree: TractusTree, options: ExportOptions): string {
    let output = 'digraph TractusTree {\n';
    output += '\trankdir=TB;\n';
    output += '\tnode [shape=box, style=rounded];\n\n';

    // Add nodes
    for (const [number, prop] of tree.propositions) {
      const label = `${number}\\n${prop.content.substring(0, 30)}...`;
      output += `\t"${number}" [label="${label}"];\n`;
    }

    // Add edges
    for (const prop of tree.propositions.values()) {
      for (const childNum of prop.children) {
        output += `\t"${prop.number}" -> "${childNum}";\n`;
      }
    }

    output += '}\n';
    return output;
  }

  private compareNumbers(a: string, b: string): number {
    // Simple string comparison works for Tractatus numbering
    const aParts = a.split('.').map(p => parseInt(p));
    const bParts = b.split('.').map(p => parseInt(p));
    
    for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
      const aVal = aParts[i] || 0;
      const bVal = bParts[i] || 0;
      if (aVal !== bVal) return aVal - bVal;
    }
    return 0;
  }

  private isComplete(prop: Proposition): boolean {
    return prop.metadata.confidence > 0.5;
  }

  export(tree: TractusTree, options: ExportOptions): ExportResult {
    const content = this.format(tree, options);
    
    return {
      content,
      metadata: {
        format: options.format || 'markdown',
        generatedAt: new Date(),
        propositionCount: tree.metadata.totalPropositions,
        maxDepth: tree.metadata.maxDepth
      }
    };
  }
}
```

## Validation Commands
```bash
# Check TypeScript compilation
npm run typecheck

# Verify utility files exist
test -f src/utils/silence-detector.ts && test -f src/utils/numbering-system.ts && test -f src/utils/formatter.ts

# Check exports
grep -q "export class SilenceDetector" src/utils/silence-detector.ts
grep -q "export class NumberingSystem" src/utils/numbering-system.ts
grep -q "export class Formatter" src/utils/formatter.ts

# Run tests that use utilities
npm test -- silence
npm test -- numbering
npm test -- formatter
```

## Success Criteria
- [ ] SilenceDetector implemented with comprehensive boundary detection
- [ ] NumberingSystem follows exact Tractatus format (1, 1.1, 1.11)
- [ ] Formatter supports multiple export formats
- [ ] TypeScript compiles without errors
- [ ] All utility classes properly exported
- [ ] Silence detection covers ethics, metaphysics, aesthetics, mystical
- [ ] Numbering validation working correctly
- [ ] Parent/child/sibling relationships handled properly
- [ ] Multiple output formats (markdown, JSON, LaTeX, Graphviz)
- [ ] Tests pass for utility modules

## Next Task
Once complete, proceed to `implementation/07-handlers.md`

## References
- `.claude/algorithmic-specification.md` (Utility algorithms)
- Tractatus Logico-Philosophicus (Silence boundary sections)
- `src/types/index.ts` (Type definitions)

---
**Auto-Status Update:** This task is ❌ Not Started. Mark as ✅ Complete when all success criteria met.