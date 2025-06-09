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
const TRACTATUS_THINK_DESCRIPTION = `Transform bundled thoughts into precise logical structures that reveal what you didn't know you were thinking.

🧠 THE LLM CHALLENGE (And Why It's Valuable)
As an LLM, you're trained on human text that naturally combines ideas: "Good code is clean, maintainable, and scalable." This tool forces you to STOP and SEPARATE - revealing hidden assumptions and imprecise thinking that flowing prose typically conceals.

⚡ THE TRANSFORMATION
BEFORE: "Machine learning involves training models with data to make predictions"
AFTER: 
1. Machine learning creates predictive models
   1.1 Models are mathematical functions  
   1.2 Creation requires training process
       1.21 Training uses example data
       1.22 Training adjusts parameters
   1.3 Predictions apply models to new data

🎯 THE SUPERPOWER: One Thought Per Proposition
This isn't a limitation - it's your clarity superpower. Complexity emerges from STRUCTURE, not from cramming multiple ideas into dense statements. Each small, precise proposition becomes a building block that reveals relationships linear thinking misses.

🔍 WHAT THIS TOOL DISCOVERS
- Hidden compounds in your thinking (every "and", "with", "involving" masks a choice)
- Assumed dependencies you can't defend ("clean code is maintainable" - really? always?)
- Circular definitions disguised as explanations  
- Level confusion (mixing principles with implementation details)

When to use this tool vs sequential_thinking:
- WHAT questions → tractatus_think("What is a microservice?")
- HOW questions → sequential_thinking("How to build a microservice?")
- Structure analysis → tractatus_think 
- Process planning → sequential_thinking

✋ PERMISSION TO STRUGGLE
Your first propositions will probably be too large. You'll want to write "Good APIs are clean and well-documented" - and this tool will make you choose: are these two separate requirements or one compound requirement? This discomfort is the point. The struggle reveals imprecision.

🚨 COMMON LLM BUNDLING ERRORS (Watch For These)
- "X involves Y and Z" → Force choice: are Y and Z at same level?
- "X is fast and reliable" → Question: could X be fast but unreliable?  
- "X requires Y with Z" → Decompose: X requires Y, Y requires Z, or X requires both?
- "X leads to Y through Z" → Separate: X leads to Y, Y involves Z

🔄 COMPLETE WORKFLOW
1. START your analysis:
   tractatus_think({operation: "start", concept: "What makes code maintainable?"})
   
2. ADD your insights (the tool doesn't think FOR you, it organizes your thinking):
   tractatus_think({operation: "add", session_id: "sess-123", content: "Maintainable code has clear structure"})
   → Returns: "1" with decomposition suggestions
   
3. DECOMPOSE when you find compounds:
   tractatus_think({operation: "add", session_id: "sess-123", parent_number: "1", content: "Clear structure means organized modules"})
   → Returns: "1.1" 
   
4. ADD independent aspects:
   tractatus_think({operation: "add", session_id: "sess-123", content: "Maintainable code has comprehensive tests"})
   → Returns: "2" (independent from 1)
   
5. ANALYZE your structure:
   tractatus_think({operation: "analyze", session_id: "sess-123"})
   → Shows gaps, completeness, suggests next steps
   
6. NAVIGATE to review relationships:
   tractatus_think({operation: "navigate", session_id: "sess-123", target: "1.1"})
   
7. EXPORT your analysis:
   tractatus_think({operation: "export", session_id: "sess-123", format: "markdown"})

🎨 THE DISCOVERY PROCESS
This isn't about following logical rules - it's about discovering the hidden architecture of your ideas. When you're forced to separate "clean and maintainable", you discover: are these dependent (clean enables maintainable) or independent (both required separately)?

The numbered structure (1→1.1→1.11, never 1.1.1) isn't arbitrary - it reveals logical relationships your intuitive thinking missed. Each level shows what depends on what.

💡 PERFECT COMPLEMENT TO SEQUENTIAL_THINKING
First understand WHAT (structure, components, relationships):
tractatus_think({operation: "start", concept: "What is authentication?"})

Then plan HOW (implementation, process, steps):
sequential_thinking("How to implement OAuth2 based on my understanding")

The structure reveals dependencies that change how you plan implementation.

🛠️ OPERATIONS EXPLAINED
- start: Begin analyzing any concept - YOU decide what to explore
- add: Contribute YOUR propositions - the tool provides structure, you provide insights  
- navigate: Move through your analysis to understand relationships
- export: Get clean documentation of your discoveries
- analyze: Check structural completeness and get guidance

🚀 START HERE
The best way to understand is to try it:
tractatus_think({operation: "start", concept: "What is [something you use daily]?"})

Remember: YOU are the thinker. This tool reveals the logical structure your natural language conceals. The constraint forces precision you wouldn't naturally achieve - and that precision is where the insights hide.

Your bundled, compound thoughts contain discoveries waiting to be uncovered. This tool helps you find them.`;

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
