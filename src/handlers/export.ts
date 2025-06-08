import {
  MCPToolResponse,
  ExportParams,
  ExportResult,
  ExportOptions,
  TractusTree,
  WittgensteinError,
  ErrorCode,
} from '../types/index.js';
import { SessionManager } from './session-manager.js';
import { Formatter } from '../utils/formatter.js';

export class ExportHandler {
  private sessionManager: SessionManager;
  private formatter: Formatter;

  constructor(sessionManager: SessionManager) {
    this.sessionManager = sessionManager;
    this.formatter = new Formatter();
  }

  async handle(params: ExportParams): Promise<MCPToolResponse> {
    try {
      // Validate session
      const tree = this.sessionManager.getSession(params.session_id);
      if (!tree) {
        throw new WittgensteinError(
          `Session ${params.session_id} not found or expired`,
          ErrorCode.GENERATION_ERROR
        );
      }

      // Prepare export options
      const exportOptions: ExportOptions = {
        format: params.format || 'markdown',
        includeMetadata: params.include_metadata !== false, // Default to true
        onlyComplete: false,
      };

      // Generate export using the formatter's export method
      const exportResult: ExportResult = this.formatter.export(tree, exportOptions);

      // Format response based on export format
      let responseText: string;

      switch (exportOptions.format) {
        case 'json':
          responseText = `# Export: ${tree.topic} (JSON)\n\n\`\`\`json\n${exportResult.content}\n\`\`\``;
          break;
        default:
        case 'markdown':
          responseText = exportResult.content;
          break;
      }

      // Add export metadata
      responseText += `\n\n---\n**Export Information:**\n`;
      responseText += `- **Format:** ${exportResult.metadata.format}\n`;
      responseText += `- **Generated:** ${exportResult.metadata.generatedAt.toLocaleString()}\n`;
      responseText += `- **Propositions:** ${exportResult.metadata.propositionCount}\n`;
      responseText += `- **Max Depth:** ${exportResult.metadata.maxDepth}\n`;
      responseText += `- **Session ID:** ${params.session_id}\n`;
      responseText += `- **Topic:** ${tree.topic}`;

      return {
        content: [
          {
            type: 'text',
            text: responseText,
          },
        ],
        isError: false,
      };
    } catch (error) {
      const errorMessage =
        error instanceof WittgensteinError
          ? `${error.message} (Code: ${error.code})`
          : `Export error: ${error instanceof Error ? error.message : String(error)}`;

      return {
        content: [
          {
            type: 'text',
            text: `Error: ${errorMessage}`,
          },
        ],
        isError: true,
      };
    }
  }

  async handleBulkExport(
    sessionIds: string[],
    format: string = 'markdown'
  ): Promise<MCPToolResponse> {
    try {
      const exports: string[] = [];

      for (const sessionId of sessionIds) {
        const result = await this.handle({
          session_id: sessionId,
          format: format as any,
          include_metadata: true,
        });

        if (!result.isError && result.content[0]) {
          exports.push(result.content[0].text);
        }
      }

      const combinedExport = exports.join('\n\n---\n\n');

      return {
        content: [
          {
            type: 'text',
            text: `# Bulk Export (${sessionIds.length} sessions)\n\n${combinedExport}`,
          },
        ],
        isError: false,
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Bulk export error: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  }

  // Advanced export method for specific use cases
  async handleAdvancedExport(
    sessionId: string,
    options: {
      format: 'latex' | 'graphviz';
      includePhilosophyNotes?: boolean;
      includeTractatusRefs?: boolean;
    }
  ): Promise<MCPToolResponse> {
    try {
      const tree = this.sessionManager.getSession(sessionId);
      if (!tree) {
        throw new WittgensteinError(
          `Session ${sessionId} not found or expired`,
          ErrorCode.GENERATION_ERROR
        );
      }

      let content: string;

      if (options.format === 'latex') {
        content = this.generateLatexExport(tree, options);
      } else if (options.format === 'graphviz') {
        content = this.generateGraphvizExport(tree, options);
      } else {
        throw new WittgensteinError(
          `Unsupported advanced format: ${options.format}`,
          ErrorCode.GENERATION_ERROR
        );
      }

      const responseText = `# Export: ${tree.topic} (${options.format.toUpperCase()})\n\n\`\`\`${options.format}\n${content}\n\`\`\``;

      return {
        content: [
          {
            type: 'text',
            text: responseText,
          },
        ],
        isError: false,
      };
    } catch (error) {
      const errorMessage =
        error instanceof WittgensteinError
          ? `${error.message} (Code: ${error.code})`
          : `Advanced export error: ${error instanceof Error ? error.message : String(error)}`;

      return {
        content: [
          {
            type: 'text',
            text: `Error: ${errorMessage}`,
          },
        ],
        isError: true,
      };
    }
  }

  private generateLatexExport(
    tree: TractusTree,
    options: { includePhilosophyNotes?: boolean; includeTractatusRefs?: boolean }
  ): string {
    let latex = `\\documentclass{article}\n`;
    latex += `\\usepackage[utf8]{inputenc}\n`;
    latex += `\\usepackage{amsmath}\n`;
    latex += `\\usepackage{enumerate}\n\n`;
    latex += `\\title{Tractatus Analysis: ${tree.topic}}\n`;
    latex += `\\author{Wittgenstein MCP Server}\n`;
    latex += `\\date{\\today}\n\n`;
    latex += `\\begin{document}\n\n`;
    latex += `\\maketitle\n\n`;

    // Sort propositions by number for proper LaTeX ordering
    const sortedProps = Array.from(tree.propositions.values()).sort((a, b) =>
      this.comparePropositionNumbers(a.number, b.number)
    );

    latex += `\\begin{enumerate}\n`;

    for (const prop of sortedProps) {
      const typedProp = prop as any;
      const depth = typedProp.number.split('.').length - 1;
      const indent = '  '.repeat(depth);

      latex += `${indent}\\item[${typedProp.number}] ${this.escapeLatex(typedProp.content)}\n`;

      if (options.includePhilosophyNotes && typedProp.metadata.showsNotSays) {
        latex += `${indent}\\footnote{Shows: ${this.escapeLatex(typedProp.metadata.showsNotSays.logicalForm || '')}}\n`;
      }
    }

    latex += `\\end{enumerate}\n\n`;

    if (tree.metadata.silenceBoundariesHit.length > 0) {
      latex += `\\section{Silence Boundaries}\n`;
      tree.metadata.silenceBoundariesHit.forEach((boundary: string) => {
        latex += `\\item ${this.escapeLatex(boundary)}\n`;
      });
    }

    latex += `\\end{document}`;

    return latex;
  }

  private generateGraphvizExport(
    tree: TractusTree,
    options: { includeTractatusRefs?: boolean }
  ): string {
    let dot = `digraph tractatus {\n`;
    dot += `  rankdir=TB;\n`;
    dot += `  node [shape=box, style=rounded];\n\n`;

    // Add nodes
    for (const [number, prop] of Array.from(tree.propositions.entries())) {
      const label = `${number}\\n${this.truncateForGraphviz(prop.content)}`;
      const style = prop.metadata.isAtomic ? 'filled,rounded' : 'rounded';
      const color = prop.metadata.approachesSilence ? 'lightgray' : 'white';

      dot += `  "${number}" [label="${label}", style="${style}", fillcolor="${color}"];\n`;
    }

    dot += `\n`;

    // Add edges (parent-child relationships)
    for (const [number, prop] of Array.from(tree.propositions.entries())) {
      for (const childNumber of prop.children) {
        dot += `  "${number}" -> "${childNumber}";\n`;
      }
    }

    // Add silence boundary nodes if requested
    if (options.includeTractatusRefs && tree.metadata.silenceBoundariesHit.length > 0) {
      dot += `\n  // Silence boundaries\n`;
      tree.metadata.silenceBoundariesHit.forEach((boundary: string, index: number) => {
        const silenceNode = `silence_${index}`;
        dot += `  "${silenceNode}" [label="🤫 ${boundary}", shape=ellipse, style=filled, fillcolor=lightcoral];\n`;
      });
    }

    dot += `}\n`;

    return dot;
  }

  private escapeLatex(text: string): string {
    return text
      .replace(/\\/g, '\\textbackslash{}')
      .replace(/\{/g, '\\{')
      .replace(/\}/g, '\\}')
      .replace(/\$/g, '\\$')
      .replace(/&/g, '\\&')
      .replace(/%/g, '\\%')
      .replace(/#/g, '\\#')
      .replace(/\^/g, '\\textasciicircum{}')
      .replace(/_/g, '\\_')
      .replace(/~/g, '\\textasciitilde{}');
  }

  private truncateForGraphviz(text: string, maxLength: number = 40): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
  }

  private comparePropositionNumbers(a: string, b: string): number {
    const aParts = a.split('.').map(Number);
    const bParts = b.split('.').map(Number);

    for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
      const aVal = aParts[i] || 0;
      const bVal = bParts[i] || 0;

      if (aVal !== bVal) {
        return aVal - bVal;
      }
    }

    return 0;
  }
}
