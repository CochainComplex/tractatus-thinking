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
      responseText += this.generateHybridGuidance(tree);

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
  showConfidence: options.includeMetadata ?? false,
  useUnicode: true,
})}`;
  }

  /**
   * Generates enhanced hybrid thinking guidance.
   */
  private generateHybridGuidance(tree: TractusTree): string {
    const analysisDepth = tree.metadata.maxDepth;
    const propositionCount = tree.metadata.totalPropositions;
    const completeness = this.calculateLogicalCompleteness(tree);

    // Dynamic guidance based on current analysis state
    if (completeness > 0.8 && analysisDepth >= 3) {
      return `

## 🔄 Hybrid Thinking Opportunity

**Status**: Your Tractatus analysis is well-developed (${(completeness * 100).toFixed(1)}% complete, depth ${analysisDepth}).

**Suggested Next Step**: Switch to Sequential Thinking
- **Purpose**: Transform understanding into actionable steps
- **Use Cases**: 
  - "How do I implement these insights?"
  - "What's the process for applying this understanding?"
  - "How can I use this analysis in practice?"

**Why Switch**: You've achieved structural clarity. Sequential thinking will help you ACT on this understanding.

**Integration Pattern**:
1. **CURRENT**: Complete Tractus logical analysis 
2. **NEXT**: Use Sequential Thinking for implementation planning
3. **FUTURE**: Return to Tractatus to formalize lessons learned`;
    }

    if (propositionCount < 5 || completeness < 0.3) {
      return `

## 🔄 Hybrid Thinking Opportunity

**Status**: Early stage analysis detected (${propositionCount} propositions, ${(completeness * 100).toFixed(1)}% complete).

**Suggested Action**: Continue Tractatus decomposition
- **Focus**: Add more propositions to reach logical completeness
- **Tools**: Use 'quickparse' for faster natural language entry
- **Tools**: Use 'revise' to refine existing propositions

**Future Integration**: Once you reach 70%+ completeness, switch to Sequential for implementation planning.

**Why Continue**: Premature switching to Sequential thinking may result in acting on incomplete understanding.`;
    }

    return `

## 🔄 Hybrid Thinking Opportunity

**Status**: Mid-stage analysis (${propositionCount} propositions, ${(completeness * 100).toFixed(1)}% complete).

**Current Options**:
1. **Deepen Analysis**: Add 2-3 more levels to current branches using 'add' operation
2. **Switch to Sequential**: "How do I use this understanding?" for implementation  
3. **Iterate**: Use Sequential to explore implications, then return here to formalize findings

**Integration Pattern Suggestions**:
- **For Complex Problems**: Alternate between tools every 10-15 thoughts
- **For Learning**: Use Tractatus to understand concepts, Sequential to practice them
- **For Design**: Use Tractatus to analyze requirements, Sequential to plan implementation

**Quality Check**: Use 'analyze' operation to review structural completeness before switching.`;
  }

  private calculateLogicalCompleteness(tree: TractusTree): number {
    // Simple completeness calculation - can be enhanced
    let completePropositions = 0;

    for (const [, prop] of tree.propositions) {
      // Consider a proposition "complete" if it's atomic OR has children
      if (prop.metadata.isAtomic || prop.children.length > 0) {
        completePropositions++;
      }
    }

    return tree.metadata.totalPropositions > 0
      ? completePropositions / tree.metadata.totalPropositions
      : 0;
  }
}
