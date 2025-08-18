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
const TRACTATUS_THINK_DESCRIPTION = `When step-by-step analysis isn't enough - this tool reveals the hidden logical structure that makes complex things actually understandable.

Some problems can't be solved by breaking them into steps. They require understanding the logical architecture - how parts relate, which dependencies are hidden, and why multiple factors must align. This tool reveals what process-based thinking cannot see.

🔍 USE THIS TOOL WHEN:
- Traditional analysis gets stuck or feels incomplete
- You need to understand WHY something works, not just HOW
- Multiple factors must ALL be present for success (not just some)
- Definitions are fuzzy and causing miscommunication
- You suspect bundled concepts are hiding the real problem
- Root causes stay hidden despite investigation
- The same problem keeps recurring in different forms
- Team members use the same words but mean different things
- You need to separate essential from accidental properties

💡 REVEALS WHAT OTHER METHODS MISS:
- Multiplicative relationships (A × B × C, not A + B + C)
- Hidden prerequisites and dependencies
- Logical structure vs temporal sequence
- Why things fail despite following all the steps
- The difference between correlation and logical necessity
- Circular definitions and hidden assumptions
- Category errors (comparing different types of things)

🎯 VERSATILE ACROSS ALL DOMAINS:

ENGINEERING: "What makes a system reliable?"
→ Reveals: Reliability = Redundancy × Monitoring × Recovery (ALL required)
→ Insight: Adding monitoring without redundancy doesn't increase reliability

BUSINESS: "What is product-market fit?"
→ Reveals: PMF = Problem × Solution × Market × Timing (multiplicative)
→ Insight: Great solution + wrong timing = failure

TEAMWORK: "What is effective collaboration?"
→ Reveals: Separate "communication" from "alignment" from "execution"
→ Insight: Good communication without alignment creates busy-work

LEARNING: "Why is this concept hard to understand?"
→ Reveals: Hidden prerequisite chain you haven't mastered
→ Insight: You're missing foundational concept C, not struggling with D

DEBUGGING: "Why does this bug only happen sometimes?"
→ Reveals: Three independent conditions that must align simultaneously
→ Insight: It's not random - it's a logical conjunction

ARCHITECTURE: "What is a microservice?"
→ Reveals: Independence at data, deployment, AND failure levels
→ Insight: Shared database = not actually microservices

UNIQUE VALUE - What becomes possible:
- See why "working harder" doesn't fix structural problems
- Understand why some failures are inevitable given the structure
- Create shared definitions that eliminate phantom disagreements
- Identify the ONE missing factor preventing success
- Distinguish fundamental trade-offs from solvable problems
- Build conceptual foundations that support any process

The method reveals structure through decomposition:
1. Complex concepts break into atomic truths
2. Logical hierarchy shows real relationships
3. Dependencies become explicit and testable
4. Multiplicative vs additive relationships clarify

Example - Understanding any failure:
tractatus_think({operation: "start", concept: "Why did our launch fail?"})

Reveals logical structure:
1. Successful launch requires market readiness × product completion × team alignment
  1.1 Market readiness needs problem validation
  1.2 Product completion needs core features
  1.3 Team alignment needs shared success metrics
    1.31 Metrics must be measurable
    1.32 Metrics must drive right behavior

Insight: You had 1.1 and 1.2 but not 1.31 - team optimized different metrics.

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
