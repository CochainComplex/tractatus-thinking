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
   * **NEW THINKING ASSISTANT PATTERN**
   * 
   * Initializes a Wittgensteinian logical analysis session. Unlike the old version,
   * this tool creates an EMPTY structure that YOU must fill with propositions
   * using the add_proposition tool.
   * 
   * This follows the same collaborative pattern as sequential-thinking but for
   * logical analysis instead of temporal steps.
   * 
   * @param params - The MCP tool parameters
   * @param params.initial_proposition - The concept or question to analyze (required)
   * @param params.style - Analysis style: "analytical", "exhaustive", or "creative" (optional, default: "analytical")
   * @param params.depth_limit - Maximum depth of analysis (optional, default: 5, max: 10)
   * @param params.confidence_threshold - Minimum confidence for propositions (optional, default: 0.3)
   * 
   * @returns Promise resolving to guidance on how to proceed with analysis
   * 
   * @throws {WittgensteinError} When initial_proposition is empty
   * 
   * @example
   * ```typescript
   * // Initialize analysis
   * const response = await handler.handle({
   *   initial_proposition: "What is consciousness?"
   * });
   * // Response provides session ID and instructions to use add_proposition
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

      // Prepare thinking options
      const options: ThinkOptions = {
        maxDepth: params.depth_limit || 5,
        confidenceThreshold: params.confidence_threshold || 0.3,
        style: params.style || 'analytical',
        silenceBoundaryStrict: true
      };

      // NEW: Initialize empty structure (no content generation)
      const tree = this.engine.initializeSession(params.initial_proposition, options);
      
      // Create session with empty tree
      const sessionId = this.sessionManager.createSession(params.initial_proposition, tree);
      
      // NEW: Provide guidance instead of generated content
      const guidance = this.buildGuidanceResponse(params.initial_proposition, sessionId, options);

      return {
        content: [{
          type: 'text',
          text: guidance
        }],
        isError: false
      };

    } catch (error) {
      const errorMessage = error instanceof WittgensteinError 
        ? `${error.message} (Code: ${error.code})` 
        : `Unexpected error during initialization: ${error instanceof Error ? error.message : String(error)}`;

      return {
        content: [{
          type: 'text',
          text: `Error: ${errorMessage}`
        }],
        isError: true
      };
    }
  }

  /**
   * Builds guidance response for the thinking assistant pattern.
   * Instructs the LLM on how to use the collaborative analysis tools.
   */
  private buildGuidanceResponse(topic: string, sessionId: string, options: ThinkOptions): string {
    return `# 🧠 Wittgensteinian Analysis Initialized

**Topic:** ${topic}
**Session ID:** ${sessionId}
**Style:** ${options.style}

## 📋 How This Works

Unlike tools that generate content for you, this is a **thinking assistant** that helps YOU structure logical analysis using Wittgenstein's Tractatus method.

### 🎯 Your Next Steps:

1. **Add Your First Proposition**
   \`\`\`
   add_proposition({
     "session_id": "${sessionId}",
     "content": "YOUR analysis of what ${topic} is"
   })
   \`\`\`

2. **Then Decompose Further** 
   Add child propositions to break down your analysis:
   \`\`\`
   add_proposition({
     "session_id": "${sessionId}", 
     "parent_number": "1",
     "content": "YOUR analysis of a component/aspect"
   })
   \`\`\`

### 🏗️ Logical Structure

- **Root propositions:** 1, 2, 3...
- **Decompositions:** 1.1, 1.2, 1.11, 1.12... (Tractatus numbering)
- **Siblings must be logically independent** (don't reference each other)
- **Stop at silence boundaries** (metaphysical/ethical limits)

### 🛠️ Available Tools

- **add_proposition**: Add YOUR philosophical content to the structure
- **navigate_proposition**: Move through your analysis tree  
- **export_tractatus**: Export your completed analysis
- **check_structure**: Analyze logical completeness

### 💡 Analysis Suggestions for "${topic}"

Consider starting with:
- What are the essential components or aspects?
- How might this concept be defined or characterized?
- What logical relationships exist within this concept?
- What cases or possibilities does this concept encompass?

**Remember:** You provide all philosophical content. I manage the logical structure, numbering, and validation according to Wittgenstein's method.

Ready to begin your analysis!`;
  }

  /**
   * Get the session manager for use by other handlers.
   * Allows AddPropositionHandler to access existing sessions.
   */
  getSessionManager(): SessionManager {
    return this.sessionManager;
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

}