#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  CallToolRequest,
  ErrorCode,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';

// Import handlers
import { ClearThinkingHandler, AddInsightHandler } from './handlers/index.js';
import { NavigationHandler } from './handlers/navigate.js';
import { ExportHandler } from './handlers/export.js';
import { SessionManager } from './handlers/session-manager.js';
import { WittgensteinError } from './types/index.js';

// Global session manager
const sessionManager = new SessionManager();

// Initialize handlers with shared session manager
const clearThinkingHandler = new ClearThinkingHandler();
const addInsightHandler = new AddInsightHandler(clearThinkingHandler.getSessionManager());
const navigationHandler = new NavigationHandler(clearThinkingHandler.getSessionManager());
const exportHandler = new ExportHandler(clearThinkingHandler.getSessionManager());

const server = new Server(
  {
    name: 'wittgenstein-thinking',
    version: '2.0.0', // Major version bump for thinking assistant transformation
    description:
      'Clear thinking assistant - helps organize and understand concepts (YOU provide insights)',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Comprehensive tool descriptions
const CLEAR_THINKING_DESCRIPTION = `Hierarchical thought organizer using Wittgenstein's Tractatus Logico-Philosophicus structure.

This tool provides a structured canvas for complex thinking using numbered propositions (1, 1.1, 1.11, etc.). Like Wittgenstein's ladder, it helps you climb to understanding through logical decomposition.

CRITICAL: This tool organizes thoughts—it does NOT guide thinking. As the LLM, YOU must:
- Ask probing questions to elicit insights from users
- Decide what to decompose and when to stop
- Synthesize patterns from the structure you build
- Guide users to conclusions based on the analysis

When to use this tool:
- Making complex decisions with multiple factors
- Analyzing philosophical or ethical questions  
- Understanding systems with hierarchical components
- Comparing multiple perspectives systematically
- Breaking down abstract concepts into concrete parts
- When you need to see the logical structure clearly

When NOT to use this tool:
- Simple step-by-step procedures (use sequential thinking instead)
- Quick factual questions
- When linear progression is more important than hierarchy

How to use this tool effectively:

1. BUILD PHASE - Create the structure:
   - Start with main propositions (1, 2, 3...)
   - Ask targeted questions to elicit key factors
   - Decompose complex ideas (1.1, 1.2...)
   - Add detail where needed (1.11, 1.12...)
   - Stop when you have sufficient structure

2. ANALYZE PHASE - Examine the structure:
   - Look for patterns across branches
   - Identify tensions or contradictions
   - Note which factors seem most significant
   - Consider what's missing

3. SYNTHESIZE PHASE - Draw insights:
   - "Looking at this structure, I see..."
   - "The key tension appears to be..."
   - "Three patterns emerge..."
   - Connect insights across branches

4. CONCLUDE PHASE - Guide to action:
   - For decisions: "Based on this analysis..."
   - For problems: "The solution path involves..."
   - For concepts: "We can understand this as..."

Example interaction:
User: "Should I change careers?"
You: "Let's map out the key factors. What draws you to consider this change?"
[Store response as 1]
You: "What concerns you about making this change?"
[Store response as 2]  
You: "Tell me about the financial implications..."
[Store as 2.1]
[Continue building...]
You: "Looking at this structure, I see that your main tension is between personal fulfillment (1.2) and financial security (2.1). The key question becomes..."

Remember: This tool is like a sophisticated whiteboard. It doesn't tell you what to write or how to think—it simply ensures your thoughts are organized with crystal clarity. Use it to build understanding, then step back and synthesize what you've built.`;

const ADD_INSIGHT_DESCRIPTION = `Add YOUR insights to the hierarchical thinking structure.

IMPORTANT: YOU (the LLM) provide all thinking content. This tool only handles:
- Smart Tractatus numbering (1, 1.1, 1.11, etc.)
- Structural validation and organization
- Logical relationship detection

Your role as the LLM:
- Formulate clear, specific propositions
- Decide where each insight fits in the hierarchy  
- Choose appropriate decomposition types
- Assess your confidence in each statement
- Build toward comprehensive understanding

Use this tool to:
- Add main propositions (stored as 1, 2, 3...)
- Break down complex ideas (1.1, 1.2, 1.3...)
- Add supporting details (1.11, 1.12...)
- Explore implications and clarifications
- Build a complete logical structure

Best practices:
- Be specific and clear in your propositions
- Use parent_number to place insights logically
- Choose decomposition_type that fits your analysis
- Set confidence based on your certainty (0.1-1.0)
- Mark atomic propositions when they can't be broken down further

Remember: You're the thinker, this tool is your intelligent organizer.`;

const NAVIGATE_IDEAS_DESCRIPTION = `Navigate through the hierarchical thinking structure you've built.

Use this tool to:
- Move between different parts of your analysis
- Review specific propositions and their relationships
- Check the logical flow and structure
- Find gaps or inconsistencies in your thinking
- Get context for where you are in the hierarchy

Navigation options:
- Jump to specific propositions by number (e.g., "1.2")
- Move to parent/child relationships
- Browse siblings at the same level
- Return to root view

Perfect for the ANALYZE phase when you need to:
- Examine patterns across branches
- Identify structural issues
- Review the logical flow
- Prepare for synthesis

Remember: This shows you the structure you've built so you can better understand and synthesize it.`;

const EXPORT_THINKING_DESCRIPTION = `Export your completed thinking analysis in clean, shareable formats.

Use this tool to:
- Generate clean documentation of your analysis
- Share the structured thinking with others
- Create permanent records of complex decisions
- Prepare formal presentations of your insights

Export formats:
- Markdown: Clean, readable format for sharing
- JSON: Structured data for further processing
- GraphViz: Visual tree diagrams of the hierarchy

Perfect for the CONCLUDE phase when you:
- Have completed your analysis
- Want to share insights with others
- Need documentation for decisions
- Want visual representation of the structure

Include metadata to show:
- Session creation details
- Analysis depth and complexity
- Your confidence assessments
- Logical relationships discovered

Remember: Export only when your analysis is complete and you've synthesized insights from the structure.`;

const CHECK_STRUCTURE_DESCRIPTION = `Analyze the logical structure and completeness of your thinking analysis.

Use this tool to:
- Assess the quality and completeness of your analysis
- Identify gaps or imbalances in your structure
- Get metrics on depth, breadth, and logical consistency
- Prepare for synthesis by understanding what you've built

Perfect for transitioning from BUILD to ANALYZE phase:
- Check if you have sufficient structure for analysis
- Identify areas that need more development
- Ensure logical consistency across branches
- Prepare for meaningful synthesis

The analysis shows:
- Total propositions and structure depth
- Branching patterns and balance
- Logical completeness indicators
- Structural issues to address

Use this insight to decide:
- Whether to continue building structure
- Which areas need more development
- When you're ready to synthesize insights
- How to guide your analysis forward

Remember: Structure analysis helps you understand what you've built so you can synthesize it effectively.`;

// Configure MCP tools
function createClearThinkingTool(): unknown {
  return {
    name: 'clear_thinking',
    description: CLEAR_THINKING_DESCRIPTION,
    inputSchema: {
      type: 'object',
      properties: {
        topic: {
          type: 'string',
          description: 'The concept or question to understand (e.g., "What is consciousness?")',
        },
        thoughts: {
          type: 'string',
          description: 'Optional: Your raw thoughts for instant analysis (quick mode)',
        },
        depth_limit: {
          type: 'number',
          description: 'Maximum depth of analysis (default: 5)',
          minimum: 1,
          maximum: 10,
          default: 5,
        },
        style: {
          type: 'string',
          description: 'Analysis style',
          enum: ['analytical', 'exhaustive', 'creative'],
          default: 'analytical',
        },
        confidence_threshold: {
          type: 'number',
          description: 'Minimum confidence for propositions (default: 0.3)',
          minimum: 0.1,
          maximum: 1.0,
          default: 0.3,
        },
      },
      required: ['topic'],
    },
  };
}

function createNavigateTool(): unknown {
  return {
    name: 'navigate_ideas',
    description: NAVIGATE_IDEAS_DESCRIPTION,
    inputSchema: {
      type: 'object',
      properties: {
        session_id: {
          type: 'string',
          description: 'The session ID from clear_thinking',
        },
        target: {
          type: 'string',
          description:
            'Navigation target: idea number (e.g., "1.2"), "parent", "child", "sibling", or "root"',
        },
        child_index: {
          type: 'number',
          description: 'Index of child to navigate to (when target is "child")',
          minimum: 0,
        },
      },
      required: ['session_id', 'target'],
    },
  };
}

function createExportTool(): unknown {
  return {
    name: 'export_thinking',
    description: EXPORT_THINKING_DESCRIPTION,
    inputSchema: {
      type: 'object',
      properties: {
        session_id: {
          type: 'string',
          description: 'The session ID from clear_thinking',
        },
        format: {
          type: 'string',
          description: 'Export format',
          enum: ['markdown', 'json', 'graphviz'],
          default: 'markdown',
        },
        include_metadata: {
          type: 'boolean',
          description: 'Include technical metadata in export',
          default: false,
        },
        include_philosophy: {
          type: 'boolean',
          description: 'Include philosophical annotations',
          default: true,
        },
      },
      required: ['session_id'],
    },
  };
}

// NEW TOOL: add_insight - LLM provides insights
function createAddInsightTool(): unknown {
  return {
    name: 'add_insight',
    description: ADD_INSIGHT_DESCRIPTION,
    inputSchema: {
      type: 'object',
      properties: {
        session_id: {
          type: 'string',
          description: 'The session ID from clear_thinking',
        },
        content: {
          type: 'string',
          description:
            'YOUR formulated insight or proposition. Be clear and specific. The tool organizes, YOU provide all thinking content.',
        },
        parent_number: {
          type: 'string',
          description: 'Parent idea number (e.g., "1.2") or null for root',
        },
        decomposition_type: {
          type: 'string',
          description:
            'Type of logical breakdown: analysis (parts), clarification (meaning), implication (consequences), negation (what it is NOT), cases (examples)',
          enum: ['analysis', 'clarification', 'implication', 'negation', 'cases'],
          default: 'analysis',
        },
        is_atomic: {
          type: 'boolean',
          description: 'Whether this idea cannot be broken down further',
          default: false,
        },
        confidence: {
          type: 'number',
          description:
            'YOUR confidence in this proposition (0.1-1.0). Reflects how certain YOU are about this insight, not its importance.',
          minimum: 0,
          maximum: 1,
        },
      },
      required: ['session_id', 'content'],
    },
  };
}

// NEW TOOL: check_structure - analyze logical completeness
function createCheckStructureTool(): unknown {
  return {
    name: 'check_structure',
    description: CHECK_STRUCTURE_DESCRIPTION,
    inputSchema: {
      type: 'object',
      properties: {
        session_id: {
          type: 'string',
          description: 'The session ID to analyze',
        },
      },
      required: ['session_id'],
    },
  };
}

function createToolsResponse(): { tools: Array<unknown> } {
  return {
    tools: [
      createClearThinkingTool(),
      createAddInsightTool(), // NEW: LLM adds insights
      createNavigateTool(),
      createExportTool(),
      createCheckStructureTool(), // NEW: Structure analysis
    ],
  };
}

server.setRequestHandler(ListToolsRequestSchema, () => createToolsResponse());

async function handleToolCall(
  request: CallToolRequest
): Promise<import('./types/index.js').MCPToolResponse> {
  const { name, arguments: args } = request.params;

  switch (name) {
    case 'clear_thinking':
      return await clearThinkingHandler.handle(
        args as unknown as import('./types/index.js').TractusThinkParams
      );

    case 'add_insight':
      return await addInsightHandler.handle(
        args as unknown as import('./types/index.js').AddPropositionParams
      );

    case 'navigate_ideas':
      return await navigationHandler.handle(
        args as unknown as import('./types/index.js').NavigateParams
      );

    case 'export_thinking':
      return await exportHandler.handle(args as unknown as import('./types/index.js').ExportParams);

    case 'check_structure': {
      // Simple inline handler for structure checking
      const tree = clearThinkingHandler
        .getSessionManager()
        .getSession((args as { session_id: string }).session_id);
      if (!tree) {
        throw new McpError(ErrorCode.InvalidRequest, 'Session not found');
      }
      const analysis = new (await import('./tractatus/engine.js')).TractusEngine().analyzeStructure(
        tree
      );
      return {
        content: [
          {
            type: 'text',
            text: `# 🔍 Structure Analysis\n\n${JSON.stringify(analysis, null, 2)}`,
          },
        ],
        isError: false,
      };
    }

    default:
      throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
  }
}

server.setRequestHandler(CallToolRequestSchema, async (request: CallToolRequest) => {
  try {
    const result = await handleToolCall(request);

    return {
      content: result.content,
      isError: result.isError,
    };
  } catch (error) {
    if (error instanceof WittgensteinError) {
      throw new McpError(ErrorCode.InvalidRequest, `${error.message} (Code: ${error.code})`);
    }

    if (error instanceof McpError) {
      throw error;
    }

    throw new McpError(
      ErrorCode.InternalError,
      `Unexpected error: ${error instanceof Error ? error.message : String(error)}`
    );
  }
});

// Session cleanup - clean up expired sessions every 5 minutes
setInterval(
  () => {
    sessionManager.cleanupSessions();
  },
  5 * 60 * 1000
);

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);

  // Logging for debug mode
  if (process.env['DEBUG'] !== undefined && process.env['DEBUG'] !== '') {
    console.error('🧠 Wittgenstein MCP Server started');
    console.error('📚 Tools: clear_thinking, add_insight, navigate_ideas, export_thinking');
    console.error('🔄 Session cleanup interval: 5 minutes');
  }
}

main().catch(error => {
  console.error('Server error:', error);
  process.exit(1);
});
