import {
  MCPToolResponse,
  MoveParams,
  TractusTree,
  WittgensteinError,
  ErrorCode,
} from '../types/index.js';
import { TractusEngine } from '../tractatus/engine.js';
import { SessionManager } from './session-manager.js';
import { validateIndependence } from '../utils/independence-validator.js';

/**
 * Handler for moving propositions to reflect evolved understanding.
 *
 * Allows LLMs to restructure their analysis as their understanding
 * of the logical relationships becomes clearer.
 */
export class MoveHandler {
  private engine: TractusEngine;
  private sessionManager: SessionManager;

  constructor(sessionManager: SessionManager) {
    this.engine = new TractusEngine();
    this.sessionManager = sessionManager;
  }

  async handle(params: MoveParams): Promise<MCPToolResponse> {
    try {
      // 1. Validate parameters
      this.validateParameters(params);

      // 2. Get session
      const tree = this.getValidSession(params.session_id);

      // 3. Perform pre-move analysis
      const preAnalysis = this.performPreMoveAnalysis(params, tree);

      // 4. Execute move
      const result = this.engine.moveProposition(
        tree,
        params.proposition_number,
        params.new_parent_number || null,
        params.new_position
      );

      if (!result.success) {
        throw new WittgensteinError(
          `Move failed: ${result.warnings.join(', ')}`,
          ErrorCode.INVALID_INPUT
        );
      }

      // 5. Perform post-move validation
      const postAnalysis = this.performPostMoveAnalysis(result.newNumber!, tree);

      // 6. Update session
      this.sessionManager.updateSession(params.session_id, tree);

      // 7. Build response
      const response = this.buildMoveResponse(params, result, preAnalysis, postAnalysis);

      return {
        content: [{ type: 'text', text: response }],
        isError: false,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  private validateParameters(params: MoveParams): void {
    if (!params.session_id?.trim()) {
      throw new WittgensteinError('session_id is required', ErrorCode.INVALID_INPUT);
    }

    if (!params.proposition_number?.trim()) {
      throw new WittgensteinError('proposition_number is required', ErrorCode.INVALID_INPUT);
    }
  }

  private getValidSession(sessionId: string): TractusTree {
    const tree = this.sessionManager.getSession(sessionId);
    if (!tree) {
      throw new WittgensteinError(`Session ${sessionId} not found`, ErrorCode.INVALID_INPUT);
    }
    return tree;
  }

  private performPreMoveAnalysis(
    params: MoveParams,
    tree: TractusTree
  ): {
    originalPosition: string;
    originalParent: string | null;
    originalContent: string;
    childrenCount: number;
    subtreeSize: number;
  } {
    const proposition = tree.propositions.get(params.proposition_number);
    if (!proposition) {
      throw new WittgensteinError(
        `Proposition ${params.proposition_number} not found`,
        ErrorCode.INVALID_INPUT
      );
    }

    // Calculate subtree size
    const subtreeSize = this.calculateSubtreeSize(tree, params.proposition_number);

    return {
      originalPosition: params.proposition_number,
      originalParent: proposition.parent,
      originalContent: proposition.content,
      childrenCount: proposition.children.length,
      subtreeSize,
    };
  }

  private calculateSubtreeSize(tree: TractusTree, rootNumber: string): number {
    const proposition = tree.propositions.get(rootNumber);
    if (!proposition) return 0;

    let size = 1; // Count self
    for (const childNum of proposition.children) {
      size += this.calculateSubtreeSize(tree, childNum);
    }

    return size;
  }

  private performPostMoveAnalysis(
    newNumber: string,
    tree: TractusTree
  ): {
    independenceIssues: any[];
    newSiblingsCount: number;
    structuralIntegrity: boolean;
  } {
    const proposition = tree.propositions.get(newNumber);
    if (!proposition) {
      return {
        independenceIssues: [],
        newSiblingsCount: 0,
        structuralIntegrity: false,
      };
    }

    // Get new siblings
    let siblings: any[] = [];
    if (proposition.parent) {
      const parent = tree.propositions.get(proposition.parent);
      if (parent) {
        siblings = parent.children
          .filter(childNum => childNum !== newNumber)
          .map(childNum => tree.propositions.get(childNum))
          .filter(Boolean);
      }
    } else {
      // Root level siblings
      siblings = tree.rootNumbers
        .filter(num => num !== newNumber)
        .map(num => tree.propositions.get(num))
        .filter(Boolean);
    }

    // Check independence with new siblings
    const independenceIssues = validateIndependence(
      proposition.content,
      siblings as any[],
      proposition.parent ? tree.propositions.get(proposition.parent)?.content : undefined
    );

    return {
      independenceIssues,
      newSiblingsCount: siblings.length,
      structuralIntegrity: true,
    };
  }

  private buildMoveResponse(
    params: MoveParams,
    result: {
      success: boolean;
      newNumber?: string;
      renumberedPropositions: Map<string, string>;
      warnings: string[];
    },
    preAnalysis: any,
    postAnalysis: any
  ): string {
    let response = `[SUCCESS] **Proposition Moved Successfully**

**From**: ${preAnalysis.originalPosition} ${preAnalysis.originalParent ? `(under ${preAnalysis.originalParent})` : '(root level)'}
**To**: ${result.newNumber} ${params.new_parent_number ? `(under ${params.new_parent_number})` : '(root level)'}

**Content**: "${preAnalysis.originalContent}"

`;

    // Show renumbering information if significant
    if (result.renumberedPropositions.size > 1) {
      response += `**Renumbered**: ${result.renumberedPropositions.size} proposition(s) renumbered to maintain structure
`;

      // Show first few renumberings
      const renumberingEntries = Array.from(result.renumberedPropositions.entries()).slice(0, 3);
      response += renumberingEntries.map(([old, newNum]) => `   ${old} → ${newNum}`).join('\n');

      if (result.renumberedPropositions.size > 3) {
        response += `\n   ... and ${result.renumberedPropositions.size - 3} more`;
      }
      response += '\n\n';
    }

    // Add independence analysis
    if (postAnalysis.independenceIssues.length > 0) {
      response += `**Independence Check**: Found ${postAnalysis.independenceIssues.length} potential issue(s) at new location:
${postAnalysis.independenceIssues.map((issue: any) => `   [WARNING] ${issue.description}`).join('\n')}

[SUGGESTION] Consider revising the content to maintain logical independence.

`;
    } else if (postAnalysis.newSiblingsCount > 0) {
      response += `**Independence Check**: [SUCCESS] Maintains logical independence with ${postAnalysis.newSiblingsCount} sibling(s).

`;
    }

    // Add structural insights
    if (preAnalysis.childrenCount > 0) {
      response += `[ANALYSIS] **Structural Impact**: Moved entire subtree (${preAnalysis.subtreeSize} propositions) while preserving internal relationships.

`;
    }

    // Add warnings if any
    if (result.warnings.length > 0) {
      response += `[WARNING] **Warnings**:
${result.warnings.map((w: string) => `- ${w}`).join('\n')}

`;
    }

    response += `**Next**: Continue analysis with improved logical structure.

🧠 **Philosophical Note**: Moving propositions reflects evolving understanding of logical relationships.`;

    return response;
  }

  private handleError(error: unknown): MCPToolResponse {
    const errorMessage =
      error instanceof WittgensteinError
        ? `${error.message} (Code: ${error.code})`
        : `Move error: ${error instanceof Error ? error.message : String(error)}`;

    return {
      content: [{ type: 'text', text: `Error: ${errorMessage}` }],
      isError: true,
    };
  }
}
