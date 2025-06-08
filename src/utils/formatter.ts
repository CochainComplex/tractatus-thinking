import { TractusTree, Proposition, ExportOptions, ExportResult } from '../types/index.js';

/**
 * Formats TractusTree structures for export in various formats.
 *
 * Provides multiple output formats while preserving the hierarchical structure
 * and philosophical principles of the Tractatus method.
 *
 * @example
 * ```typescript
 * const formatter = new Formatter();
 * const tree = engine.think("What is consciousness?");
 *
 * // Format as markdown
 * const markdown = formatter.format(tree, { format: 'markdown' });
 *
 * // Format as JSON with metadata
 * const json = formatter.format(tree, {
 *   format: 'json',
 *   includeMetadata: true
 * });
 * ```
 */
export class Formatter {
  /**
   * Formats a TractusTree according to the specified options.
   *
   * Supports multiple output formats while maintaining the logical structure
   * and numbering system of the original Tractatus method.
   *
   * @param tree - The TractusTree to format
   * @param options - Formatting options specifying format and metadata inclusion
   * @param options.format - Output format: 'markdown', 'json', 'latex', or 'graphviz'
   * @param options.includeMetadata - Whether to include session metadata
   * @param options.maxDepth - Maximum depth to include in output
   *
   * @returns Formatted string representation of the tree
   *
   * @example
   * ```typescript
   * // Basic markdown formatting
   * const markdown = formatter.format(tree);
   *
   * // JSON with metadata
   * const json = formatter.format(tree, {
   *   format: 'json',
   *   includeMetadata: true
   * });
   *
   * // Markdown with depth limit
   * const limited = formatter.format(tree, {
   *   format: 'markdown',
   *   maxDepth: 3
   * });
   * ```
   */
  format(tree: TractusTree, options: ExportOptions = { format: 'markdown' }): string {
    switch (options.format) {
      case 'markdown':
        return this.formatMarkdown(tree, options);
      case 'json':
        return this.formatJSON(tree, options);
      case 'latex':
        return this.formatLatex(tree);
      case 'graphviz':
        return this.formatGraphviz(tree);
      default:
        return this.formatMarkdown(tree, options);
    }
  }

  private formatMarkdown(tree: TractusTree, options: ExportOptions): string {
    let output = `# ${tree.topic}\n\n`;

    output += this.addMetadataSection(tree, options);
    output += this.addPropositionsSection(tree, options);
    output += this.addSilenceBoundariesSection(tree);

    return output;
  }

  private addMetadataSection(tree: TractusTree, options: ExportOptions): string {
    if (options.includeMetadata !== true) {
      return '';
    }

    let output = '';
    output += `**Session ID:** ${tree.id}\n`;
    output += `**Created:** ${tree.metadata.created.toLocaleString()}\n`;
    output += `**Style:** ${tree.metadata.style}\n`;
    output += `**Total Propositions:** ${tree.metadata.totalPropositions}\n\n`;
    return output;
  }

  private addPropositionsSection(tree: TractusTree, options: ExportOptions): string {
    const sortedNumbers = Array.from(tree.propositions.keys()).sort((a, b) =>
      this.compareNumbers(a, b)
    );

    const maxDepth = options.maxDepth ?? tree.metadata.maxDepth;
    let output = '';

    for (const number of sortedNumbers) {
      const prop = tree.propositions.get(number)!;

      if (prop.level > maxDepth) {
        continue;
      }
      if (options.onlyComplete === true && !this.isComplete(prop)) {
        continue;
      }

      output += this.formatProposition(prop, options.includeMetadata);
    }

    return output;
  }

  private addSilenceBoundariesSection(tree: TractusTree): string {
    if (tree.metadata.silenceBoundariesHit.length === 0) {
      return '';
    }

    let output = '\n---\n\n';
    output += '**Silence Boundaries Reached:**\n';
    tree.metadata.silenceBoundariesHit.forEach(boundary => {
      output += `- ${boundary}\n`;
    });
    output += '\n*"Whereof one cannot speak, thereof one must be silent." (Tractatus 7)*\n';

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
        metadata: options.includeMetadata === true ? prop.metadata : undefined,
      })),
      metadata: options.includeMetadata === true ? tree.metadata : undefined,
    };

    return JSON.stringify(treeObj, null, 2);
  }

  private formatLatex(tree: TractusTree): string {
    let output = `\\section{${tree.topic}}\n\n`;
    output += '\\begin{enumerate}\n';

    const sortedNumbers = Array.from(tree.propositions.keys()).sort((a, b) =>
      this.compareNumbers(a, b)
    );

    for (const number of sortedNumbers) {
      const prop = tree.propositions.get(number)!;
      const indent = '\t'.repeat(prop.level - 1);
      output += `${indent}\\item[${prop.number}] ${prop.content}\n`;
    }

    output += '\\end{enumerate}\n';
    return output;
  }

  private formatGraphviz(tree: TractusTree): string {
    let output = 'digraph TractusTree {\n';
    output += '\trankdir=TB;\n';
    output += '\tnode [shape=box, style=rounded];\n\n';

    // Add nodes
    for (const [number, prop] of Array.from(tree.propositions.entries())) {
      const label = `${number}\\n${prop.content.substring(0, 30)}...`;
      output += `\t"${number}" [label="${label}"];\n`;
    }

    // Add edges
    for (const prop of Array.from(tree.propositions.values())) {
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
      const aVal = aParts[i] ?? 0;
      const bVal = bParts[i] ?? 0;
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
        maxDepth: tree.metadata.maxDepth,
      },
    };
  }
}
