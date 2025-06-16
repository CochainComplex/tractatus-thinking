import {
  MCPToolResponse,
  TractusThinkParams,
  TractusTree,
  WittgensteinError,
  ErrorCode,
  ReviseParams,
  UndoParams,
  MoveParams,
  QuickParseParams,
} from '../types/index.js';
import { TractusEngine } from '../tractatus/engine.js';
import { SessionManager } from './session-manager.js';
import { ClearThinkingHandler } from './clear_thinking.js';
import { AddInsightHandler } from './add-proposition.js';
import { NavigationHandler } from './navigate.js';
import { ExportHandler } from './export.js';
import { ReviseHandler } from './revise.js';
import { UndoHandler } from './undo.js';
import { MoveHandler } from './move.js';
import { QuickParseHandler } from './quickparse.js';
import { detectBundling } from '../utils/bundling-detector.js';
import { analyzeDecomposition } from '../utils/decomposition-advisor.js';
import { validateTreeBranchIndependence } from '../utils/independence-validator.js';
import { visualizeTreeSummary } from '../utils/structure-visualizer.js';

/**
 * Unified handler for the tractatus_think tool.
 * Consolidates all operations into a single interface.
 */
export class TractusThinkHandler {
  private clearThinkingHandler: ClearThinkingHandler;
  private addInsightHandler: AddInsightHandler;
  private navigationHandler: NavigationHandler;
  private exportHandler: ExportHandler;
  private reviseHandler: ReviseHandler;
  private undoHandler: UndoHandler;
  private moveHandler: MoveHandler;
  private quickParseHandler: QuickParseHandler;
  private sessionManager: SessionManager;
  private engine: TractusEngine;

  constructor() {
    this.clearThinkingHandler = new ClearThinkingHandler();
    this.sessionManager = this.clearThinkingHandler.getSessionManager();
    this.addInsightHandler = new AddInsightHandler(this.sessionManager);
    this.navigationHandler = new NavigationHandler(this.sessionManager);
    this.exportHandler = new ExportHandler(this.sessionManager);

    // NEW HANDLERS
    this.reviseHandler = new ReviseHandler(this.sessionManager);
    this.undoHandler = new UndoHandler(this.sessionManager);
    this.moveHandler = new MoveHandler(this.sessionManager);
    this.quickParseHandler = new QuickParseHandler(this.sessionManager);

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

        // NEW OPERATIONS
        case 'revise':
          return await this.handleRevise(params);
        case 'undo':
          return await this.handleUndo(params);
        case 'move':
          return await this.handleMove(params);
        case 'quickparse':
          return await this.handleQuickParse(params);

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
   * Analyze the structure of the current analysis with enhanced LLM guidance.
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

    // Enhanced analysis with new utilities
    const bundlingAnalysis = this.analyzeBundlingPatterns(tree);
    const decompositionSuggestions = this.analyzeDecompositionOpportunities(tree);
    const independenceIssues = this.analyzeIndependenceViolations(tree);
    const structureVisualization = visualizeTreeSummary(tree);

    // Format the comprehensive analysis
    const response = `## 🔍 Enhanced Structure Analysis

### Core Metrics
**Total Propositions**: ${analysis.totalPropositions}
**Maximum Depth**: ${analysis.maxDepth}
**Average Branching**: ${analysis.averageBranching.toFixed(2)}
**Logical Completeness**: ${(analysis.logicalCompleteness * 100).toFixed(1)}%

### 🧠 LLM Structuring Guidance

${bundlingAnalysis}

${decompositionSuggestions}

${independenceIssues}

### 📊 Structure Visualization
${structureVisualization}

${analysis.structuralIssues.length > 0 ? `### ⚠️ Issues Found:\n${analysis.structuralIssues.map(issue => `- ${issue}`).join('\n')}` : '✅ No structural issues found.'}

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

  /**
   * Analyzes bundling patterns across all propositions in the tree.
   */
  private analyzeBundlingPatterns(tree: TractusTree): string {
    const bundlingIssues: Array<{
      proposition: string;
      content: string;
      alerts: Array<{ type: string; pattern: string; suggestion: string; confidence: number }>;
    }> = [];

    for (const [propNum, prop] of tree.propositions) {
      const alerts = detectBundling(prop.content);
      if (alerts.length > 0) {
        bundlingIssues.push({
          proposition: propNum,
          content: prop.content.substring(0, 50) + (prop.content.length > 50 ? '...' : ''),
          alerts,
        });
      }
    }

    if (bundlingIssues.length === 0) {
      return '#### 🎯 Bundling Analysis: ✅ No bundling patterns detected - propositions appear well-separated';
    }

    let result = `#### 🎯 Bundling Analysis: Found ${bundlingIssues.length} proposition(s) with potential bundling\n\n`;

    bundlingIssues.forEach(issue => {
      result += `**${issue.proposition}**: "${issue.content}"\n`;
      issue.alerts.forEach(alert => {
        result += `   - ${alert.type}: ${alert.pattern} (confidence: ${(alert.confidence * 100).toFixed(0)}%)\n`;
        result += `     💡 ${alert.suggestion}\n`;
      });
      result += '\n';
    });

    return result;
  }

  /**
   * Analyzes decomposition opportunities across the tree.
   */
  private analyzeDecompositionOpportunities(tree: TractusTree): string {
    const opportunities: Array<{
      proposition: string;
      content: string;
      suggestion: any;
    }> = [];

    for (const [propNum, prop] of tree.propositions) {
      const suggestion = analyzeDecomposition(
        prop.content,
        prop.level,
        tree.options.maxDepth,
        prop.metadata.isAtomic
      );

      if (suggestion.recommended && suggestion.confidence > 0.6) {
        opportunities.push({
          proposition: propNum,
          content: prop.content.substring(0, 50) + (prop.content.length > 50 ? '...' : ''),
          suggestion,
        });
      }
    }

    if (opportunities.length === 0) {
      return '#### 🌱 Decomposition Analysis: ✅ No clear decomposition opportunities identified';
    }

    let result = `#### 🌱 Decomposition Analysis: Found ${opportunities.length} decomposition opportunity(ies)\n\n`;

    opportunities.forEach(opp => {
      result += `**${opp.proposition}**: "${opp.content}"\n`;
      result += `   - Reason: ${opp.suggestion.reason}\n`;
      result += `   - Suggested type: ${opp.suggestion.suggestedType}\n`;
      result += `   - 💡 ${opp.suggestion.guidance}\n`;
      if (opp.suggestion.examples && opp.suggestion.examples.length > 0) {
        result += `   - Examples: ${opp.suggestion.examples[0]}\n`;
      }
      result += '\n';
    });

    return result;
  }

  /**
   * Analyzes logical independence violations across the tree.
   */
  private analyzeIndependenceViolations(tree: TractusTree): string {
    const violations: Array<{
      branch: string;
      issues: Array<{ type: string; description: string; severity: string; suggestion: string }>;
    }> = [];

    // Check independence for each branch
    for (const [propNum, prop] of tree.propositions) {
      if (prop.children.length > 1) {
        const issues = validateTreeBranchIndependence(tree, propNum);
        if (issues.length > 0) {
          violations.push({
            branch: propNum,
            issues,
          });
        }
      }
    }

    if (violations.length === 0) {
      return '#### 🔗 Independence Analysis: ✅ No logical independence violations detected';
    }

    let result = `#### 🔗 Independence Analysis: Found ${violations.length} independence violation(s)\n\n`;

    violations.forEach(violation => {
      result += `**Branch ${violation.branch}**: Independence issues between children\n`;
      violation.issues.forEach(issue => {
        const severity = issue.severity === 'error' ? '❌' : '⚠️';
        result += `   ${severity} ${issue.type}: ${issue.description}\n`;
        result += `     💡 ${issue.suggestion}\n`;
      });
      result += '\n';
    });

    return result;
  }

  /**
   * Handle revise operation.
   */
  private async handleRevise(params: TractusThinkParams): Promise<MCPToolResponse> {
    if (!params.session_id || !params.proposition_number || !params.new_content) {
      throw new WittgensteinError(
        'session_id, proposition_number, and new_content are required for revise operation',
        ErrorCode.INVALID_INPUT
      );
    }

    const reviseParams: ReviseParams = {
      session_id: params.session_id,
      proposition_number: params.proposition_number,
      new_content: params.new_content,
      ...(params.preserve_children !== undefined && {
        preserve_children: params.preserve_children,
      }),
      ...(params.validate_coherence !== undefined && {
        validate_coherence: params.validate_coherence,
      }),
    };

    return this.reviseHandler.handle(reviseParams);
  }

  /**
   * Handle undo operation.
   */
  private async handleUndo(params: TractusThinkParams): Promise<MCPToolResponse> {
    if (!params.session_id) {
      throw new WittgensteinError(
        'session_id is required for undo operation',
        ErrorCode.INVALID_INPUT
      );
    }

    const undoParams: UndoParams = {
      session_id: params.session_id,
      ...(params.confirm_orphaning !== undefined && {
        confirm_orphaning: params.confirm_orphaning,
      }),
    };

    return this.undoHandler.handle(undoParams);
  }

  /**
   * Handle move operation.
   */
  private async handleMove(params: TractusThinkParams): Promise<MCPToolResponse> {
    if (!params.session_id || !params.proposition_number) {
      throw new WittgensteinError(
        'session_id and proposition_number are required for move operation',
        ErrorCode.INVALID_INPUT
      );
    }

    const moveParams: MoveParams = {
      session_id: params.session_id,
      proposition_number: params.proposition_number,
      ...(params.new_parent_number !== undefined && {
        new_parent_number: params.new_parent_number,
      }),
      ...(params.new_position !== undefined && { new_position: params.new_position }),
    };

    return this.moveHandler.handle(moveParams);
  }

  /**
   * Handle quickparse operation.
   */
  private async handleQuickParse(params: TractusThinkParams): Promise<MCPToolResponse> {
    if (!params.natural_text) {
      throw new WittgensteinError(
        'natural_text is required for quickparse operation',
        ErrorCode.INVALID_INPUT
      );
    }

    const quickParseParams: QuickParseParams = {
      natural_text: params.natural_text,
      ...(params.session_id !== undefined && { session_id: params.session_id }),
      ...(params.preview_only !== undefined && { preview_only: params.preview_only }),
      ...(params.auto_add !== undefined && { auto_add: params.auto_add }),
      ...(params.parent_number !== undefined && { parent_number: params.parent_number }),
      ...(params.parsing_strategy !== undefined && { parsing_strategy: params.parsing_strategy }),
    };

    return this.quickParseHandler.handle(quickParseParams);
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
