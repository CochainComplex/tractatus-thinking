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
import { getPrimaryBundlingAlert, validateAtomicity } from '../utils/bundling-detector.js';
import { analyzeDecomposition } from '../utils/decomposition-advisor.js';
import { validateIndependence } from '../utils/independence-validator.js';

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
    // Enhanced pre-validation with new utilities
    const preValidationAnalysis = this.performPreValidationAnalysis(params, tree);
    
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

    // Enhanced post-validation analysis
    const postValidationAnalysis = this.performPostValidationAnalysis(result.number, tree);

    // Build enhanced feedback response
    const feedback = this.buildEnhancedFeedbackResponse(
      result.number,
      params.content,
      validation.warnings,
      result.warnings || [],
      suggestions,
      preValidationAnalysis,
      postValidationAnalysis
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

  /**
   * Performs enhanced pre-validation analysis using new utilities.
   */
  private performPreValidationAnalysis(params: AddPropositionParams, tree: TractusTree): {
    bundlingAlert: any;
    independenceIssues: any[];
    atomicityValidation: any;
  } {
    // Check for bundling patterns
    const bundlingAlert = getPrimaryBundlingAlert(params.content);
    
    // Check independence with potential siblings
    let independenceIssues: any[] = [];
    if (params.parent_number) {
      const parent = tree.propositions.get(String(params.parent_number));
      if (parent) {
        const siblings = parent.children
          .map(childNum => tree.propositions.get(childNum))
          .filter(Boolean);
        independenceIssues = validateIndependence(params.content, siblings as any[], parent.content);
      }
    } else {
      // Check against root propositions
      const rootSiblings = Array.from(tree.propositions.values())
        .filter(p => !p.parent);
      independenceIssues = validateIndependence(params.content, rootSiblings as any[]);
    }
    
    // Validate atomicity if specified
    const isAtomic = params.is_atomic ?? false;
    const atomicityValidation = validateAtomicity(params.content, isAtomic);
    
    return {
      bundlingAlert,
      independenceIssues,
      atomicityValidation
    };
  }

  /**
   * Performs enhanced post-validation analysis after proposition is added.
   */
  private performPostValidationAnalysis(propositionNumber: string, tree: TractusTree): {
    decompositionSuggestion: any;
    structuralInsights: string[];
  } {
    const proposition = tree.propositions.get(propositionNumber);
    if (!proposition) {
      return {
        decompositionSuggestion: null,
        structuralInsights: []
      };
    }

    // Analyze decomposition opportunities
    const decompositionSuggestion = analyzeDecomposition(
      proposition.content,
      proposition.level,
      tree.options.maxDepth,
      proposition.metadata.isAtomic
    );

    // Generate structural insights
    const structuralInsights: string[] = [];
    
    // Check tree balance
    const siblings = this.getSiblings(proposition, tree);
    if (siblings.length > 4) {
      structuralInsights.push('This branch has many siblings - ensure logical independence');
    }
    
    // Check depth appropriateness
    if (proposition.level >= 4 && !proposition.metadata.isAtomic) {
      structuralInsights.push('Deep level reached - consider if this should be marked atomic');
    }

    return {
      decompositionSuggestion,
      structuralInsights
    };
  }

  /**
   * Builds enhanced feedback response with new analysis insights.
   */
  private buildEnhancedFeedbackResponse(
    number: string,
    content: string,
    validationWarnings: string[],
    resultWarnings: string[],
    suggestions: any,
    preValidation: any,
    postValidation: any
  ): string {
    let response = `✅ **${number}**: ${content}\n\n`;

    // Add bundling guidance if detected
    if (preValidation.bundlingAlert) {
      const alert = preValidation.bundlingAlert;
      response += `🎯 **Bundling Detected**: Found "${alert.pattern}" (${alert.type})\n`;
      response += `💡 ${alert.suggestion}\n\n`;
    }

    // Add independence warnings
    if (preValidation.independenceIssues.length > 0) {
      response += `🔗 **Independence Check**:\n`;
      preValidation.independenceIssues.forEach((issue: any) => {
        const icon = issue.severity === 'error' ? '❌' : '⚠️';
        response += `${icon} ${issue.description}\n`;
      });
      response += '\n';
    }

    // Add decomposition guidance
    if (postValidation.decompositionSuggestion && postValidation.decompositionSuggestion.recommended) {
      const suggestion = postValidation.decompositionSuggestion;
      response += `🌱 **Decomposition Opportunity**: ${suggestion.guidance}\n`;
      if (suggestion.examples && suggestion.examples.length > 0) {
        response += `💡 Example: ${suggestion.examples[0]}\n`;
      }
      response += '\n';
    }

    // Add structural insights
    if (postValidation.structuralInsights.length > 0) {
      response += `📊 **Structural Insights**:\n`;
      postValidation.structuralInsights.forEach((insight: string) => {
        response += `- ${insight}\n`;
      });
      response += '\n';
    }

    // Add traditional warnings if any
    const allWarnings = [...validationWarnings, ...resultWarnings];
    if (allWarnings.length > 0) {
      response += `⚠️ **Warnings**:\n`;
      allWarnings.forEach(warning => {
        response += `- ${warning}\n`;
      });
      response += '\n';
    }

    // Add next steps guidance
    const numberingGuide = this.generateNumberingGuidance(number, suggestions.canDecompose);
    response += `📍 **${numberingGuide.position}** - ${numberingGuide.nextOptions}`;

    return response;
  }

  /**
   * Gets sibling propositions for independence checking.
   */
  private getSiblings(proposition: any, tree: TractusTree): any[] {
    if (!proposition.parent) {
      return Array.from(tree.propositions.values())
        .filter(p => !p.parent && p.number !== proposition.number);
    }

    const parent = tree.propositions.get(proposition.parent);
    if (!parent) {
      return [];
    }

    return parent.children
      .map(childNum => tree.propositions.get(childNum))
      .filter(Boolean)
      .filter(p => p!.number !== proposition.number);
  }
}
