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
import { TractusThinkHandler } from './handlers/tractatus_think.js';
import { NavigationHandler } from './handlers/navigate.js';
import { ExportHandler } from './handlers/export.js';
import { SessionManager } from './handlers/session-manager.js';
import { WittgensteinError } from './types/index.js';

// Global session manager
const sessionManager = new SessionManager();

// Initialize handlers with shared session manager
const tractusThinkHandler = new TractusThinkHandler();
const navigationHandler = new NavigationHandler(tractusThinkHandler.getSessionManager());
const exportHandler = new ExportHandler(tractusThinkHandler.getSessionManager());

const server = new Server(
  {
    name: 'wittgenstein-thinking',
    version: '1.0.0',
    description: "MCP server for Wittgenstein's hierarchical thinking methodology",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Configure MCP tools
function createTractusThinkTool(): unknown {
  return {
    name: 'tractatus_think',
    description:
      "Analyze concepts using Wittgenstein's Tractus method - hierarchical logical decomposition",
    inputSchema: {
      type: 'object',
      properties: {
        initial_proposition: {
          type: 'string',
          description: 'The concept or statement to analyze (e.g., "What is consciousness?")',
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
      required: ['initial_proposition'],
    },
  };
}

function createNavigateTool(): unknown {
  return {
    name: 'navigate_proposition',
    description: 'Navigate through the hierarchical proposition tree of a thinking session',
    inputSchema: {
      type: 'object',
      properties: {
        session_id: {
          type: 'string',
          description: 'The session ID from tractatus_think',
        },
        target: {
          type: 'string',
          description:
            'Navigation target: proposition number (e.g., "1.2"), "parent", "child", "sibling", or "root"',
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
    name: 'export_tractatus',
    description: 'Export a thinking session in various formats (markdown, JSON, LaTeX, Graphviz)',
    inputSchema: {
      type: 'object',
      properties: {
        session_id: {
          type: 'string',
          description: 'The session ID from tractatus_think',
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

function createToolsResponse(): { tools: Array<unknown> } {
  return {
    tools: [createTractusThinkTool(), createNavigateTool(), createExportTool()],
  };
}

server.setRequestHandler(ListToolsRequestSchema, () => createToolsResponse());

async function handleToolCall(
  request: CallToolRequest
): Promise<import('./types/index.js').MCPToolResponse> {
  const { name, arguments: args } = request.params;

  switch (name) {
    case 'tractatus_think':
      return await tractusThinkHandler.handle(
        args as unknown as import('./types/index.js').TractusThinkParams
      );

    case 'navigate_proposition':
      return await navigationHandler.handle(
        args as unknown as import('./types/index.js').NavigateParams
      );

    case 'export_tractatus':
      return await exportHandler.handle(args as unknown as import('./types/index.js').ExportParams);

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
    console.error('📚 Tools: tractatus_think, navigate_proposition, export_tractatus');
    console.error('🔄 Session cleanup interval: 5 minutes');
  }
}

main().catch(error => {
  console.error('Server error:', error);
  process.exit(1);
});
