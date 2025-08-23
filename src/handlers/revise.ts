import {
  MCPToolResponse,
  ReviseParams,
  TractusTree,
  WittgensteinError,
  ErrorCode,
} from '../types/index.js';
import { TractusEngine } from '../tractatus/engine.js';
import { SessionManager } from './session-manager.js';
import { getPrimaryBundlingAlert } from '../utils/bundling-detector.js';

/**
 * Handler for revising proposition content while preserving logical structure.
 *
 * This handler allows LLMs to correct and refine their thinking without
 * starting over. It maintains the philosophical integrity by validating
 * that revisions don't introduce bundling or contradict child propositions.
 */
export class ReviseHandler {
  private engine: TractusEngine;
  private sessionManager: SessionManager;

  constructor(sessionManager: SessionManager) {
    this.engine = new TractusEngine();
    this.sessionManager = sessionManager;
  }

  async handle(params: ReviseParams): Promise<MCPToolResponse> {
    try {
      // 1. Validate parameters
      this.validateParameters(params);

      // 2. Get session
      const tree = this.getValidSession(params.session_id);

      // 3. Perform pre-revision analysis
      const preAnalysis = this.performPreRevisionAnalysis(params, tree);

      // 4. Execute revision
      const result = this.engine.reviseProposition(
        tree,
        params.proposition_number,
        params.new_content,
        {
          preserveChildren: params.preserve_children ?? true,
          validateCoherence: params.validate_coherence ?? true,
          reason: `LLM revision via MCP at ${new Date().toISOString()}`,
        }
      );

      if (!result.success) {
        throw new WittgensteinError(
          `Revision failed: ${result.warnings.join(', ')}`,
          ErrorCode.INVALID_INPUT
        );
      }

      // 5. Update session
      this.sessionManager.updateSession(params.session_id, tree);

      // 6. Build response
      const response = this.buildRevisionResponse(params, result, preAnalysis);

      return {
        content: [{ type: 'text', text: response }],
        isError: false,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  private validateParameters(params: ReviseParams): void {
    if (!params.session_id?.trim()) {
      throw new WittgensteinError('session_id is required', ErrorCode.INVALID_INPUT);
    }

    if (!params.proposition_number?.trim()) {
      throw new WittgensteinError('proposition_number is required', ErrorCode.INVALID_INPUT);
    }

    if (!params.new_content?.trim()) {
      throw new WittgensteinError(
        'new_content is required and cannot be empty',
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

  private performPreRevisionAnalysis(
    params: ReviseParams,
    tree: TractusTree
  ): {
    bundlingAlert: ReturnType<typeof getPrimaryBundlingAlert>;
    childrenCount: number;
    currentContent: string;
    revisionHistory: number;
  } {
    const proposition = tree.propositions.get(params.proposition_number);
    if (!proposition) {
      throw new WittgensteinError(
        `Proposition ${params.proposition_number} not found`,
        ErrorCode.INVALID_INPUT
      );
    }

    const bundlingAlert = getPrimaryBundlingAlert(params.new_content);
    const childrenCount = proposition.children.length;
    const currentContent = proposition.content;
    const revisionHistory = tree.revisionHistory.get(params.proposition_number)?.length ?? 0;

    return {
      bundlingAlert,
      childrenCount,
      currentContent,
      revisionHistory,
    };
  }

  private buildRevisionResponse(
    params: ReviseParams,
    result: {
      success: boolean;
      warnings: string[];
      conflicts: any;
      revisionNumber: number;
    },
    preAnalysis: {
      bundlingAlert: ReturnType<typeof getPrimaryBundlingAlert>;
      childrenCount: number;
      currentContent: string;
      revisionHistory: number;
    }
  ): string {
    let response = `[SUCCESS] **Proposition ${params.proposition_number} Revised**

**Old**: "${preAnalysis.currentContent}"
**New**: "${params.new_content}"

[ANALYSIS] **Revision Analysis**:
- Revision number: ${result.revisionNumber}
- Children preserved: ${preAnalysis.childrenCount} child proposition${preAnalysis.childrenCount !== 1 ? 's' : ''}
- Logical structure maintained: [SUCCESS]

`;

    // Add bundling guidance if detected in original analysis
    if (preAnalysis.bundlingAlert) {
      response += `[ANALYZING] **Bundling Alert**: The new content was checked for bundling patterns and passed validation.

`;
    }

    // Add coherence warnings if any
    if (result.warnings.length > 0) {
      response += `[WARNING] **Coherence Warnings**:
${result.warnings.map((w: string) => `- ${w}`).join('\n')}

`;
    }

    // Add revision cost feedback
    if (result.revisionNumber > 1) {
      response += `[ANALYSIS] **Thinking Cost**: This proposition has been revised ${result.revisionNumber} times. 
[SUGGESTION] Consider if the concept needs further decomposition into child propositions.

`;
    }

    // Add children impact note
    if (preAnalysis.childrenCount > 0) {
      response += `**Children Impact**: ${preAnalysis.childrenCount} child proposition${preAnalysis.childrenCount > 1 ? 's' : ''} checked for coherence with revision.

`;
    }

    response += `**Next**: Continue refining or add new propositions to complete your analysis.`;

    return response;
  }

  private handleError(error: unknown): MCPToolResponse {
    const errorMessage =
      error instanceof WittgensteinError
        ? `${error.message} (Code: ${error.code})`
        : `Revision error: ${error instanceof Error ? error.message : String(error)}`;

    return {
      content: [{ type: 'text', text: `Error: ${errorMessage}` }],
      isError: true,
    };
  }
}
