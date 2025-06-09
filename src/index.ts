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
const TRACTATUS_THINK_DESCRIPTION = `Hierarchical concept analysis using Wittgenstein's Tractatus method for understanding WHAT something IS.
This tool helps you decompose ANY complex concept into numbered logical propositions (1, 1.1, 1.11) that reveal hidden structure and relationships.

When to use this tool:
- Understanding what a system/concept fundamentally IS (not HOW to build it)
- Decomposing complex ideas into logical components and dependencies
- Analyzing relationships between parts of a whole
- Defining terms precisely before making decisions or plans
- Exploring all aspects of a problem systematically
- When you need to see logical structure that linear thinking misses
- Breaking down abstract concepts into concrete, analyzable parts

When NOT to use this tool:
- Step-by-step procedures or implementation plans (use sequential_thinking instead)
- Quick factual questions with simple answers
- When linear progression is more important than logical structure
- Pure brainstorming without structural analysis

Key features and workflow:
- YOU provide all conceptual content - tool provides structure and numbering
- Automatically generates proper Tractatus numbering (1→1.1→1.11, never 1.1.1)
- Detects logical relationships, contradictions, and dependencies
- Stops at natural boundaries (atomic propositions that can't decompose further)
- Shows emergent structure that reveals insights beyond individual propositions
- Built-in analysis tools to assess completeness and guide next steps

CRITICAL: This tool does NOT guide your thinking - YOU must actively analyze, ask questions, and build understanding. The tool organizes your insights into logical structure.

Complete workflow example:
1. START: "I need to understand what makes an API well-designed"
   tractatus_think({operation: "start", concept: "What makes an API well-designed?"})
   → Returns session_id and initial guidance

2. BUILD the logical structure by adding YOUR propositions:
   tractatus_think({operation: "add", session_id: "sess-123", content: "Well-designed APIs have clear contracts"})
   → Assigned number "1", suggests decomposition

   tractatus_think({operation: "add", session_id: "sess-123", parent_number: "1", content: "Clear contracts specify inputs and outputs precisely"})
   → Assigned number "1.1"

   tractatus_think({operation: "add", session_id: "sess-123", content: "Well-designed APIs are consistent in naming and behavior"})
   → Assigned number "2" (independent from 1)

3. ANALYZE the structure you've built:
   tractatus_think({operation: "analyze", session_id: "sess-123"})
   → Shows completeness, suggests gaps, reveals patterns

4. NAVIGATE to review and refine:
   tractatus_think({operation: "navigate", session_id: "sess-123", target: "1.1"})
   → Shows context and relationships

5. EXPORT when complete:
   tractatus_think({operation: "export", session_id: "sess-123", format: "markdown"})
   → Clean documentation of your analysis

Operations explained:
- start: Initialize analysis of a concept - YOU decide what to analyze
- add: Add YOUR propositions to build the logical structure  
- navigate: Move through the structure to review and understand relationships
- export: Get formatted output of your completed analysis
- analyze: Check structural completeness and get insights for next steps

Practical examples:
- tractatus_think({operation: "start", concept: "What is a microservice?"})
- tractatus_think({operation: "start", concept: "What makes code maintainable?"})  
- tractatus_think({operation: "start", concept: "What is our product strategy?"})
- tractatus_think({operation: "start", concept: "What constitutes good user experience?"})

Perfect complement to sequential_thinking:
- Use tractatus_think first to understand WHAT (structure, definition, components)
- Then use sequential_thinking to figure out HOW (implementation, process, steps)
- Example: tractatus_think("What is authentication?") reveals security models, then sequential_thinking("How to implement OAuth2") plans the implementation

The structure itself shows relationships and dependencies that aren't obvious from linear thinking. Each numbered proposition is independent at its level, but together they reveal the complete logical structure of the concept.

Remember: YOU are the thinker - this tool organizes your thoughts into revealing logical structures.`;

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
