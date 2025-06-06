import {
  MCPToolResponse,
  TractusThinkParams,
  ThinkOptions,
  DecompositionType,
  WittgensteinError,
  ErrorCode,
} from '../types/index.js';
import { TractusEngine } from '../tractatus/engine.js';
import { Formatter } from '../utils/formatter.js';
import { SessionManager } from './session-manager.js';

/**
 * MCP tool handler for the clear_thinking tool.
 *
 * This handler implements clear conceptual analysis functionality,
 * creating new thinking sessions and generating hierarchical idea structures
 * for understanding "what something is" rather than "how to do something".
 *
 * @example
 * ```typescript
 * const handler = new ClearThinkingHandler();
 * const response = await handler.handle({
 *   topic: "What is consciousness?",
 *   style: "analytical",
 *   depth_limit: 5
 * });
 * console.log(response.content[0].text); // Formatted analysis
 * ```
 */
export class ClearThinkingHandler {
  private engine: TractusEngine;
  private formatter: Formatter;
  private sessionManager: SessionManager;

  /**
   * Creates a new ClearThinkingHandler with initialized dependencies.
   *
   * Sets up the analysis engine for clear thinking, Formatter for output
   * generation, and SessionManager for session lifecycle management.
   */
  constructor() {
    this.engine = new TractusEngine();
    this.formatter = new Formatter();
    this.sessionManager = new SessionManager();
  }

  /**
   * **CLEAR THINKING ASSISTANT**
   *
   * Two modes:
   * 1. Regular mode: Creates empty structure for collaborative thinking
   * 2. Quick mode: Instant analysis when 'thoughts' parameter provided
   *
   * @param params.topic - The concept or question to understand (required)
   * @param params.thoughts - Optional: Your raw thoughts for instant analysis
   * @param params.style - Analysis style (optional, default: "analytical")
   * @param params.depth_limit - Maximum depth (optional, default: 5, max: 10)
   */
  async handle(params: TractusThinkParams): Promise<MCPToolResponse> {
    try {
      // Validate parameters
      const topic = params.initial_proposition || (params as any).topic;
      const thoughts = (params as any).thoughts;

      if (!topic || topic.trim().length === 0) {
        throw new WittgensteinError(
          'topic is required and cannot be empty',
          ErrorCode.GENERATION_ERROR
        );
      }

      // Prepare thinking options
      const options: ThinkOptions = {
        maxDepth: params.depth_limit || 5,
        confidenceThreshold: params.confidence_threshold || 0.3,
        style: params.style || 'analytical',
        silenceBoundaryStrict: true,
      };

      // Quick mode: instant analysis
      if (thoughts && thoughts.trim().length > 0) {
        return this.handleQuickAnalysis(topic, thoughts, options);
      }

      // Regular mode: collaborative thinking
      const tree = this.engine.initializeSession(topic, options);
      const sessionId = this.sessionManager.createSession(topic, tree);
      const guidance = this.buildGuidanceResponse(topic, sessionId);

      return {
        content: [
          {
            type: 'text',
            text: guidance,
          },
        ],
        isError: false,
      };
    } catch (error) {
      const errorMessage =
        error instanceof WittgensteinError
          ? `${error.message} (Code: ${error.code})`
          : `Unexpected error during initialization: ${error instanceof Error ? error.message : String(error)}`;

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

  /**
   * Handles quick analysis mode - instant structured thinking.
   */
  private async handleQuickAnalysis(
    topic: string,
    thoughts: string,
    options: ThinkOptions
  ): Promise<MCPToolResponse> {
    try {
      // Create session for the analysis
      const tree = this.engine.initializeSession(topic, options);
      const sessionId = this.sessionManager.createSession(topic, tree);

      // Parse thoughts into structured insights
      const insights = this.parseThoughtsIntoInsights(thoughts);

      // Add insights to the tree
      for (let i = 0; i < insights.length; i++) {
        const insight = insights[i];
        this.engine.addProposition(tree, insight.content, insight.parent, {
          decompositionType: DecompositionType.ANALYSIS,
          confidence: 0.8,
        });
      }

      // Generate structured output
      const structuredOutput = this.formatter.format(tree, {
        format: 'markdown',
        includeMetadata: false,
      });

      return {
        content: [
          {
            type: 'text',
            text: `# 💭 ${topic} - Organized

${structuredOutput}

**Session ID:** ${sessionId} (for further refinement)`,
          },
        ],
        isError: false,
      };
    } catch (error) {
      throw new WittgensteinError(
        `Quick analysis failed: ${error instanceof Error ? error.message : String(error)}`,
        ErrorCode.GENERATION_ERROR
      );
    }
  }

  /**
   * Parses raw thoughts into structured insights with hierarchy.
   */
  private parseThoughtsIntoInsights(
    thoughts: string
  ): Array<{ content: string; parent: string | null }> {
    const lines = thoughts.split('\n').filter(line => line.trim().length > 0);
    const insights: Array<{ content: string; parent: string | null }> = [];

    // Simple parsing strategy: first line becomes main idea, rest become parts
    if (lines.length === 0) return insights;

    // Main insight
    insights.push({
      content: lines[0].trim(),
      parent: null,
    });

    // Sub-insights
    for (let i = 1; i < Math.min(lines.length, 5); i++) {
      insights.push({
        content: lines[i].trim(),
        parent: '1',
      });
    }

    return insights;
  }

  /**
   * Builds guidance response for the clear thinking assistant.
   * Instructs on how to use the collaborative analysis tools.
   */
  private buildGuidanceResponse(topic: string, sessionId: string): string {
    const header = this.buildGuidanceHeader(topic, sessionId);
    const numberingGuide = this.buildNumberingGuide();
    const quickStart = this.buildQuickStartGuide(topic, sessionId);
    const rules = this.buildStructureRules();

    return `${header}\n${numberingGuide}\n${quickStart}\n${rules}`;
  }

  private buildGuidanceHeader(topic: string, sessionId: string): string {
    return `# 💭 Let's think clearly about: ${topic}

**Session:** ${sessionId}

Ready to organize your thoughts. Add your first insight:`;
  }

  private buildNumberingGuide(): string {
    return ``;
  }

  private buildQuickStartGuide(topic: string, sessionId: string): string {
    return `\`\`\`
add_insight({
  "session_id": "${sessionId}",
  "content": "Your thoughts on what this means"
})
\`\`\``;
  }

  private buildStructureRules(): string {
    return ``;
  }

  /**
   * Get the session manager for use by other handlers.
   * Allows AddInsightHandler to access existing sessions.
   */
  getSessionManager(): SessionManager {
    return this.sessionManager;
  }

  private generateNavigationInstructions(sessionId: string, tree: any): string {
    let instructions = `\n## Navigation\n`;
    instructions += `- **Navigate:** Use \`navigate_ideas\` with session ID \`${sessionId}\`\n`;
    instructions += `- **Export:** Use \`export_thinking\` with session ID \`${sessionId}\`\n`;

    if (tree.propositions.size > 1) {
      instructions += `- **Ideas:** ${tree.propositions.size} insights organized, max depth ${tree.metadata.maxDepth}\n`;

      // Show available navigation targets
      const childIdeas = Array.from(tree.propositions.keys())
        .filter(num => num !== '1')
        .slice(0, 5); // Show first 5 child ideas

      if (childIdeas.length > 0) {
        instructions += `- **Quick Navigate to:** ${childIdeas.join(', ')}${childIdeas.length >= 5 ? '...' : ''}\n`;
      }
    }

    return instructions;
  }

  private generateBoundaryInfo(tree: any): string {
    if (tree.metadata.silenceBoundariesHit.length === 0) {
      return '';
    }

    let info = `\n## 🛑 Natural Limits Reached\n`;
    tree.metadata.silenceBoundariesHit.forEach((boundary: string) => {
      info += `- **${boundary}**: Some things can't be analyzed further\n`;
    });

    info += `\n*Some concepts reach natural boundaries where clear thinking must stop.*\n`;

    return info;
  }
}
