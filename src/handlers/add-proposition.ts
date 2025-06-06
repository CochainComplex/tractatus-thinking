import {
  MCPToolResponse,
  AddPropositionParams,
  WittgensteinError,
  ErrorCode,
} from '../types/index.js';
import { TractusEngine } from '../tractatus/engine.js';
import { SessionManager } from './session-manager.js';

/**
 * MCP tool handler for the add_proposition tool.
 *
 * This handler allows the LLM to add philosophical propositions to the
 * logical analysis structure. The engine manages Tractus numbering and
 * validation while the LLM provides all philosophical content.
 *
 * This is the core of the thinking assistant pattern - the LLM provides
 * content, the tool provides structure.
 */
export class AddPropositionHandler {
  private engine: TractusEngine;
  private sessionManager: SessionManager;

  /**
   * Creates a new AddPropositionHandler.
   *
   * @param sessionManager - Shared session manager for accessing existing sessions
   */
  constructor(sessionManager: SessionManager) {
    this.engine = new TractusEngine();
    this.sessionManager = sessionManager;
  }

  /**
   * Handles add_proposition MCP tool requests.
   *
   * Adds the LLM's philosophical proposition to the analysis tree,
   * manages Tractus numbering, validates logical structure, and
   * provides feedback on the addition.
   *
   * @param params - The MCP tool parameters
   * @param params.session_id - The session ID from tractus_think (required)
   * @param params.content - The philosophical proposition content (required)
   * @param params.parent_number - Parent proposition number (optional, null for root)
   * @param params.decomposition_type - Type of logical decomposition (optional)
   * @param params.is_atomic - Whether proposition is atomic (optional)
   * @param params.confidence - Confidence level 0-1 (optional)
   *
   * @returns Promise resolving to feedback and next step suggestions
   *
   * @throws {WittgensteinError} When session not found or proposition invalid
   */
  async handle(params: AddPropositionParams): Promise<MCPToolResponse> {
    try {
      this.validateParameters(params);
      const tree = this.getValidSession(params.session_id);
      return this.processProposition(params, tree);
    } catch (error) {
      return this.handleError(error);
    }
  }

  private validateParameters(params: AddPropositionParams): void {
    if (!params.session_id || params.session_id.trim().length === 0) {
      throw new WittgensteinError('session_id is required', ErrorCode.INVALID_INPUT);
    }

    if (!params.content || params.content.trim().length === 0) {
      throw new WittgensteinError(
        'content is required and cannot be empty',
        ErrorCode.INVALID_INPUT
      );
    }
  }

  private getValidSession(sessionId: string): any {
    const tree = this.sessionManager.getSession(sessionId);
    if (!tree) {
      throw new WittgensteinError(`Session ${sessionId} not found`, ErrorCode.INVALID_INPUT);
    }
    return tree;
  }

  private processProposition(params: AddPropositionParams, tree: any): MCPToolResponse {
    // Validate proposition before adding (provides warnings)
    const validation = this.engine.validateProposition(
      tree,
      params.content,
      params.parent_number || null
    );

    // Add proposition to tree
    const result = this.engine.addProposition(tree, params.content, params.parent_number || null, {
      decompositionType: params.decomposition_type,
      isAtomic: params.is_atomic,
      confidence: params.confidence,
    });

    // Update session
    this.sessionManager.updateSession(params.session_id, tree);

    // Get suggestions for next steps
    const suggestions = this.engine.suggestNextSteps(tree, result.number);

    // Build feedback response
    const feedback = this.buildFeedbackResponse(
      result.number,
      params.content,
      validation.warnings,
      result.warnings || [],
      suggestions,
      tree.metadata.totalPropositions
    );

    return {
      content: [
        {
          type: 'text',
          text: feedback,
        },
      ],
      isError: false,
    };
  }

  private handleError(error: unknown): MCPToolResponse {
    const errorMessage =
      error instanceof WittgensteinError
        ? `${error.message} (Code: ${error.code})`
        : `Unexpected error adding proposition: ${error instanceof Error ? error.message : String(error)}`;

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

  /**
   * Builds feedback response for added proposition.
   */
  private buildFeedbackResponse(
    number: string,
    content: string,
    validationWarnings: string[],
    additionWarnings: string[],
    suggestions: {
      suggestions: string[];
      canDecompose: boolean;
      shouldStop: boolean;
    },
    totalPropositions: number
  ): string {
    // Generate numbering guidance based on current position
    const numberingGuide = this.generateNumberingGuidance(number);

    let response = `# ✅ Got it! Added as idea ${number}

**Your thought:** ${content}
**Where it fits:** ${numberingGuide.position}
**Total ideas:** ${totalPropositions}

${numberingGuide.nextOptions}

`;

    // Add warnings if any
    const allWarnings = [...validationWarnings, ...additionWarnings];
    if (allWarnings.length > 0) {
      response += `## ⚠️ Warnings\n`;
      allWarnings.forEach(warning => {
        response += `- ${warning}\n`;
      });
      response += `\n`;
    }

    // Add next step suggestions
    if (suggestions.canDecompose && !suggestions.shouldStop) {
      response += `## 🎯 Keep Exploring\n\n`;
      response += `This idea can be broken down further. Think about:\n\n`;
      suggestions.suggestions.forEach(suggestion => {
        response += `- ${suggestion}\n`;
      });
      response += `\n`;
      response += `**To explore deeper:**\n`;
      response += `\`\`\`\n`;
      response += `add_proposition({\n`;
      response += `  "session_id": "<your_session_id>",\n`;
      response += `  "parent_number": "${number}",\n`;
      response += `  "content": "YOUR thoughts on one aspect of this"\n`;
      response += `})\n`;
      response += `\`\`\`\n\n`;
    } else if (suggestions.shouldStop) {
      response += `## 🚫 Natural Stopping Point\n\n`;
      suggestions.suggestions.forEach(suggestion => {
        response += `- ${suggestion}\n`;
      });
      response += `\n`;
      response += `You might be reaching the natural limits here. Consider exploring a different part.\n\n`;
    }

    response += `## 🛠️ What You Can Do Next\n\n`;
    response += `- **navigate_proposition**: Move through your ideas\n`;
    response += `- **export_tractatus**: Export your thinking\n`;
    response += `- **check_structure**: See how ideas connect\n`;

    return response;
  }

  /**
   * Generates clear numbering guidance based on current position.
   * Helps LLMs understand the organization system in everyday terms.
   */
  private generateNumberingGuidance(number: string): { position: string; nextOptions: string } {
    const level = number.split('.').length;
    let position = '';
    let nextOptions = '';

    if (number === '1') {
      position = 'Main idea';
      nextOptions = `🔢 **What you can add next:**
• Break it down: **1.1**, **1.2**, **1.3**... (parts of this idea)
• New main idea: **2** (different topic/angle)`;
    } else if (level === 2) {
      // e.g., "1.1", "1.2"
      const parent = number.split('.')[0];
      const index = number.split('.')[1];
      position = `Part of idea ${parent}`;
      nextOptions = `🔢 **What you can add next:**
• Go deeper: **${number}1**, **${number}2**, **${number}3**... (details about "${number}")
• Other parts: **${parent}.${parseInt(index) + 1}**, **${parent}.${parseInt(index) + 2}**... (other aspects of ${parent})
• New main idea: **${parseInt(parent) + 1}** (different topic)`;
    } else if (level === 3) {
      // e.g., "1.11", "1.12"
      const grandparent = number.split('.')[0];
      const parent = number.split('.')[0] + '.' + number.split('.')[1];
      position = `Detail about ${parent}`;
      nextOptions = `🔢 **What you can add next:**
• Even more detail: **${number}1**, **${number}2**... (finer points)
• Other details: **${parent}${parseInt(number.charAt(number.length - 1)) + 1}**... (other details about ${parent})
• Different part: **${grandparent}.${parseInt(number.split('.')[1]) + 1}** (move to different part)`;
    } else {
      // Deeper levels
      position = `Fine detail (level ${level})`;
      nextOptions = `🔢 **What you can add next:**
• Finer details: **${number}1**, **${number}2**...
• Consider if this much detail is helpful
• You might want to explore a different area`;
    }

    return { position, nextOptions };
  }
}
