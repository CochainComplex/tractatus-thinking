#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

const server = new Server({
  name: 'wittgenstein-thinking',
  version: '1.0.0',
  description: "MCP server for Wittgenstein's hierarchical thinking",
});

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);

  if (process.env['DEBUG'] !== undefined && process.env['DEBUG'] !== '') {
    console.error('Wittgenstein MCP Server started');
  }
}

main().catch(error => {
  console.error('Server error:', error);
  process.exit(1);
});
