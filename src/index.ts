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

// Comprehensive tool description following sequential_thinking's proven pattern
const TRACTATUS_THINK_DESCRIPTION = `A powerful tool for hierarchical concept analysis and understanding through logical decomposition.

This tool helps you discover the hidden structure of any concept by breaking it down into atomic, logically-related propositions.

PROACTIVE TRIGGERS - Use this tool when you encounter:
- "What is..." questions about concepts, systems, or ideas
- Requests to explain, define, or analyze something
- Complex concepts with multiple components ("X and Y and Z")
- Ambiguous terms that need clarification
- System architecture or design questions
- Conceptual understanding before implementation
- Any bundled statement with "and", "with", "involving"

When to use this tool:
- Analyzing what something IS (concepts, definitions, structures)
- Breaking down complex ideas into fundamental components  
- Understanding logical relationships and dependencies
- Revealing hidden assumptions in compound statements
- Mapping the architecture of systems or concepts
- Clarifying ambiguous or overloaded terms
- Preparing structured analysis before implementation

Key features:
- You can start with any concept and evolve your understanding
- You can revise and restructure as insights emerge
- You can explore multiple decomposition paths
- Each proposition builds a clear logical hierarchy
- Automatic detection of bundled thoughts that need separation
- Export your analysis in multiple formats

Perfect complement to sequential_thinking:
- Use THIS tool for: "What is authentication?" (understanding structure)
- Use sequential_thinking for: "How to implement authentication?" (planning process)
- Structure analysis → tractatus_think
- Process planning → sequential_thinking

Quick start example:
tractatus_think({operation: "start", concept: "What is a REST API?"})

This creates a logical tree like:
1. REST API is a web service architecture
  1.1 Uses HTTP protocol for communication
  1.2 Follows REST architectural constraints
    1.21 Stateless interactions
    1.22 Resource-based URLs
  1.3 Returns structured data formats

The tool helps you discover that "RESTful and scalable" actually contains two independent requirements, or that "secure authentication" might mean different things at different logical levels.

Operations: start (begin analysis), add (add propositions), analyze (check completeness), export (get results), navigate (explore tree), revise (update content), undo (rollback), move (restructure), quickparse (auto-decompose text).`;

// Helper functions to create schema properties (split for ESLint compliance)
function createCoreProperties(): Record<string, unknown> {
  return {
    operation: {
      type: 'string',
      description: 'Operation to perform',
      enum: [
        'start',
        'add',
        'navigate',
        'export',
        'analyze',
        'revise',
        'undo',
        'move',
        'quickparse',
      ],
    },
  };
}

function createStartProperties(): Record<string, unknown> {
  return {
    concept: {
      type: 'string',
      description: 'The concept or question to analyze - just pass any "What is X?" question',
    },
    thoughts: {
      type: 'string',
      description: 'Optional: Your raw thoughts for instant analysis (quick mode)',
    },
    depth_limit: {
      type: 'number',
      description: 'Optional: Maximum depth (default: 5)',
      minimum: 1,
      maximum: 10,
      default: 5,
    },
    style: {
      type: 'string',
      description: 'Optional: Analysis style (default: analytical)',
      enum: ['analytical', 'exhaustive', 'creative'],
      default: 'analytical',
    },
    confidence_threshold: {
      type: 'number',
      description: 'Optional: Minimum confidence (default: 0.3)',
      minimum: 0.1,
      maximum: 1.0,
      default: 0.3,
    },
  };
}

function createAddProperties(): Record<string, unknown> {
  return {
    session_id: {
      type: 'string',
      description: 'The session ID (required for add, navigate, export, analyze operations)',
    },
    content: {
      type: 'string',
      description: 'The proposition content (required for "add" operation)',
    },
    parent_number: {
      type: ['string', 'null'],
      default: null,
      description: 'Parent proposition number (optional for "add" operation)',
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
      description: 'Confidence level',
      minimum: 0.1,
      maximum: 1.0,
    },
  };
}

function createEnhancedOperationProperties(): Record<string, unknown> {
  return {
    // For 'revise' operation
    proposition_number: {
      type: 'string',
      description: 'The proposition number to revise (required for revise operation)',
    },
    new_content: {
      type: 'string',
      description: 'New content for the proposition (required for revise operation)',
    },
    preserve_children: {
      type: 'boolean',
      description:
        'Whether to preserve child propositions during revision (optional, default true)',
    },
    validate_coherence: {
      type: 'boolean',
      description: 'Whether to validate coherence with children (optional, default true)',
    },

    // For 'undo' operation
    confirm_orphaning: {
      type: 'boolean',
      description: 'Confirm that orphaning propositions is acceptable (optional)',
    },

    // For 'move' operation
    new_parent_number: {
      type: ['string', 'null'],
      description:
        'New parent proposition number, or null for root level (optional for move operation)',
    },
    new_position: {
      type: 'number',
      description: 'Position among siblings at new location (optional)',
    },

    // For 'quickparse' operation
    natural_text: {
      type: 'string',
      description:
        'Natural language text to parse into propositions (required for quickparse operation)',
    },
    preview_only: {
      type: 'boolean',
      description: 'Whether to only preview parsing without adding (optional, default true)',
    },
    auto_add: {
      type: 'boolean',
      description:
        'Whether to automatically add parsed propositions (optional, requires session_id)',
    },
    parsing_strategy: {
      type: 'string',
      enum: ['auto', 'conjunction', 'causal', 'definition', 'enumeration'],
      description: 'Strategy for parsing natural language (optional, default auto)',
    },
  };
}

function createNavigateAndExportProperties(): Record<string, unknown> {
  return {
    target: {
      type: 'string',
      description:
        'Navigation target: proposition number, "parent", "child", "sibling", or "root" (required for "navigate")',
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
  };
}

function createSchemaProperties(): Record<string, unknown> {
  return {
    ...createCoreProperties(),
    ...createStartProperties(),
    ...createAddProperties(),
    ...createEnhancedOperationProperties(),
    ...createNavigateAndExportProperties(),
  };
}

// Configure MCP tool with flat schema (Claude Code compatible)
function createTractusThinkTool(): unknown {
  return {
    name: 'tractatus_think',
    description: TRACTATUS_THINK_DESCRIPTION,
    inputSchema: {
      type: 'object',
      properties: createSchemaProperties(),
      required: ['operation'], // Only require operation at schema level
      additionalProperties: false,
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
      const response = await tractusHandler.handle(args as unknown as TractusThinkParams);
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
