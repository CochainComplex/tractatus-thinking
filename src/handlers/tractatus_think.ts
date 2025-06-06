import {
  MCPToolResponse,
  TractusThinkParams,
  ThinkOptions,
  WittgensteinError,
  ErrorCode,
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
        silenceBoundaryStrict: true,
      };

      // NEW: Initialize empty structure (no content generation)
      const tree = this.engine.initializeSession(params.initial_proposition, options);

      // Create session with empty tree
      const sessionId = this.sessionManager.createSession(params.initial_proposition, tree);

      // NEW: Provide guidance instead of generated content
      const guidance = this.buildGuidanceResponse(params.initial_proposition, sessionId, options);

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
   * Builds guidance response for the thinking assistant pattern.
   * Instructs the LLM on how to use the collaborative analysis tools.
   */
  private buildGuidanceResponse(topic: string, sessionId: string, options: ThinkOptions): string {
    const header = this.buildGuidanceHeader(topic, sessionId, options);
    const numberingGuide = this.buildNumberingGuide();
    const quickStart = this.buildQuickStartGuide(topic, sessionId);
    const rules = this.buildStructureRules();

    return `${header}\n${numberingGuide}\n${quickStart}\n${rules}`;
  }

  private buildGuidanceHeader(topic: string, sessionId: string, options: ThinkOptions): string {
    return `# 🧠 Clear Thinking Assistant Initialized

**Topic:** ${topic}
**Session ID:** ${sessionId}
**Style:** ${options.style}

## 🎯 What This Does

This helps you **think more clearly about concepts** by breaking them down systematically. Unlike regular brainstorming, it:

✅ **Prevents circular thinking** - Catches when you're going in circles
✅ **Reveals what you're assuming** - Shows hidden assumptions you might miss
✅ **Keeps ideas organized** - Ensures each thought builds properly on others
✅ **Avoids mental traps** - Prevents getting stuck or confused

## 🔄 When To Use This vs Sequential Thinking

| **Use Clear Thinking For:** | **Use Sequential Thinking For:** |
|----------------------------|----------------------------------|
| "**What does** machine learning mean?" | "**How do I** build a model?" |
| "**What is** consciousness really?" | "**How do I** research this?" |
| "**What makes something** secure?" | "**How do I** secure the system?" |
| Understanding ideas | Planning actions |
| Breaking down concepts | Step-by-step process |

## 📋 How It Works

This is a **thinking assistant** that helps you understand concepts clearly by organizing your thoughts and catching common thinking mistakes.`;
  }

  private buildNumberingGuide(): string {
    return `## 🔢 Organization System (Important!)

\`\`\`
📍 STRUCTURED THINKING - How Ideas Connect:

Main ideas:          1, 2, 3, 4...
Parts of idea 1:     1.1, 1.2, 1.3...  
Details of 1.1:      1.11, 1.12, 1.13... (NOT 1.1.1!)
Finer details:       1.111, 1.112, 1.113...

Example:
1    Main insight about X
1.1  First important part  
1.11 Detail about this part
1.12 Another detail  
1.2  Second important part
1.21 Detail about this part
2    Different main insight
21   Part of this insight (note: 21, not 2.1)
\`\`\``;
  }

  private buildQuickStartGuide(topic: string, sessionId: string): string {
    return `### 🎯 Your Next Steps:

1. **Share Your First Insight**
   \`\`\`
   add_proposition({
     "session_id": "${sessionId}",
     "content": "YOUR thoughts on what ${topic} means"
   })
   \`\`\` 
   → This becomes idea **1**

2. **Break It Down** 
   \`\`\`
   add_proposition({
     "session_id": "${sessionId}", 
     "parent_number": "1",
     "content": "YOUR thoughts on one part of this"
   })
   \`\`\`
   → This becomes idea **1.1**

### 💡 Understanding "${topic}" Step by Step

Think clearly about what this means:
- **Step 1**: What IS this concept really? (becomes idea 1)
- **Step 2**: What are the important parts? (becomes 1.1, 1.2, 1.3...)
- **Step 3**: Explore each part (1.11, 1.12...)

**Goal**: Build clear understanding by organizing your thoughts and avoiding confusion`;
  }

  private buildStructureRules(): string {
    return `### 🏗️ How To Think Clearly (Keep It Simple)

- **Keep ideas separate**: 1.1 and 1.2 should explore different aspects
- **Build logically**: Each level should break down the level above it  
- **Know when to stop**: Some things are basic facts that can't be broken down further

### 🛠️ Available Tools

- **add_proposition**: Add YOUR insights and thoughts
- **navigate_proposition**: Move through your ideas
- **export_tractatus**: Export your thinking
- **check_structure**: See how your ideas connect

**Think of this as:** Smart thinking assistant that organizes your thoughts and prevents confusion

Ready to think clearly about your topic!`;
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
