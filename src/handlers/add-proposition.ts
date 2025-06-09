import {
  MCPToolResponse,
  AddPropositionParams,
  TractusTree,
  WittgensteinError,
  ErrorCode,
  DecompositionType,
} from '../types/index.js';
import { TractusEngine } from '../tractatus/engine.js';
import { SessionManager } from './session-manager.js';

/**
 * MCP tool handler for the add_insight tool.
 *
 * This handler allows the LLM to add insights to the
 * clear thinking structure. The engine manages smart numbering and
 * validation while the LLM provides all thought content.
 *
 * This is the core of the thinking assistant pattern - the LLM provides
 * content, the tool provides structure.
 */
export class AddInsightHandler {
  private engine: TractusEngine;
  private sessionManager: SessionManager;

  /**
   * Creates a new AddInsightHandler.
   *
   * @param sessionManager - Shared session manager for accessing existing sessions
   */
  constructor(sessionManager: SessionManager) {
    this.engine = new TractusEngine();
    this.sessionManager = sessionManager;
  }

  /**
   * Handles add_insight MCP tool requests.
   *
   * Adds the LLM's insight to the thinking structure,
   * manages smart numbering, validates organization, and
   * provides feedback on the addition.
   *
   * @param params - The MCP tool parameters
   * @param params.session_id - The session ID from tractus_think (required)
   * @param params.content - The insight or thought content (required)
   * @param params.parent_number - Parent idea number (optional, null for root)
   * @param params.decomposition_type - Type of logical decomposition (optional)
   * @param params.is_atomic - Whether idea is atomic (optional)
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
      return this.processInsight(params, tree);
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

  private getValidSession(sessionId: string): TractusTree {
    const tree = this.sessionManager.getSession(sessionId);
    if (!tree) {
      throw new WittgensteinError(`Session ${sessionId} not found`, ErrorCode.INVALID_INPUT);
    }
    return tree;
  }

  private processInsight(params: AddPropositionParams, tree: TractusTree): MCPToolResponse {
    // Validate insight before adding (provides warnings)
    const validation = this.engine.validateProposition(
      tree,
      params.content,
      params.parent_number ? String(params.parent_number) : null
    );

    // Add insight to tree
    const options: {
      decompositionType?: DecompositionType;
      isAtomic?: boolean;
      confidence?: number;
    } = {};

    if (params.decomposition_type !== undefined) {
      options.decompositionType = params.decomposition_type;
    }
    if (params.is_atomic !== undefined) {
      options.isAtomic = params.is_atomic;
    }
    if (params.confidence !== undefined) {
      options.confidence = params.confidence;
    }

    const result = this.engine.addProposition(
      tree,
      params.content,
      params.parent_number ? String(params.parent_number) : null,
      options
    );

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
      suggestions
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
        : `Unexpected error adding insight: ${error instanceof Error ? error.message : String(error)}`;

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
   * Builds feedback response for added insight.
   */
  private buildFeedbackResponse(
    number: string,
    content: string,
    _validationWarnings: string[],
    _additionWarnings: string[],
    suggestions: {
      suggestions: string[];
      canDecompose: boolean;
      shouldStop: boolean;
    }
  ): string {
    // Generate numbering guidance based on current position
    const numberingGuide = this.generateNumberingGuidance(number, suggestions.canDecompose);

    let response = `✅ **${number}**: ${content}

${numberingGuide.nextOptions.split('\n')[0]}
`;

    // Add essential guidance only
    if (suggestions.canDecompose && !suggestions.shouldStop) {
      const mainNumber = number.split('.')[0];
      if (mainNumber) {
        response += `\nBreak this down further or add idea **${parseInt(mainNumber) + 1}**`;
      }
    }

    return response;
  }

  /**
   * Generates clear numbering guidance based on current position.
   * Helps LLMs understand the organization system in everyday terms.
   */
  private generateNumberingGuidance(
    number: string,
    canDecompose: boolean
  ): { position: string; nextOptions: string } {
    const level = number.split('.').length;
    let position = '';
    let nextOptions = '';

    if (number === '1') {
      position = 'Main idea';
      if (canDecompose) {
        nextOptions = `Next: **1.1** (part) or **2** (new main idea)`;
      } else {
        nextOptions = `Next: **2** (new main idea) - this idea is complete`;
      }
    } else if (level === 2) {
      const parts = number.split('.');
      const parent = parts[0];
      const currentPart = parts[1];
      if (parent && currentPart) {
        position = `Part of idea ${parent}`;
        if (canDecompose) {
          nextOptions = `Next: **${number}1** (detail) or **${parent}.${parseInt(currentPart) + 1}** (other part)`;
        } else {
          nextOptions = `Next: **${parent}.${parseInt(currentPart) + 1}** (other part) - this part is complete`;
        }
      }
    } else {
      position = `Detail`;
      if (canDecompose) {
        nextOptions = `Continue adding details or move to a new area`;
      } else {
        nextOptions = `This detail is complete - move to a new area`;
      }
    }

    return { position, nextOptions };
  }
}
