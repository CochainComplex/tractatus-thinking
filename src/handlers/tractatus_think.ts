import { 
  MCPToolResponse, 
  TractusThinkParams,
  ThinkOptions,
  WittgensteinError,
  ErrorCode 
} from '../types/index.js';
import { TractusEngine } from '../tractatus/engine.js';
import { Formatter } from '../utils/formatter.js';
import { SessionManager } from './session-manager.js';

/**
 * MCP tool handler for the tractatus_think tool.
 * 
 * This handler implements the primary philosophical analysis functionality,
 * creating new thinking sessions and generating hierarchical proposition structures
 * using Wittgenstein's Tractatus method.
 * 
 * @example
 * ```typescript
 * const handler = new TractusThinkHandler();
 * const response = await handler.handle({
 *   initial_proposition: "What is consciousness?",
 *   style: "analytical",
 *   depth_limit: 5
 * });
 * console.log(response.content[0].text); // Formatted analysis
 * ```
 */
export class TractusThinkHandler {
  private engine: TractusEngine;
  private formatter: Formatter;
  private sessionManager: SessionManager;

  /**
   * Creates a new TractusThinkHandler with initialized dependencies.
   * 
   * Sets up the TractusEngine for philosophical analysis, Formatter for output
   * generation, and SessionManager for session lifecycle management.
   */
  constructor() {
    this.engine = new TractusEngine();
    this.formatter = new Formatter();
    this.sessionManager = new SessionManager();
  }

  /**
   * Handles tractatus_think MCP tool requests.
   * 
   * Analyzes a philosophical concept and creates a persistent session for navigation
   * and export. The analysis follows Wittgenstein's Tractatus method with authentic
   * numbering (1, 1.1, 1.11) and respect for silence boundaries.
   * 
   * @param params - The MCP tool parameters
   * @param params.initial_proposition - The concept or question to analyze (required)
   * @param params.style - Analysis style: "analytical", "exhaustive", or "creative" (optional, default: "analytical")
   * @param params.depth_limit - Maximum depth of analysis (optional, default: 5, max: 10)
   * @param params.confidence_threshold - Minimum confidence for propositions (optional, default: 0.3)
   * 
   * @returns Promise resolving to MCP tool response with formatted analysis and session ID
   * 
   * @throws {WittgensteinError} When initial_proposition is empty or analysis fails
   * 
   * @example
   * ```typescript
   * // Basic analysis
   * const response = await handler.handle({
   *   initial_proposition: "What is knowledge?"
   * });
   * 
   * // Advanced analysis with custom parameters
   * const response = await handler.handle({
   *   initial_proposition: "What is the nature of consciousness?",
   *   style: "exhaustive",
   *   depth_limit: 8,
   *   confidence_threshold: 0.4
   * });
   * 
   * // Extract session ID for further operations
   * const sessionIdMatch = response.content[0].text.match(/Session ID:\*\* ([a-f0-9-]{36})/);
   * const sessionId = sessionIdMatch?.[1];
   * ```
   */
  async handle(params: TractusThinkParams): Promise<MCPToolResponse> {
    try {
      // Validate parameters
      if (!params.initial_proposition || params.initial_proposition.trim().length === 0) {
        throw new WittgensteinError(
          'initial_proposition is required and cannot be empty',
          ErrorCode.GENERATION_ERROR
        );
      }

      // Prepare thinking options - map from MCP params to internal options
      const options: ThinkOptions = {
        maxDepth: params.depth_limit || 5,
        confidenceThreshold: params.confidence_threshold || 0.3,
        style: params.style || 'analytical',
        silenceBoundaryStrict: true
      };

      // Generate thinking tree using TractusEngine
      const tree = this.engine.think(params.initial_proposition, options);
      
      // Create session for this thinking session
      const sessionId = this.sessionManager.createSession(params.initial_proposition, tree);
      
      // Format output using the formatter
      const formattedOutput = this.formatter.format(tree);

      // Prepare comprehensive response with navigation instructions
      const responseText = `# Tractatus Analysis: ${params.initial_proposition}\n\n` +
                          `**Session ID:** ${sessionId}\n\n` +
                          formattedOutput + 
                          this.generateNavigationInstructions(sessionId, tree) +
                          this.generateSilenceBoundaryInfo(tree);

      return {
        content: [{
          type: 'text',
          text: responseText
        }],
        isError: false
      };

    } catch (error) {
      const errorMessage = error instanceof WittgensteinError 
        ? `${error.message} (Code: ${error.code})` 
        : `Unexpected error during thinking: ${error instanceof Error ? error.message : String(error)}`;

      return {
        content: [{
          type: 'text',
          text: `Error: ${errorMessage}`
        }],
        isError: true
      };
    }
  }

  private generateNavigationInstructions(sessionId: string, tree: any): string {
    let instructions = `\n\n## Navigation\n`;
    instructions += `- **Navigate:** Use \`navigate_proposition\` with session ID \`${sessionId}\`\n`;
    instructions += `- **Export:** Use \`export_tractatus\` with session ID \`${sessionId}\`\n`;
    
    if (tree.propositions.size > 1) {
      instructions += `- **Tree Structure:** ${tree.propositions.size} propositions, max depth ${tree.metadata.maxDepth}\n`;
      
      // Show available navigation targets
      const childPropositions = Array.from(tree.propositions.keys())
        .filter(num => num !== '1')
        .slice(0, 5); // Show first 5 child propositions
      
      if (childPropositions.length > 0) {
        instructions += `- **Quick Navigate to:** ${childPropositions.join(', ')}${childPropositions.length >= 5 ? '...' : ''}\n`;
      }
    }
    
    return instructions;
  }

  private generateSilenceBoundaryInfo(tree: any): string {
    if (tree.metadata.silenceBoundariesHit.length === 0) {
      return '';
    }

    let info = `\n\n## 🤫 Silence Boundaries Encountered\n`;
    tree.metadata.silenceBoundariesHit.forEach((boundary: string) => {
      info += `- **${boundary}**: Analysis stopped at metaphysical/ethical limits\n`;
    });
    
    info += `\n*"Whereof one cannot speak, thereof one must be silent." - Tractatus 7*\n`;
    
    return info;
  }

  /**
   * Returns the session manager instance for external access.
   * 
   * Used by other handlers (navigation, export) to access the same session
   * storage and maintain consistency across tool operations.
   * 
   * @returns The SessionManager instance used by this handler
   * 
   * @example
   * ```typescript
   * const thinkHandler = new TractusThinkHandler();
   * const sessionManager = thinkHandler.getSessionManager();
   * 
   * // Share with other handlers
   * const navHandler = new NavigationHandler(sessionManager);
   * const exportHandler = new ExportHandler(sessionManager);
   * ```
   */
  getSessionManager(): SessionManager {
    return this.sessionManager;
  }
}