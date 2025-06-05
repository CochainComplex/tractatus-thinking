/**
 * Basic Usage Example
 * 
 * This example demonstrates the fundamental operations of the Wittgenstein Thinking MCP Server:
 * 1. Starting a philosophical analysis
 * 2. Navigating through the proposition tree
 * 3. Exporting the results
 */

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

// Types for better development experience
interface TractusThinkParams {
  initial_proposition: string;
  style?: 'analytical' | 'exhaustive' | 'creative';
  depth_limit?: number;
}

interface NavigateParams {
  session_id: string;
  target: string;
  child_index?: number;
}

interface ExportParams {
  session_id: string;
  format?: 'markdown' | 'json';
  include_metadata?: boolean;
}

class WittgensteinClient {
  private client: Client;

  constructor() {
    this.client = new Client({
      name: "wittgenstein-example",
      version: "1.0.0",
    }, {
      capabilities: {}
    });
  }

  async connect() {
    const transport = new StdioClientTransport({
      command: "node",
      args: ["dist/index.js"]
    });

    await this.client.connect(transport);
  }

  async disconnect() {
    await this.client.close();
  }

  async think(params: TractusThinkParams) {
    return await this.client.callTool({
      name: "tractatus_think",
      arguments: params
    });
  }

  async navigate(params: NavigateParams) {
    return await this.client.callTool({
      name: "navigate_proposition", 
      arguments: params
    });
  }

  async export(params: ExportParams) {
    return await this.client.callTool({
      name: "export_tractatus",
      arguments: params
    });
  }
}

async function basicUsageExample() {
  const client = new WittgensteinClient();
  
  try {
    await client.connect();
    console.log("✓ Connected to Wittgenstein MCP Server");

    // 1. Start a philosophical analysis
    console.log("\n🧠 Starting analysis of 'What is knowledge?'");
    const thinkResult = await client.think({
      initial_proposition: "What is knowledge?",
      style: "analytical",
      depth_limit: 4
    });

    if (thinkResult.isError) {
      throw new Error(thinkResult.content[0].text);
    }

    console.log(thinkResult.content[0].text);
    
    // Extract session ID from response
    const sessionIdMatch = thinkResult.content[0].text.match(/\*\*Session ID:\*\* ([a-f0-9-]{36})/);
    if (!sessionIdMatch) {
      throw new Error("Could not extract session ID");
    }
    const sessionId = sessionIdMatch[1];

    // 2. Navigate through the proposition tree
    console.log("\n🧭 Navigating to root proposition");
    const navResult = await client.navigate({
      session_id: sessionId,
      target: "root"
    });

    if (!navResult.isError) {
      console.log(navResult.content[0].text);
    }

    // Navigate to first child
    console.log("\n🧭 Navigating to first child (1.1)");
    const childResult = await client.navigate({
      session_id: sessionId,
      target: "child",
      child_index: 0
    });

    if (!childResult.isError) {
      console.log(childResult.content[0].text);
    }

    // 3. Export the analysis
    console.log("\n📄 Exporting as Markdown");
    const markdownExport = await client.export({
      session_id: sessionId,
      format: "markdown",
      include_metadata: true
    });

    if (!markdownExport.isError) {
      console.log("\n--- MARKDOWN EXPORT ---");
      console.log(markdownExport.content[0].text);
    }

    console.log("\n📊 Exporting as JSON");
    const jsonExport = await client.export({
      session_id: sessionId,
      format: "json",
      include_metadata: true
    });

    if (!jsonExport.isError) {
      console.log("\n--- JSON EXPORT ---");
      console.log(jsonExport.content[0].text);
    }

    console.log("\n✅ Basic usage example completed successfully!");

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await client.disconnect();
  }
}

// Run the example
if (require.main === module) {
  basicUsageExample().catch(console.error);
}

export { WittgensteinClient, basicUsageExample };