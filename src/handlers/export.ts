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
import { visualizeTree } from '../utils/structure-visualizer.js';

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

      // Generate enhanced visualization
      const treeVisualization = this.generateEnhancedVisualization(tree, exportOptions);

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

      // Add enhanced structure visualization
      if (treeVisualization) {
        responseText += `\n\n${treeVisualization}`;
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

  /**
   * Generates enhanced structure visualization for export.
   */
  private generateEnhancedVisualization(tree: TractusTree, options: ExportOptions): string | null {
    // Only add visualization for markdown format
    if (options.format !== 'markdown') {
      return null;
    }
    
    return `

## 📊 Structure Visualization

${visualizeTree(tree, {
      showContent: true,
      maxContentLength: 60,
      showConfidence: options.includeMetadata,
      useUnicode: true
    })}`;
  }
}
