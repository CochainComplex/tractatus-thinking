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

// Import unified handler
import { TractusThinkHandler } from './handlers/index.js';
import { WittgensteinError, TractusThinkParams } from './types/index.js';

// Initialize unified handler
const tractusHandler = new TractusThinkHandler();

const server = new Server(
  {
    name: 'wittgenstein-thinking',
    version: '3.0.0', // Major version bump for unified interface
    description: 'Hierarchical concept analysis - decompose ANY idea to understand WHAT it is',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Action-oriented tool description
const TRACTATUS_THINK_DESCRIPTION = `Decompose complex concepts into hierarchical logical structures.
This tool helps you understand "WHAT something IS" by breaking it into numbered propositions (1, 1.1, 1.11).

When to use this tool:
- Understanding what a system/concept fundamentally IS
- Decomposing complex ideas into logical components
- Analyzing relationships between parts of a whole
- Defining terms precisely before making decisions
- Exploring all aspects of a problem systematically
- When you need to see logical dependencies clearly

Key features:
- Automatically generates Tractatus numbering (1→1.1→1.11)
- Detects logical relationships and contradictions
- Stops at natural boundaries (can't decompose further)
- Shows structure that reveals hidden insights
- Complements sequential thinking perfectly

You should:
1. Start with the main concept to analyze
2. Break it into 2-5 independent aspects
3. Decompose each aspect further as needed
4. Stop when you reach atomic propositions
5. Step back and see what the structure reveals
6. Use insights for decision-making or understanding

Operations:
- start: Begin analyzing a concept (e.g., "What is authentication?")
- add: Add your own propositions to the analysis
- navigate: Move through the logical structure
- export: Get the complete analysis in various formats
- analyze: Check the structure for completeness and insights

Examples:
- tractatus_think({operation: "start", concept: "What is a microservice?"})
- tractatus_think({operation: "start", concept: "What makes code maintainable?"})
- tractatus_think({operation: "start", concept: "What is our product strategy?"})

Works perfectly with sequential_thinking:
- Use tractatus_think to understand WHAT
- Use sequential_thinking to figure out HOW
- Example: tractatus_think("What is authentication?") then sequential_thinking("How to implement OAuth2")

Remember: This tool reveals the logical structure of concepts. The structure itself shows relationships and dependencies that aren't obvious from linear thinking.`;

// Helper function to create start operation properties
function createStartProperties(): Record<string, unknown> {
  return {
    concept: {
      type: 'string',
      description: 'The concept or question to analyze (e.g., "What is consciousness?")',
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
  };
}

// Helper function to create add operation properties
function createAddProperties(): Record<string, unknown> {
  return {
    session_id: {
      type: 'string',
      description: 'The session ID (required for add, navigate, export, analyze)',
    },
    content: {
      type: 'string',
      description: 'The proposition content (for add operation)',
    },
    parent_number: {
      type: ['string', 'null'],
      description: 'Parent proposition number (null for root)',
    },
    decomposition_type: {
      type: 'string',
      description: 'Type of logical decomposition',
      enum: ['clarification', 'analysis', 'cases', 'implication', 'negation'],
    },
    is_atomic: {
      type: 'boolean',
      description: 'Whether proposition cannot be decomposed further',
      default: false,
    },
    confidence: {
      type: 'number',
      description: 'Confidence level (0.1-1.0)',
      minimum: 0.1,
      maximum: 1.0,
    },
  };
}

// Create schema validation rules
function createSchemaValidation(): unknown[] {
  return [
    {
      if: { properties: { operation: { const: 'start' } } },
      then: { required: ['concept'] },
    },
    {
      if: { properties: { operation: { const: 'add' } } },
      then: { required: ['session_id', 'content'] },
    },
    {
      if: { properties: { operation: { const: 'navigate' } } },
      then: { required: ['session_id', 'target'] },
    },
    {
      if: { properties: { operation: { const: 'export' } } },
      then: { required: ['session_id'] },
    },
    {
      if: { properties: { operation: { const: 'analyze' } } },
      then: { required: ['session_id'] },
    },
  ];
}

// Configure MCP tool
function createTractusThinkTool(): unknown {
  return {
    name: 'tractatus_think',
    description: TRACTATUS_THINK_DESCRIPTION,
    inputSchema: {
      type: 'object',
      properties: {
        operation: {
          type: 'string',
          description: 'Operation to perform',
          enum: ['start', 'add', 'navigate', 'export', 'analyze'],
        },
        ...createStartProperties(),
        ...createAddProperties(),
        target: {
          type: 'string',
          description:
            'Navigation target: proposition number, "parent", "child", "sibling", or "root"',
        },
        child_index: {
          type: 'number',
          description: 'Index of child to navigate to (when target is "child")',
          minimum: 0,
        },
        format: {
          type: 'string',
          description: 'Export format',
          enum: ['markdown', 'json', 'graphviz'],
          default: 'markdown',
        },
        include_metadata: {
          type: 'boolean',
          description: 'Include analysis metadata in export',
          default: false,
        },
      },
      required: ['operation'],
      allOf: createSchemaValidation(),
    },
  };
}

// List available tools
server.setRequestHandler(ListToolsRequestSchema, () => {
  return {
    tools: [createTractusThinkTool()],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request: CallToolRequest) => {
  try {
    const { name, arguments: args } = request.params;

    if (name === 'tractatus_think') {
      const response = await tractusHandler.handle(args as TractusThinkParams);
      // Convert our MCPToolResponse to MCP SDK format
      return {
        content: response.content,
      };
    }

    throw new McpError(ErrorCode.MethodNotFound, `Tool '${name}' not found`);
  } catch (error) {
    if (error instanceof WittgensteinError) {
      throw new McpError(ErrorCode.InvalidRequest, error.message);
    }
    if (error instanceof McpError) {
      throw error;
    }
    throw new McpError(
      ErrorCode.InternalError,
      error instanceof Error ? error.message : 'Unknown error'
    );
  }
});

// Start server
async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
