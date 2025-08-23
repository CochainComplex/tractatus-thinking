import {
  MCPToolResponse,
  NavigateParams,
  NavigationResult,
  TractusTree,
  Proposition,
  WittgensteinError,
  ErrorCode,
} from '../types/index.js';
import { SessionManager } from './session-manager.js';
import { NumberingSystem } from '../utils/numbering-system.js';

export class NavigationHandler {
  private sessionManager: SessionManager;
  private numberingSystem: NumberingSystem;

  constructor(sessionManager: SessionManager) {
    this.sessionManager = sessionManager;
    this.numberingSystem = new NumberingSystem();
  }

  async handle(params: NavigateParams): Promise<MCPToolResponse> {
    try {
      // Validate session
      const tree = this.sessionManager.getSession(params.session_id);
      if (!tree) {
        throw new WittgensteinError(
          `Session ${params.session_id} not found or expired`,
          ErrorCode.GENERATION_ERROR
        );
      }

      // Determine target proposition
      let targetNumber: string;

      switch (params.target) {
        case 'parent':
          targetNumber = this.navigateToParent(tree.currentPosition);
          break;
        case 'child':
          targetNumber = this.navigateToChild(tree.currentPosition, tree, params.child_index);
          break;
        case 'sibling':
          targetNumber = this.navigateToSibling(tree.currentPosition, tree);
          break;
        case 'root':
          targetNumber = '1';
          break;
        default:
          // Direct navigation to specific proposition
          targetNumber = params.target;
          break;
      }

      // Validate target exists
      const targetProposition = tree.propositions.get(targetNumber);
      if (!targetProposition) {
        throw new WittgensteinError(
          `Proposition ${targetNumber} not found in session`,
          ErrorCode.GENERATION_ERROR
        );
      }

      // Update navigation state
      tree.navigationHistory.push(targetNumber);
      tree.currentPosition = targetNumber;
      tree.metadata.lastModified = new Date();
      this.sessionManager.updateSession(params.session_id, tree);

      // Prepare navigation result
      const navigationResult = this.buildNavigationResult(targetProposition, tree);

      // Format response
      const responseText = this.formatNavigationResponse(navigationResult, tree);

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
          : `Navigation error: ${error instanceof Error ? error.message : String(error)}`;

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

  private navigateToParent(currentPosition: string): string {
    const parentNumber = this.numberingSystem.getParentNumber(currentPosition);
    if (!parentNumber) {
      throw new WittgensteinError(
        `No parent proposition for ${currentPosition}`,
        ErrorCode.GENERATION_ERROR
      );
    }
    return parentNumber;
  }

  private navigateToChild(currentPosition: string, tree: TractusTree, childIndex?: number): string {
    const currentProp = tree.propositions.get(currentPosition);
    if (!currentProp || currentProp.children.length === 0) {
      throw new WittgensteinError(
        `No child propositions for ${currentPosition}`,
        ErrorCode.GENERATION_ERROR
      );
    }

    const index = childIndex || 0;
    if (index >= currentProp.children.length) {
      throw new WittgensteinError(
        `Child index ${index} out of range for ${currentPosition}`,
        ErrorCode.GENERATION_ERROR
      );
    }

    return currentProp.children[index] || '';
  }

  private navigateToSibling(currentPosition: string, tree: TractusTree): string {
    const allNumbers = Array.from(tree.propositions.keys()) as string[];
    const siblings = this.numberingSystem.getSiblings(currentPosition, allNumbers);

    if (siblings.length === 0) {
      throw new WittgensteinError(
        `No sibling propositions for ${currentPosition}`,
        ErrorCode.GENERATION_ERROR
      );
    }

    // Find next sibling that's not the current position
    const nextSibling = siblings.find(s => s !== currentPosition);
    if (!nextSibling) {
      throw new WittgensteinError(
        `No different sibling found for ${currentPosition}`,
        ErrorCode.GENERATION_ERROR
      );
    }
    return nextSibling;
  }

  private buildNavigationResult(proposition: Proposition, tree: TractusTree): NavigationResult {
    const allNumbers = Array.from(tree.propositions.keys()) as string[];
    const siblings = this.numberingSystem
      .getSiblings(proposition.number, allNumbers)
      .map(num => tree.propositions.get(num))
      .filter((prop): prop is Proposition => prop !== undefined);

    return {
      proposition,
      path: tree.navigationHistory,
      siblings,
    };
  }

  private formatNavigationResponse(result: NavigationResult, tree: TractusTree): string {
    let response = `# Current Position: ${result.proposition.number}\n\n`;

    response += `**Proposition:** ${result.proposition.content}\n\n`;

    // Show confidence and warning indicators
    const confidenceValue =
      typeof result.proposition.metadata.confidence === 'number'
        ? result.proposition.metadata.confidence
        : result.proposition.metadata.confidence.value;
    if (confidenceValue < 0.5) {
      response += `[WARNING] *Low confidence (${confidenceValue.toFixed(2)})*\n\n`;
    }

    if (result.proposition.metadata.approachesSilence) {
      response += `[WARNING] *Approaching silence boundary*\n\n`;
    }

    // Show logical metadata
    response += `**Type:** ${result.proposition.metadata.decompositionType}\n`;
    response += `**Level:** ${result.proposition.level}\n`;
    response += `**Atomic:** ${result.proposition.metadata.isAtomic ? 'Yes' : 'No'}\n\n`;

    // Show show vs say information if available
    if (result.proposition.metadata.showsNotSays) {
      response += `## Show vs Say\n`;
      if (result.proposition.metadata.showsNotSays.logicalForm) {
        response += `**Logical Form:** ${result.proposition.metadata.showsNotSays.logicalForm}\n`;
      }
      if (result.proposition.metadata.showsNotSays.structuralRelation) {
        response += `**Structural Relation:** ${result.proposition.metadata.showsNotSays.structuralRelation}\n`;
      }
      response += `\n`;
    }

    // Show navigation options
    response += `## Navigation Options\n\n`;

    const canNavigateUp = this.numberingSystem.getParentNumber(result.proposition.number) !== null;
    const canNavigateDown = result.proposition.children.length > 0;

    if (canNavigateUp) {
      const parentNum = this.numberingSystem.getParentNumber(result.proposition.number);
      response += `- **Up to parent:** ${parentNum}\n`;
    }

    if (canNavigateDown) {
      response += `- **Down to children:**\n`;
      result.proposition.children.forEach((childNum: string, index: number) => {
        const childProp = tree.propositions.get(childNum);
        const shortContent = childProp
          ? childProp.content.length > 60
            ? childProp.content.substring(0, 60) + '...'
            : childProp.content
          : 'Unknown';
        response += `  - [${index}] ${childNum}: ${shortContent}\n`;
      });
    }

    if (result.siblings.length > 1) {
      response += `- **Siblings:**\n`;
      result.siblings.forEach(sibling => {
        if (sibling.number !== result.proposition.number) {
          const shortContent =
            sibling.content.length > 60
              ? sibling.content.substring(0, 60) + '...'
              : sibling.content;
          response += `  - ${sibling.number}: ${shortContent}\n`;
        }
      });
    }

    response += `\n**Navigation Path:** ${result.path.join(' → ')}\n`;
    response += `**Session ID:** ${tree.id}\n`;
    response += `**Topic:** ${tree.topic}`;

    return response;
  }
}
