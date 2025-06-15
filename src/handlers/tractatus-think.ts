import {
  MCPToolResponse,
  TractusThinkParams,
  TractusTree,
  WittgensteinError,
  ErrorCode,
} from '../types/index.js';
import { TractusEngine } from '../tractatus/engine.js';
import { SessionManager } from './session-manager.js';
import { ClearThinkingHandler } from './clear_thinking.js';
import { AddInsightHandler } from './add-proposition.js';
import { NavigationHandler } from './navigate.js';
import { ExportHandler } from './export.js';

/**
 * Unified handler for the tractatus_think tool.
 * Consolidates all operations into a single interface.
 */
export class TractusThinkHandler {
  private clearThinkingHandler: ClearThinkingHandler;
  private addInsightHandler: AddInsightHandler;
  private navigationHandler: NavigationHandler;
  private exportHandler: ExportHandler;
  private sessionManager: SessionManager;
  private engine: TractusEngine;

  constructor() {
    this.clearThinkingHandler = new ClearThinkingHandler();
    this.sessionManager = this.clearThinkingHandler.getSessionManager();
    this.addInsightHandler = new AddInsightHandler(this.sessionManager);
    this.navigationHandler = new NavigationHandler(this.sessionManager);
    this.exportHandler = new ExportHandler(this.sessionManager);
    this.engine = new TractusEngine();
  }

  /**
   * Handles tractatus_think MCP tool requests.
   * Routes to appropriate operation handler based on operation type.
   */
  async handle(params: TractusThinkParams): Promise<MCPToolResponse> {
    try {
      this.validateOperation(params);

      switch (params.operation) {
        case 'start':
          return await this.handleStart(params);
        case 'add':
          return await this.handleAdd(params);
        case 'navigate':
          return await this.handleNavigate(params);
        case 'export':
          return await this.handleExport(params);
        case 'analyze':
          return await this.handleAnalyze(params);
        default:
          throw new WittgensteinError(
            `Unknown operation: ${params.operation}`,
            ErrorCode.INVALID_INPUT
          );
      }
    } catch (error) {
      return this.handleError(error);
    }
  }

  private validateOperation(params: TractusThinkParams): void {
    if (!params.operation) {
      throw new WittgensteinError('operation is required', ErrorCode.INVALID_INPUT);
    }
  }

  /**
   * Start a new analysis session.
   */
  private async handleStart(params: TractusThinkParams): Promise<MCPToolResponse> {
    if (!params.concept) {
      throw new WittgensteinError(
        'concept is required for start operation',
        ErrorCode.INVALID_INPUT
      );
    }

    // Use existing clear thinking handler with proper typing
    return this.clearThinkingHandler.handle({
      topic: params.concept,
      thoughts: params.thoughts,
      depth_limit: params.depth_limit,
      style: params.style,
      confidence_threshold: params.confidence_threshold,
    } as any);
  }

  /**
   * Add a proposition to existing analysis.
   */
  private async handleAdd(params: TractusThinkParams): Promise<MCPToolResponse> {
    if (!params.session_id || !params.content) {
      throw new WittgensteinError(
        'session_id and content are required for add operation',
        ErrorCode.INVALID_INPUT
      );
    }

    // Build params object with only defined optional properties for exactOptionalPropertyTypes
    const addParams: any = {
      session_id: params.session_id,
      content: params.content,
      parent_number: params.parent_number ? String(params.parent_number) : null,
    };

    // Only include optional properties if they're defined
    if (params.decomposition_type !== undefined) {
      addParams.decomposition_type = params.decomposition_type;
    }
    if (params.is_atomic !== undefined) {
      addParams.is_atomic = params.is_atomic;
    }
    if (params.confidence !== undefined) {
      addParams.confidence = params.confidence;
    }

    return this.addInsightHandler.handle(addParams);
  }

  /**
   * Navigate through the analysis tree.
   */
  private async handleNavigate(params: TractusThinkParams): Promise<MCPToolResponse> {
    if (!params.session_id || !params.target) {
      throw new WittgensteinError(
        'session_id and target are required for navigate operation',
        ErrorCode.INVALID_INPUT
      );
    }

    const navParams: any = {
      session_id: params.session_id,
      target: params.target,
    };

    if (params.child_index !== undefined) {
      navParams.child_index = params.child_index;
    }

    return this.navigationHandler.handle(navParams);
  }

  /**
   * Export the analysis in various formats.
   */
  private async handleExport(params: TractusThinkParams): Promise<MCPToolResponse> {
    if (!params.session_id) {
      throw new WittgensteinError(
        'session_id is required for export operation',
        ErrorCode.INVALID_INPUT
      );
    }

    const exportParams: any = {
      session_id: params.session_id,
      include_metadata: params.include_metadata,
    };

    // Only include format if it's 'markdown' or 'json' (exportHandler doesn't support 'graphviz' yet)
    if (params.format === 'markdown' || params.format === 'json') {
      exportParams.format = params.format;
    }

    return this.exportHandler.handle(exportParams);
  }

  /**
   * Analyze the structure of the current analysis.
   */
  private async handleAnalyze(params: TractusThinkParams): Promise<MCPToolResponse> {
    if (!params.session_id) {
      throw new WittgensteinError(
        'session_id is required for analyze operation',
        ErrorCode.INVALID_INPUT
      );
    }

    const tree = this.sessionManager.getSession(params.session_id);
    if (!tree) {
      throw new WittgensteinError(
        `Session ${params.session_id} not found`,
        ErrorCode.INVALID_INPUT
      );
    }

    const analysis = this.engine.analyzeStructure(tree);

    // Format the analysis
    const response = `## Structure Analysis

**Total Propositions**: ${analysis.totalPropositions}
**Maximum Depth**: ${analysis.maxDepth}
**Average Branching**: ${analysis.averageBranching.toFixed(2)}
**Logical Completeness**: ${(analysis.logicalCompleteness * 100).toFixed(1)}%

${analysis.structuralIssues.length > 0 ? `### Issues Found:\n${analysis.structuralIssues.map(issue => `- ${issue}`).join('\n')}` : '✅ No structural issues found.'}

${this.generateAnalysisInsights(tree, analysis)}`;

    return {
      content: [
        {
          type: 'text',
          text: response,
        },
      ],
      isError: false,
    };
  }

  /**
   * Generate insights from the structural analysis.
   */
  private generateAnalysisInsights(
    tree: TractusTree,
    analysis: {
      totalPropositions: number;
      maxDepth: number;
      averageBranching: number;
      logicalCompleteness: number;
      structuralIssues: string[];
    }
  ): string {
    const insights: string[] = [];

    // Depth insight
    if (analysis.maxDepth >= 4) {
      insights.push('Deep analysis achieved - consider synthesizing insights from the structure');
    } else if (analysis.maxDepth <= 2) {
      insights.push('Shallow analysis - consider decomposing key propositions further');
    }

    // Branching insight
    if (analysis.averageBranching < 2) {
      insights.push('Linear thinking detected - explore alternative perspectives');
    } else if (analysis.averageBranching > 4) {
      insights.push('Rich branching structure - good conceptual exploration');
    }

    // Completeness insight
    if (analysis.logicalCompleteness < 0.5) {
      insights.push('Many incomplete branches - continue analysis or mark atomic propositions');
    } else if (analysis.logicalCompleteness > 0.8) {
      insights.push('High logical completeness - ready for synthesis and conclusions');
    }

    // Contradiction/tautology check
    const contradictions = tree.metadata.contradictionsFound;
    if (contradictions.length > 0) {
      insights.push(`Found ${contradictions.length} contradictions - resolve for clarity`);
    }

    return insights.length > 0 ? `\n### Insights:\n${insights.map(i => `- ${i}`).join('\n')}` : '';
  }

  private handleError(error: unknown): MCPToolResponse {
    const errorMessage =
      error instanceof WittgensteinError
        ? `${error.message} (Code: ${error.code})`
        : `Unexpected error: ${error instanceof Error ? error.message : String(error)}`;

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
