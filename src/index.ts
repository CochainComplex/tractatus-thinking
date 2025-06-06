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

// Configure MCP tools
function createClearThinkingTool(): unknown {
  return {
    name: 'clear_thinking',
    description:
      "Clear thinking: collaborative mode (empty structure) or quick mode (instant analysis with 'thoughts' parameter)",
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
    description: 'Navigate through your organized ideas in a thinking session',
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
    description: 'Export your organized thinking session in various formats',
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
          enum: ['markdown', 'json', 'latex', 'graphviz'],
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
    description:
      'Add YOUR insight to the thinking structure. Tool manages smart numbering and validates organization.',
    inputSchema: {
      type: 'object',
      properties: {
        session_id: {
          type: 'string',
          description: 'The session ID from clear_thinking',
        },
        content: {
          type: 'string',
          description: 'YOUR insight or thought (the tool does not generate content)',
        },
        parent_number: {
          type: 'string',
          description: 'Parent idea number (e.g., "1.2") or null for root',
        },
        decomposition_type: {
          type: 'string',
          description: 'Type of breakdown',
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
          description: 'Your confidence in this insight (0-1)',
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
    description: 'Analyze the logical structure and completeness of your analysis',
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
