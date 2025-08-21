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
    name: 'tractatus_thinking',
    version: '3.0.0', // Major version bump for unified interface
    description:
      'Logical concept analysis through structured decomposition - break down ANY idea to understand WHAT it is',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Comprehensive tool description following sequential_thinking's proven pattern
const TRACTATUS_THINK_DESCRIPTION = `A powerful tool for logical concept analysis and structured thinking.

This tool helps you break down complex ideas into their fundamental components, revealing the logical structure beneath.
Each component can be analyzed, refined, and reorganized as your understanding deepens.

When to use this tool:
- Breaking down complex concepts into atomic truths
- Understanding with room for restructuring
- Analysis where bundled ideas hide the real problem
- Concepts where the logical structure isn't clear initially
- Problems that require multiplicative understanding
- Tasks that need to separate essential from accidental
- Situations where fuzzy definitions cause confusion

Key features:
- You can restructure propositions as understanding evolves
- You can separate bundled concepts at any level
- You can reveal dependencies between propositions
- You can express logical relationships precisely
- Not every proposition needs to decompose further - some are atomic
- Discovers multiplicative relationships (A × B × C)
- Reveals what must ALL be true simultaneously
- Shows the logical architecture beneath surface complexity
- Provides structural clarity

Benchmark insights - This tool excels at:
- Revealing multiplicative failures (why ALL factors must align for success)
- Creating precise definitions that eliminate team confusion
- Finding the ONE missing element preventing success
- Understanding logical necessity vs mere correlation
- Decomposing fuzzy concepts into measurable components
- Showing WHY things work, not just HOW they work

Strategic sequencing (proven in benchmarks):
- Use THIS FIRST to understand WHAT you're dealing with
- Then apply process thinking for HOW to proceed
- Return here to formalize and verify your solution structure

You should:
1. Start here when concepts feel fuzzy or bundled - structure guides process
2. Use this BEFORE planning implementation - understanding WHAT enables HOW
3. Look for multiplicative relationships (A × B × C) that explain persistent failures
4. Separate what MUST be true from what HAPPENS to be true
5. Mark propositions that are truly atomic and cannot decompose further
6. Identify which factors must ALL be present vs which are additive
7. Generate the logical structure progressively as patterns emerge
8. Verify you've found the real dependencies, not just correlations
9. Refine the hierarchy when you discover hidden relationships
10. Provide structural insight that explains WHY, not just WHAT
11. Switch to process thinking once structure is clear, return here to verify

Operations: start (reveal structure), add (build understanding), analyze (check completeness), export (capture insights), navigate (explore relationships), revise (refine), undo (reconsider), move (restructure), quickparse (decompose naturally).`;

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
