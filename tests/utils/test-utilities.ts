/**
 * Shared test utilities for Wittgenstein MCP Server tests
 */

/**
 * Extracts session ID from MCP tool output
 */
export function extractSessionId(output: string): string {
  const match = output.match(/Session ID: ([a-z0-9-]+)/);
  return match?.[1] ?? '';
}

/**
 * Validates if output follows Tractatus proposition format
 */
export function validateTractusFormat(output: string): boolean {
  const lines = output.split('\n');
  return lines.some(line => /^\d+(\.\d+)*\s+/.test(line));
}

/**
 * Counts proposition lines in formatted output
 */
export function countPropositions(output: string): number {
  const matches = output.match(/^\s*\d+(\.\d+)*\s+/gm);
  return matches ? matches.length : 0;
}

/**
 * Safely gets text content from MCP response
 */
export function getResponseText(response: { content: Array<{ type: 'text'; text: string }> }): string {
  return response.content[0]?.text ?? '';
}