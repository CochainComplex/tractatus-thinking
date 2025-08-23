import { TractusTree, Proposition, PropositionRelationships } from '../types/index.js';

/**
 * Manages cross-references between propositions, enabling richer
 * relationship tracking beyond parent-child hierarchy.
 *
 * This supports the enhanced Tractatus thinking that allows for
 * multiple perspectives and non-hierarchical connections while
 * still maintaining the core logical structure.
 */
export class CrossReferenceManager {
  private crossRefs: Map<string, Set<string>>;

  constructor(tree?: TractusTree) {
    this.crossRefs = tree?.crossReferences ?? (new Map() as Map<string, Set<string>>);
  }

  /**
   * Add a cross-reference between two propositions.
   *
   * @param from - Source proposition number
   * @param to - Target proposition number
   * @param type - Type of relationship
   */
  addReference(from: string, to: string, type: keyof PropositionRelationships): void {
    if (!this.crossRefs.has(from)) {
      this.crossRefs.set(from, new Set());
    }

    // Store as formatted string: "type:target"
    this.crossRefs.get(from)!.add(`${type}:${to}`);
  }

  /**
   * Remove a cross-reference.
   *
   * @param from - Source proposition number
   * @param to - Target proposition number
   * @param type - Type of relationship to remove
   */
  removeReference(from: string, to: string, type: keyof PropositionRelationships): void {
    const refs = this.crossRefs.get(from);
    if (refs) {
      refs.delete(`${type}:${to}`);
      if (refs.size === 0) {
        this.crossRefs.delete(from);
      }
    }
  }

  /**
   * Get all cross-references from a proposition.
   *
   * @param from - Source proposition number
   * @returns Map of relationship types to target propositions
   */
  getReferences(from: string): PropositionRelationships {
    const refs = this.crossRefs.get(from);
    if (!refs) return {};

    const relationships: PropositionRelationships = {};

    for (const ref of refs) {
      const [type, target] = ref.split(':') as [keyof PropositionRelationships, string];
      if (!relationships[type]) {
        relationships[type] = [];
      }
      relationships[type].push(target);
    }

    return relationships;
  }

  /**
   * Find all propositions that reference a given proposition.
   *
   * @param target - Target proposition number
   * @returns Array of source propositions with their relationship types
   */
  getIncomingReferences(
    target: string
  ): Array<{ from: string; type: keyof PropositionRelationships }> {
    const incoming: Array<{ from: string; type: keyof PropositionRelationships }> = [];

    for (const [from, refs] of this.crossRefs) {
      for (const ref of refs) {
        const [type, to] = ref.split(':') as [keyof PropositionRelationships, string];
        if (to === target) {
          incoming.push({ from, type });
        }
      }
    }

    return incoming;
  }

  /**
   * Detect potential circular references in the cross-reference graph.
   *
   * @param allowCycles - Whether cycles are permitted (from constraints)
   * @returns Array of detected cycles, or empty if cycles are allowed
   */
  detectCycles(allowCycles: boolean = false): string[][] {
    if (allowCycles) return [];

    const cycles: string[][] = [];
    const visited = new Set<string>();
    const stack = new Set<string>();

    const dfs = (node: string, path: string[]): void => {
      if (stack.has(node)) {
        // Found a cycle
        const cycleStart = path.indexOf(node);
        cycles.push(path.slice(cycleStart));
        return;
      }

      if (visited.has(node)) return;

      visited.add(node);
      stack.add(node);
      path.push(node);

      const refs = this.crossRefs.get(node);
      if (refs) {
        for (const ref of refs) {
          const [, target] = ref.split(':');
          if (target !== undefined && target !== '') {
            dfs(target, [...path]);
          }
        }
      }

      stack.delete(node);
    };

    for (const node of this.crossRefs.keys()) {
      if (!visited.has(node)) {
        dfs(node, []);
      }
    }

    return cycles;
  }

  /**
   * Validate that cross-references are consistent with the tree structure.
   *
   * @param tree - The TractusTree to validate against
   * @returns Validation results with any issues found
   */
  validateReferences(tree: TractusTree): { isValid: boolean; issues: string[] } {
    const issues: string[] = [];

    for (const [from, refs] of this.crossRefs) {
      // Check source proposition exists
      if (!tree.propositions.has(from)) {
        issues.push(`Source proposition ${from} not found in tree`);
        continue;
      }

      for (const ref of refs) {
        const [type, to] = ref.split(':') as [keyof PropositionRelationships, string];

        // Check target proposition exists
        if (!tree.propositions.has(to)) {
          issues.push(`Target proposition ${to} (referenced from ${from}) not found`);
        }

        // Check for self-reference
        if (from === to && type !== 'alternativeTo') {
          issues.push(`Self-reference detected: ${from} ${type} itself`);
        }

        // Check for contradictory relationships
        if (type === 'supports' && refs.has(`contradicts:${to}`)) {
          issues.push(`Contradictory relationships: ${from} both supports and contradicts ${to}`);
        }
      }
    }

    // Check for cycles if not allowed
    const allowCycles = tree.options.constraints?.allowCycles ?? false;
    if (!allowCycles) {
      const cycles = this.detectCycles(false);
      for (const cycle of cycles) {
        issues.push(`Circular reference detected: ${cycle.join(' → ')}`);
      }
    }

    return {
      isValid: issues.length === 0,
      issues,
    };
  }

  /**
   * Suggest potential cross-references based on content similarity.
   *
   * @param tree - The TractusTree to analyze
   * @param proposition - The proposition to find references for
   * @returns Suggested references with confidence scores
   */
  // eslint-disable-next-line max-lines-per-function
  suggestReferences(
    tree: TractusTree,
    proposition: Proposition
  ): Array<{
    target: string;
    type: keyof PropositionRelationships;
    confidence: number;
    reason: string;
  }> {
    const suggestions: Array<{
      target: string;
      type: keyof PropositionRelationships;
      confidence: number;
      reason: string;
    }> = [];

    const propWords = new Set(proposition.content.toLowerCase().split(/\s+/));

    for (const [targetNum, targetProp] of tree.propositions) {
      if (targetNum === proposition.number) continue;

      const targetWords = new Set(targetProp.content.toLowerCase().split(/\s+/));

      // Calculate word overlap
      const overlap = new Set([...propWords].filter(w => targetWords.has(w)));
      const overlapRatio = overlap.size / Math.min(propWords.size, targetWords.size);

      // Detect relationship types based on content patterns
      if (overlapRatio > 0.7) {
        // High overlap suggests elaboration or alternative
        if (targetProp.level > proposition.level) {
          suggestions.push({
            target: targetNum,
            type: 'elaborates',
            confidence: overlapRatio,
            reason: 'High content similarity with deeper proposition',
          });
        } else if (targetProp.level === proposition.level) {
          suggestions.push({
            target: targetNum,
            type: 'alternativeTo',
            confidence: overlapRatio * 0.8,
            reason: 'Similar content at same level suggests alternative formulation',
          });
        }
      }

      // Check for contradiction indicators
      if (proposition.content.includes('not') || proposition.content.includes('false')) {
        if (targetProp.content.includes(proposition.content.replace(/not |false /g, ''))) {
          suggestions.push({
            target: targetNum,
            type: 'contradicts',
            confidence: 0.7,
            reason: 'Negation pattern detected',
          });
        }
      }

      // Check for requirement patterns
      if (proposition.content.includes('requires') || proposition.content.includes('depends')) {
        if (overlap.size > 3) {
          suggestions.push({
            target: targetNum,
            type: 'requires',
            confidence: 0.6,
            reason: 'Dependency language with content overlap',
          });
        }
      }
    }

    // Sort by confidence and return top suggestions
    return suggestions.sort((a, b) => b.confidence - a.confidence).slice(0, 5);
  }

  /**
   * Export cross-references for persistence.
   */
  export(): Map<string, Set<string>> {
    return new Map(this.crossRefs);
  }

  /**
   * Generate a visual representation of cross-references.
   *
   * @param tree - The TractusTree to visualize
   * @returns Markdown-formatted visualization
   */
  visualize(tree: TractusTree): string {
    if (this.crossRefs.size === 0) {
      return 'No cross-references defined.';
    }

    let result = '### Cross-Reference Network\n\n';

    for (const [from] of this.crossRefs) {
      const fromProp = tree.propositions.get(from);
      if (!fromProp) continue;

      result += `**${from}**: "${fromProp.content.substring(0, 40)}..."\n`;

      const relationships = this.getReferences(from);
      for (const [type, targets] of Object.entries(relationships)) {
        if (!Array.isArray(targets) || targets.length === 0) continue;

        for (const target of targets as string[]) {
          const targetProp = tree.propositions.get(target);
          if (!targetProp) continue;

          const arrow = this.getRelationshipArrow(type as keyof PropositionRelationships);
          result += `  ${arrow} ${target}: "${targetProp.content.substring(0, 30)}..."\n`;
        }
      }
      result += '\n';
    }

    return result;
  }

  private getRelationshipArrow(type: keyof PropositionRelationships): string {
    const arrows: Record<keyof PropositionRelationships, string> = {
      supports: '→ supports',
      contradicts: '[CONTRADICTION] contradicts',
      elaborates: '↘ elaborates',
      questions: '? questions',
      requires: '← requires',
      enables: '⇒ enables',
      alternativeTo: '↔ alternative to',
    };
    return arrows[type] || '→';
  }
}
