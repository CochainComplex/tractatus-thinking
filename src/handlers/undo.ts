import {
  MCPToolResponse,
  UndoParams,
  TractusTree,
  WittgensteinError,
  ErrorCode,
} from '../types/index.js';
import { TractusEngine } from '../tractatus/engine.js';
import { SessionManager } from './session-manager.js';

/**
 * Handler for undoing the last structural operation.
 *
 * Provides single-step rollback for when LLMs make structural mistakes
 * that would otherwise require restarting the entire session.
 */
export class UndoHandler {
  private engine: TractusEngine;
  private sessionManager: SessionManager;

  constructor(sessionManager: SessionManager) {
    this.engine = new TractusEngine();
    this.sessionManager = sessionManager;
  }

  async handle(params: UndoParams): Promise<MCPToolResponse> {
    try {
      // 1. Validate parameters
      this.validateParameters(params);

      // 2. Get session
      const tree = this.getValidSession(params.session_id);

      // 3. Check if undo is possible
      if (tree.undoStack.length === 0) {
        return {
          content: [
            {
              type: 'text',
              text: '[WARNING] **Nothing to Undo**: No previous actions available to undo.',
            },
          ],
          isError: false,
        };
      }

      // 4. Preview undo operation
      const preview = this.generateUndoPreview(tree);

      // 5. Execute undo
      const result = this.engine.undoLastAction(tree, {
        allowOrphaning: params.confirm_orphaning ?? false,
      });

      if (!result.success) {
        // If orphaning confirmation is needed
        if (result.orphanedPropositions.length > 0) {
          return {
            content: [{ type: 'text', text: this.buildOrphaningWarning(result, tree) }],
            isError: false,
          };
        }

        throw new WittgensteinError(result.message, ErrorCode.INVALID_INPUT);
      }

      // 6. Update session
      this.sessionManager.updateSession(params.session_id, tree);

      // 7. Build response
      const response = this.buildUndoResponse(result, preview);

      return {
        content: [{ type: 'text', text: response }],
        isError: false,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  private validateParameters(params: UndoParams): void {
    if (!params.session_id?.trim()) {
      throw new WittgensteinError('session_id is required', ErrorCode.INVALID_INPUT);
    }
  }

  private getValidSession(sessionId: string): TractusTree {
    const tree = this.sessionManager.getSession(sessionId);
    if (!tree) {
      throw new WittgensteinError(`Session ${sessionId} not found`, ErrorCode.INVALID_INPUT);
    }
    return tree;
  }

  private generateUndoPreview(tree: TractusTree): {
    actionType: string;
    affectedPropositions: string[];
    description: string;
  } {
    const lastAction = tree.undoStack[tree.undoStack.length - 1];
    if (!lastAction) {
      throw new Error('No action to analyze for orphaning');
    }

    return {
      actionType: lastAction.type,
      affectedPropositions: lastAction.affectedPropositions,
      description: lastAction.description,
    };
  }

  private buildOrphaningWarning(result: any, tree: TractusTree): string {
    return `[WARNING] **Orphaning Warning**: Undoing this action would orphan ${result.orphanedPropositions.length} proposition(s):

${result.orphanedPropositions.map((num: string) => `- ${num}: "${this.getPropositionContent(num, tree)}"`).join('\n')}

**To proceed anyway**: Set \`confirm_orphaning: true\`
**Alternative**: Move these propositions to a new location first, then undo.

[SUGGESTION] **Philosophical Note**: Orphaning propositions breaks the logical structure. Consider if you really need to undo, or if you should revise instead.`;
  }

  private getPropositionContent(num: string, tree: TractusTree): string {
    const proposition = tree.propositions.get(num);
    if (proposition) {
      return proposition.content.substring(0, 50) + (proposition.content.length > 50 ? '...' : '');
    }
    return `[Proposition ${num} not found]`;
  }

  private buildUndoResponse(result: any, preview: any): string {
    let response = `[SUCCESS] **Undo Successful**: ${result.message}

**Action Undone**: ${preview.actionType.toUpperCase()}
**Affected**: ${preview.affectedPropositions.join(', ')}

`;

    if (result.orphanedPropositions.length > 0) {
      response += `[REMOVED] **Removed**: ${result.orphanedPropositions.length} orphaned proposition(s) also removed to maintain logical structure.

`;
    }

    response += `**Next**: Continue with your analysis or make a different structural choice.

🧠 **Philosophical Reminder**: Undo is for structural mistakes, not for changing your mind about content. Use revise for content changes.`;

    return response;
  }

  private handleError(error: unknown): MCPToolResponse {
    const errorMessage =
      error instanceof WittgensteinError
        ? `${error.message} (Code: ${error.code})`
        : `Undo error: ${error instanceof Error ? error.message : String(error)}`;

    return {
      content: [{ type: 'text', text: `Error: ${errorMessage}` }],
      isError: true,
    };
  }
}
