/**
 * Basic Usage Example - Thinking Assistant Pattern
 * 
 * This example demonstrates the NEW collaborative workflow with the Wittgenstein Thinking MCP Server:
 * 1. Starting a philosophical analysis session (empty structure)
 * 2. Collaboratively building analysis with add_proposition
 * 3. Navigating through the proposition tree
 * 4. Exporting the results
 * 
 * IMPORTANT: The system no longer generates content automatically.
 * You work together with the tool - you provide philosophical insights,
 * the tool provides logical structure and Tractatus validation.
 */

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

// Types for better development experience
interface TractusThinkParams {
  initial_proposition: string;
  style?: 'analytical' | 'exhaustive' | 'creative';
  depth_limit?: number;
  [key: string]: unknown;
}

interface AddPropositionParams {
  session_id: string;
  content: string;
  parent_number?: string | null;
  decomposition_type?: string;
  is_atomic?: boolean;
  confidence?: number;
  [key: string]: unknown;
}

interface NavigateParams {
  session_id: string;
  target: string;
  child_index?: number;
  [key: string]: unknown;
}

interface ExportParams {
  session_id: string;
  format?: 'markdown' | 'json';
  include_metadata?: boolean;
  [key: string]: unknown;
}

// Type guard for MCP text content
interface MCPTextContent {
  type: 'text';
  text: string;
}

function isTextContent(content: unknown): content is MCPTextContent {
  return typeof content === 'object' && content !== null && 
    'type' in content && content.type === 'text' &&
    'text' in content && typeof content.text === 'string';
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

  async addProposition(params: AddPropositionParams) {
    return await this.client.callTool({
      name: "add_proposition",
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

    // 1. Initialize a philosophical analysis session
    console.log("\n🧠 Initializing analysis session for 'What is knowledge?'");
    const thinkResult = await client.think({
      initial_proposition: "What is knowledge?",
      style: "analytical",
      depth_limit: 4
    });

    if (thinkResult.isError) {
      const errorContent = Array.isArray(thinkResult.content) && isTextContent(thinkResult.content[0]) ? 
        thinkResult.content[0].text : 'Unknown error';
      throw new Error(errorContent);
    }

    const responseContent = Array.isArray(thinkResult.content) && isTextContent(thinkResult.content[0]) ? 
      thinkResult.content[0].text : '';
    console.log(responseContent);
    
    // Extract session ID from response
    const sessionIdMatch = responseContent.match(/\*\*Session ID:\*\* ([a-f0-9-]{36})/);
    if (!sessionIdMatch) {
      throw new Error("Could not extract session ID");
    }
    const sessionId = sessionIdMatch[1];
    console.log(`📋 Session ID extracted: ${sessionId}`);

    // 2. Build the analysis collaboratively using add_proposition
    console.log("\n🏗️ Building analysis step by step...");
    
    // Add root proposition (your philosophical insight)
    console.log("\n➕ Adding root proposition (1)");
    const root = await client.addProposition({
      session_id: sessionId,
      content: "Knowledge is justified true belief"
    });

    if (!root.isError) {
      const rootContent = Array.isArray(root.content) && isTextContent(root.content[0]) ? 
        root.content[0].text : '';
      console.log(rootContent);
    }

    // Add child propositions (decomposing the concept)
    console.log("\n➕ Adding child proposition (1.1)");
    const child1 = await client.addProposition({
      session_id: sessionId,
      content: "Justification requires evidence or rational support",
      parent_number: "1"
    });

    if (!child1.isError) {
      const child1Content = Array.isArray(child1.content) && isTextContent(child1.content[0]) ? 
        child1.content[0].text : '';
      console.log(child1Content);
    }

    console.log("\n➕ Adding child proposition (1.2)");
    const child2 = await client.addProposition({
      session_id: sessionId,
      content: "Truth corresponds to reality",
      parent_number: "1"
    });

    if (!child2.isError) {
      const child2Content = Array.isArray(child2.content) && isTextContent(child2.content[0]) ? 
        child2.content[0].text : '';
      console.log(child2Content);
    }

    console.log("\n➕ Adding child proposition (1.3)");
    const child3 = await client.addProposition({
      session_id: sessionId,
      content: "Belief is a mental attitude toward propositions",
      parent_number: "1"
    });

    if (!child3.isError) {
      const child3Content = Array.isArray(child3.content) && isTextContent(child3.content[0]) ? 
        child3.content[0].text : '';
      console.log(child3Content);
    }

    // Add deeper analysis
    console.log("\n➕ Adding deeper proposition (1.1.1)");
    const deeper = await client.addProposition({
      session_id: sessionId,
      content: "Evidence must be accessible to rational evaluation",
      parent_number: "1.1"
    });

    if (!deeper.isError) {
      const deeperContent = Array.isArray(deeper.content) && isTextContent(deeper.content[0]) ? 
        deeper.content[0].text : '';
      console.log(deeperContent);
    }

    // 3. Navigate through the proposition tree
    console.log("\n🧭 Navigating through the analysis tree...");
    
    console.log("\n📍 Navigating to root proposition");
    const navResult = await client.navigate({
      session_id: sessionId,
      target: "root"
    });

    if (!navResult.isError) {
      const navContent = Array.isArray(navResult.content) && isTextContent(navResult.content[0]) ? 
        navResult.content[0].text : '';
      console.log(navContent);
    }

    console.log("\n📍 Navigating to first child (1.1)");
    const childResult = await client.navigate({
      session_id: sessionId,
      target: "child",
      child_index: 0
    });

    if (!childResult.isError) {
      const childContent = Array.isArray(childResult.content) && isTextContent(childResult.content[0]) ? 
        childResult.content[0].text : '';
      console.log(childContent);
    }

    console.log("\n📍 Navigating to specific proposition (1.2)");
    const specificResult = await client.navigate({
      session_id: sessionId,
      target: "1.2"
    });

    if (!specificResult.isError) {
      const specificContent = Array.isArray(specificResult.content) && isTextContent(specificResult.content[0]) ? 
        specificResult.content[0].text : '';
      console.log(specificContent);
    }

    // 4. Export the collaborative analysis
    console.log("\n📄 Exporting as Markdown");
    const markdownExport = await client.export({
      session_id: sessionId,
      format: "markdown",
      include_metadata: true
    });

    if (!markdownExport.isError) {
      const markdownContent = Array.isArray(markdownExport.content) && isTextContent(markdownExport.content[0]) ? 
        markdownExport.content[0].text : '';
      console.log("\n--- MARKDOWN EXPORT ---");
      console.log(markdownContent);
    }

    console.log("\n📊 Exporting as JSON");
    const jsonExport = await client.export({
      session_id: sessionId,
      format: "json",
      include_metadata: true
    });

    if (!jsonExport.isError) {
      const jsonContent = Array.isArray(jsonExport.content) && isTextContent(jsonExport.content[0]) ? 
        jsonExport.content[0].text : '';
      console.log("\n--- JSON EXPORT ---");
      console.log(jsonContent);
    }

    console.log("\n✅ Basic collaborative analysis completed successfully!");
    console.log("\n🎯 Key Takeaways:");
    console.log("   • The system provides structure, you provide philosophical insights");
    console.log("   • Build analysis incrementally with add_proposition");
    console.log("   • Navigate and explore your collaborative work");
    console.log("   • Export preserves your philosophical contributions");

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

export { WittgensteinClient, basicUsageExample, isTextContent, MCPTextContent };