#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

// Import unified handler
import { TractusThinkHandler } from './handlers/index.js';
import { TractusThinkParams } from './types/index.js';

// Initialize unified handler
const tractusHandler = new TractusThinkHandler();

// Create modern MCP server instance
const server = new McpServer({
  name: 'tractatus_thinking',
  version: '4.0.6',
  capabilities: {
    tools: {},
  },
});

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

Complementary to sequential thinking:
- This tool analyzes WHAT (structure/logic) while sequential thinking handles HOW (process/steps)
- Start here for conceptual clarity, switch to sequential for implementation planning
- Together they form a complete thinking system: structure → process → verification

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

Operations: start (reveal structure), add (build understanding), analyze (check completeness), export (capture insights), navigate (explore relationships), revise (refine), undo (reconsider), move (restructure).`;

// Define Zod schema for tractatus_think tool using raw shape
const tractatusThinkSchema = {
  operation: z
    .enum(['start', 'add', 'navigate', 'export', 'analyze', 'revise', 'undo', 'move'])
    .describe('Operation to perform'),

  // Start operation parameters
  concept: z
    .string()
    .optional()
    .describe('The concept or question to analyze - just pass any "What is X?" question'),
  thoughts: z
    .string()
    .optional()
    .describe('Optional: Your raw thoughts for instant analysis (quick mode)'),
  depth_limit: z
    .number()
    .min(1)
    .max(10)
    .default(5)
    .optional()
    .describe('Optional: Maximum depth (default: 5)'),
  style: z
    .enum(['analytical', 'exhaustive', 'creative'])
    .default('analytical')
    .optional()
    .describe('Optional: Analysis style (default: analytical)'),
  confidence_threshold: z
    .number()
    .min(0.1)
    .max(1.0)
    .default(0.3)
    .optional()
    .describe('Optional: Minimum confidence (default: 0.3)'),

  // Session-based operations
  session_id: z
    .string()
    .optional()
    .describe(
      'The session ID (required for add, navigate, export, analyze, revise, undo, move operations)'
    ),

  // Add operation parameters
  content: z.string().optional().describe('The proposition content (required for "add" operation)'),
  parent_number: z
    .string()
    .nullable()
    .optional()
    .describe('Parent proposition number (optional for "add" operation)'),
  decomposition_type: z
    .enum(['clarification', 'analysis', 'cases', 'implication', 'negation'])
    .optional()
    .describe('Type of logical decomposition'),
  is_atomic: z
    .boolean()
    .default(false)
    .optional()
    .describe('Whether proposition cannot be decomposed further'),
  confidence: z.number().min(0.1).max(1.0).optional().describe('Confidence level'),

  // Navigate operation parameters
  target: z
    .string()
    .optional()
    .describe(
      'Navigation target: proposition number, "parent", "child", "sibling", or "root" (required for "navigate")'
    ),
  child_index: z
    .number()
    .min(0)
    .optional()
    .describe('Index of child to navigate to (when target is "child")'),

  // Export operation parameters
  format: z
    .enum(['markdown', 'json', 'graphviz'])
    .default('markdown')
    .optional()
    .describe('Export format'),
  include_metadata: z
    .boolean()
    .default(false)
    .optional()
    .describe('Include analysis metadata in export'),

  // Revise operation parameters
  proposition_number: z.string().optional().describe('The proposition number to revise or move'),
  new_content: z
    .string()
    .optional()
    .describe('New content for the proposition (required for revise operation)'),
  preserve_children: z
    .boolean()
    .default(true)
    .optional()
    .describe('Whether to preserve child propositions during revision'),
  validate_coherence: z
    .boolean()
    .default(true)
    .optional()
    .describe('Whether to validate coherence with children'),

  // Undo operation parameters
  confirm_orphaning: z
    .boolean()
    .optional()
    .describe('Confirm that orphaning propositions is acceptable'),

  // Move operation parameters
  new_parent_number: z
    .string()
    .nullable()
    .optional()
    .describe(
      'New parent proposition number, or null for root level (optional for move operation)'
    ),
  new_position: z.number().optional().describe('Position among siblings at new location'),
};

// Register the tool with modern pattern
server.registerTool(
  'tractatus_thinking',
  {
    description: TRACTATUS_THINK_DESCRIPTION,
    inputSchema: tractatusThinkSchema,
  },
  async params => {
    try {
      // Parameters are already validated by Zod schema in registerTool
      // Call the existing handler with validated params
      const response = await tractusHandler.handle(params as TractusThinkParams);

      // Return in McpServer format
      return {
        content: response.content,
        isError: response.isError,
      };
    } catch (error) {
      // Handle any remaining errors
      return {
        content: [
          {
            type: 'text',
            text: `Error: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  }
);

// Start server with modern pattern
async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);

  // Server will handle lifecycle automatically
  console.error('Tractatus Thinking MCP Server (Modern) started successfully');
}

// Run the server
main().catch(error => {
  console.error('Fatal error starting server:', error);
  process.exit(1);
});
