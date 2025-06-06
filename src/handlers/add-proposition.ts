import { 
  MCPToolResponse, 
  AddPropositionParams,
  WittgensteinError,
  ErrorCode 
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
      const session = this.getValidSession(params.session_id);
      return this.processProposition(params, session);
    } catch (error) {
      return this.handleError(error);
    }
  }

  private validateParameters(params: AddPropositionParams): void {
    if (!params.session_id || params.session_id.trim().length === 0) {
      throw new WittgensteinError(
        'session_id is required',
        ErrorCode.INVALID_INPUT
      );
    }

    if (!params.content || params.content.trim().length === 0) {
      throw new WittgensteinError(
        'content is required and cannot be empty',
        ErrorCode.INVALID_INPUT
      );
    }
  }

  private getValidSession(sessionId: string): any {
    const session = this.sessionManager.getSession(sessionId);
    if (!session) {
      throw new WittgensteinError(
        `Session ${sessionId} not found`,
        ErrorCode.INVALID_INPUT
      );
    }
    return session;
  }

  private processProposition(params: AddPropositionParams, session: any): MCPToolResponse {
    // Validate proposition before adding (provides warnings)
    const validation = this.engine.validateProposition(
      session.tree,
      params.content,
      params.parent_number || null
    );

    // Add proposition to tree
    const result = this.engine.addProposition(
      session.tree,
      params.content,
      params.parent_number || null,
      {
        decompositionType: params.decomposition_type,
        isAtomic: params.is_atomic,
        confidence: params.confidence
      }
    );

    // Update session
    this.sessionManager.updateSession(params.session_id, session.tree);

    // Get suggestions for next steps
    const suggestions = this.engine.suggestNextSteps(session.tree, result.number);

    // Build feedback response
    const feedback = this.buildFeedbackResponse(
      result.number,
      params.content,
      validation.warnings,
      result.warnings || [],
      suggestions,
      session.tree.metadata.totalPropositions
    );

    return {
      content: [{
        type: 'text',
        text: feedback
      }],
      isError: false
    };
  }

  private handleError(error: unknown): MCPToolResponse {
    const errorMessage = error instanceof WittgensteinError 
      ? `${error.message} (Code: ${error.code})` 
      : `Unexpected error adding proposition: ${error instanceof Error ? error.message : String(error)}`;

    return {
      content: [{
        type: 'text',
        text: `Error: ${errorMessage}`
      }],
      isError: true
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
    let response = `# ✅ Proposition Added

**Number:** ${number}
**Content:** ${content}
**Tree Size:** ${totalPropositions} propositions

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
      response += `## 🎯 Next Steps\n\n`;
      response += `This proposition can be further decomposed. Consider:\n\n`;
      suggestions.suggestions.forEach(suggestion => {
        response += `- ${suggestion}\n`;
      });
      response += `\n`;
      response += `**To add a child proposition:**\n`;
      response += `\`\`\`\n`;
      response += `add_proposition({\n`;
      response += `  "session_id": "<your_session_id>",\n`;
      response += `  "parent_number": "${number}",\n`;
      response += `  "content": "YOUR analysis of a component/aspect"\n`;
      response += `})\n`;
      response += `\`\`\`\n\n`;
    } else if (suggestions.shouldStop) {
      response += `## 🚫 Analysis Boundary\n\n`;
      suggestions.suggestions.forEach(suggestion => {
        response += `- ${suggestion}\n`;
      });
      response += `\n`;
      response += `Consider moving to a different branch or completing your analysis.\n\n`;
    }

    response += `## 🛠️ Available Actions\n\n`;
    response += `- **navigate_proposition**: Move through your analysis tree\n`;
    response += `- **export_tractatus**: Export your analysis\n`;
    response += `- **check_structure**: Analyze logical completeness\n`;

    return response;
  }
}