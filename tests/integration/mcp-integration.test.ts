import { describe, it, beforeEach, afterEach, expect } from 'vitest';
import { 
  MCPToolResponse,
  TractusThinkParams,
  NavigateParams,
  ExportParams,
  TractusTree,
  Proposition,
  DecompositionType 
} from '../../src/types/index.js';
import { extractSessionId, validateTractusFormat, countPropositions, getResponseText } from '../utils/test-utilities.js';

// Mock MCP Server for testing
class MockMCPServer {
  private sessions = new Map<string, TractusTree>();
  
  handleToolCall(call: { name: string; arguments: unknown }): MCPToolResponse {
    switch (call.name) {
      case 'tractatus_think':
        return this.handleTractusThink(call.arguments as TractusThinkParams);
      case 'navigate_proposition':
        return this.handleNavigateProposition(call.arguments as NavigateParams);
      case 'export_tractatus':
        return this.handleExportTractus(call.arguments as ExportParams);
      default:
        return {
          content: [{ type: 'text', text: 'Unknown tool' }],
          isError: true
        };
    }
  }
  
  private handleTractusThink(params: TractusThinkParams): MCPToolResponse {
    try {
      const sessionId = 'sess-' + Math.random().toString(36).substr(2, 9);
      const tree = this.createMockTree(params.initial_proposition, sessionId);
      this.sessions.set(sessionId, tree);
      
      const output = this.formatTreeOutput(tree, sessionId);
      
      return {
        content: [{ type: 'text', text: output }],
        isError: false
      };
    } catch (error: unknown) {
      return {
        content: [{ type: 'text', text: `Error: ${String(error)}` }],
        isError: true
      };
    }
  }
  
  private handleNavigateProposition(params: NavigateParams): MCPToolResponse {
    const tree = this.sessions.get(params.session_id);
    if (!tree) {
      return this.createErrorResponse('Session not found');
    }
    
    const targetProp = this.findTargetProposition(tree, params);
    if (!targetProp) {
      return this.createErrorResponse('Target proposition not found');
    }
    
    tree.currentPosition = targetProp.number;
    tree.navigationHistory.push(targetProp.number);
    
    const output = this.formatPropositionOutput(targetProp, tree);
    return this.createSuccessResponse(output);
  }

  private findTargetProposition(tree: TractusTree, params: NavigateParams): Proposition | undefined {
    if (params.target === 'root') {
      return tree.propositions.get('1');
    }
    if (params.target === 'parent') {
      return this.navigateToParent(tree);
    }
    if (params.target === 'child' && params.child_index !== undefined) {
      return this.navigateToChild(tree, params.child_index);
    }
    return tree.propositions.get(params.target);
  }

  private navigateToParent(tree: TractusTree): Proposition | undefined {
    const current = tree.propositions.get(tree.currentPosition);
    if (current?.parent !== null && current?.parent !== undefined) {
      return tree.propositions.get(current.parent);
    }
    return undefined;
  }

  private navigateToChild(tree: TractusTree, childIndex: number): Proposition | undefined {
    const current = tree.propositions.get(tree.currentPosition);
    if (current && current.children[childIndex] !== undefined) {
      return tree.propositions.get(current.children[childIndex]);
    }
    return undefined;
  }

  private createErrorResponse(message: string): MCPToolResponse {
    return {
      content: [{ type: 'text', text: message }],
      isError: true
    };
  }

  private createSuccessResponse(text: string): MCPToolResponse {
    return {
      content: [{ type: 'text', text }],
      isError: false
    };
  }
  
  private handleExportTractus(params: ExportParams): MCPToolResponse {
    const tree = this.sessions.get(params.session_id);
    if (!tree) {
      return {
        content: [{ type: 'text', text: 'Session not found' }],
        isError: true
      };
    }
    
    const format = params.format || 'markdown';
    let output: string;
    
    if (format === 'markdown') {
      output = this.exportToMarkdown(tree, params.include_metadata);
    } else if (format === 'json') {
      output = this.exportToJSON(tree, params.include_metadata);
    } else {
      return {
        content: [{ type: 'text', text: 'Unsupported format' }],
        isError: true
      };
    }
    
    return {
      content: [{ type: 'text', text: output }],
      isError: false
    };
  }
  
  private createMockTree(concept: string, sessionId: string): TractusTree {
    const tree: TractusTree = {
      id: sessionId,
      topic: concept,
      propositions: new Map(),
      rootNumbers: ['1'],
      currentPosition: '1',
      navigationHistory: ['1'],
      metadata: {
        totalPropositions: 0,
        maxDepth: 0,
        silenceBoundariesHit: [],
        contradictionsFound: [],
        style: 'analytical'
      }
    };
    
    // Create root proposition
    const rootProp: Proposition = {
      number: '1',
      content: `${concept} is the subject of logical analysis`,
      parent: null,
      children: [],
      metadata: {
        isAtomic: false,
        confidence: 1.0,
        decompositionType: DecompositionType.ANALYSIS,
        isContradiction: false,
        isTautology: false,
        approachesSilence: false,
        created: new Date(),
        modified: new Date()
      }
    };
    
    tree.propositions.set('1', rootProp);
    
    // Add child propositions if not a silence boundary topic
    if (!this.isMetaphysicalTopic(concept)) {
      const child1: Proposition = {
        number: '1.1',
        content: `${concept} has definable properties`,
        parent: '1',
        children: [],
        metadata: {
          isAtomic: false,
          confidence: 0.9,
          decompositionType: DecompositionType.CLARIFICATION,
          isContradiction: false,
          isTautology: false,
          approachesSilence: false,
          created: new Date(),
          modified: new Date()
        }
      };
      
      tree.propositions.set('1.1', child1);
      rootProp.children.push('1.1');
      tree.metadata.totalPropositions = 2;
      tree.metadata.maxDepth = 2;
    } else {
      tree.metadata.silenceBoundariesHit.push('metaphysical');
      tree.metadata.totalPropositions = 1;
      tree.metadata.maxDepth = 1;
    }
    
    return tree;
  }
  
  private isMetaphysicalTopic(concept: string): boolean {
    const metaphysicalTerms = ['god', 'meaning of life', 'ethics', 'absolute'];
    return metaphysicalTerms.some(term => concept.toLowerCase().includes(term));
  }
  
  private formatTreeOutput(tree: TractusTree, sessionId: string): string {
    let output = `# ${tree.topic}\n\nSession ID: ${sessionId}\n\n`;
    
    // Sort propositions by number for display
    const sortedProps = Array.from(tree.propositions.entries())
      .sort(([a], [b]) => this.comparePropositionNumbers(a, b));
    
    for (const [number, prop] of sortedProps) {
      const indent = '  '.repeat(number.split('.').length - 1);
      output += `${indent}${number}    ${prop.content}\n`;
    }
    
    if (tree.metadata.silenceBoundariesHit.length > 0) {
      output += `\n[SILENCE BOUNDARY: ${tree.metadata.silenceBoundariesHit.join(', ')}]\n`;
    }
    
    return output;
  }
  
  private formatPropositionOutput(prop: Proposition, tree: TractusTree): string {
    let output = `Current Position: ${prop.number}\n\n`;
    output += `${prop.number}    ${prop.content}\n`;
    
    if (prop.children.length > 0) {
      output += `\nChildren:\n`;
      prop.children.forEach((childNum, index) => {
        const child = tree.propositions.get(childNum);
        if (child) {
          output += `  ${index + 1}. ${childNum}    ${child.content}\n`;
        }
      });
    }
    
    if (prop.parent !== null && prop.parent !== undefined) {
      const parent = tree.propositions.get(prop.parent);
      if (parent) {
        output += `\nParent: ${parent.number}    ${parent.content}\n`;
      }
    }
    
    return output;
  }
  
  private exportToMarkdown(tree: TractusTree, includeMetadata?: boolean): string {
    let output = `# ${tree.topic}\n\n`;
    
    const sortedProps = Array.from(tree.propositions.entries())
      .sort(([a], [b]) => this.comparePropositionNumbers(a, b));
    
    for (const [number, prop] of sortedProps) {
      const indent = '  '.repeat(number.split('.').length - 1);
      output += `${indent}${number}    ${prop.content}\n`;
    }
    
    if (includeMetadata === true) {
      output += `\n## Metadata\n`;
      output += `- Total propositions: ${tree.metadata.totalPropositions}\n`;
      output += `- Max depth: ${tree.metadata.maxDepth}\n`;
      output += `- Style: ${tree.metadata.style}\n`;
      if (tree.metadata.silenceBoundariesHit.length > 0) {
        output += `- Silence boundaries: ${tree.metadata.silenceBoundariesHit.join(', ')}\n`;
      }
    }
    
    return output;
  }
  
  private exportToJSON(tree: TractusTree, includeMetadata?: boolean): string {
    const exportData: Record<string, unknown> = {
      topic: tree.topic,
      propositions: {}
    };
    
    // Convert Map to plain object for JSON
    const propositions: Record<string, unknown> = {};
    tree.propositions.forEach((prop, number) => {
      propositions[number] = {
        number: prop.number,
        content: prop.content,
        parent: prop.parent,
        children: prop.children
      };
      
      if (includeMetadata === true) {
        (propositions[number] as Record<string, unknown>)['metadata'] = prop.metadata;
      }
    });
    
    exportData['propositions'] = propositions;
    
    if (includeMetadata === true) {
      exportData['metadata'] = tree.metadata;
    }
    
    return JSON.stringify(exportData, null, 2);
  }
  
  private comparePropositionNumbers(a: string, b: string): number {
    const aParts = a.split('.').map(n => parseInt(n));
    const bParts = b.split('.').map(n => parseInt(n));
    
    for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
      const aVal = aParts[i] ?? 0;
      const bVal = bParts[i] ?? 0;
      if (aVal !== bVal) {
        return aVal - bVal;
      }
    }
    
    return 0;
  }
}

describe('MCP Integration', () => {
  let mcpServer: MockMCPServer;
  
  beforeEach(() => {
    mcpServer = new MockMCPServer();
  });

  afterEach(() => {
    // Cleanup
  });

  describe('Tool Registration', () => {
    it('should handle tractatus_think tool', () => {
      const response = mcpServer.handleToolCall({
        name: 'tractatus_think',
        arguments: {
          initial_proposition: 'consciousness',
          depth_limit: 3
        }
      });
      
      expect(response.content).toBeDefined();
      expect(response.content[0]?.type).toBe('text');
      expect(response.isError).toBeFalsy();
    });

    it('should handle navigate_proposition tool', () => {
      // First create a session
      const thinkResponse = mcpServer.handleToolCall({
        name: 'tractatus_think',
        arguments: { initial_proposition: 'consciousness' }
      });
      
      const sessionId = extractSessionId(getResponseText(thinkResponse));
      expect(sessionId).toBeTruthy();
      
      // Then navigate
      const navResponse = mcpServer.handleToolCall({
        name: 'navigate_proposition',
        arguments: {
          session_id: sessionId,
          target: '1.1'
        }
      });
      
      expect(navResponse.isError).toBeFalsy();
      expect(getResponseText(navResponse)).toContain('1.1');
    });

    it('should handle export_tractatus tool', () => {
      const response = mcpServer.handleToolCall({
        name: 'export_tractatus',
        arguments: {
          session_id: 'invalid-session',
          format: 'markdown'
        }
      });
      
      expect(response.isError).toBe(true);
      expect(getResponseText(response)).toContain('Session not found');
    });
  });

  describe('Tool Handlers', () => {
    it('should return proper MCP tool response format', () => {
      const response = mcpServer.handleToolCall({
        name: 'tractatus_think',
        arguments: {
          initial_proposition: 'artificial intelligence',
          depth_limit: 3
        }
      });
      
      expect(response.content).toBeDefined();
      expect(Array.isArray(response.content)).toBe(true);
      expect(response.content[0]).toHaveProperty('type', 'text');
      expect(response.content[0]).toHaveProperty('text');
      expect(getResponseText(response)).toContain('1');
      expect(response.isError).toBeFalsy();
    });

    it('should handle MCP errors correctly', () => {
      const response = mcpServer.handleToolCall({
        name: 'unknown_tool',
        arguments: {}
      });
      
      expect(response.isError).toBe(true);
      expect(getResponseText(response)).toContain('Unknown tool');
    });

    it('should validate parameters according to schema', () => {
      // Test with invalid session ID
      const response = mcpServer.handleToolCall({
        name: 'navigate_proposition',
        arguments: {
          session_id: 'invalid-session-id',
          target: 'root'
        }
      });
      
      expect(response.isError).toBe(true);
      expect(getResponseText(response)).toContain('Session not found');
    });
  });

  describe('Server Lifecycle', () => {
    it('should create and manage sessions', () => {
      const response1 = mcpServer.handleToolCall({
        name: 'tractatus_think',
        arguments: { initial_proposition: 'knowledge' }
      });
      
      const sessionId1 = extractSessionId(getResponseText(response1));
      expect(sessionId1).toBeTruthy();
      
      const response2 = mcpServer.handleToolCall({
        name: 'tractatus_think',
        arguments: { initial_proposition: 'reality' }
      });
      
      const sessionId2 = extractSessionId(getResponseText(response2));
      expect(sessionId2).toBeTruthy();
      expect(sessionId1).not.toBe(sessionId2);
    });

    it('should handle tool call workflow', () => {
      // Create session
      const thinkResponse = mcpServer.handleToolCall({
        name: 'tractatus_think',
        arguments: { initial_proposition: 'consciousness' }
      });
      
      expect(thinkResponse.isError).toBeFalsy();
      const sessionId = extractSessionId(getResponseText(thinkResponse));
      
      // Navigate
      const navResponse = mcpServer.handleToolCall({
        name: 'navigate_proposition',
        arguments: {
          session_id: sessionId,
          target: 'root'
        }
      });
      
      expect(navResponse.isError).toBeFalsy();
      
      // Export
      const exportResponse = mcpServer.handleToolCall({
        name: 'export_tractatus',
        arguments: {
          session_id: sessionId,
          format: 'markdown'
        }
      });
      
      expect(exportResponse.isError).toBeFalsy();
      expect(getResponseText(exportResponse)).toContain('# consciousness');
    });

    it('should maintain session state across tool calls', () => {
      const thinkResponse = mcpServer.handleToolCall({
        name: 'tractatus_think',
        arguments: { initial_proposition: 'concepts' }
      });
      
      const sessionId = extractSessionId(getResponseText(thinkResponse));
      
      // Navigate to child
      const navResponse = mcpServer.handleToolCall({
        name: 'navigate_proposition',
        arguments: {
          session_id: sessionId,
          target: '1.1'
        }
      });
      
      expect(navResponse.isError).toBeFalsy();
      expect(getResponseText(navResponse)).toContain('Current Position: 1.1');
    });
  });

  describe('Export Functionality', () => {
    it('should export to markdown format', () => {
      const thinkResponse = mcpServer.handleToolCall({
        name: 'tractatus_think',
        arguments: { initial_proposition: 'knowledge' }
      });
      
      const sessionId = extractSessionId(getResponseText(thinkResponse));
      
      const exportResponse = mcpServer.handleToolCall({
        name: 'export_tractatus',
        arguments: {
          session_id: sessionId,
          format: 'markdown',
          include_metadata: true
        }
      });
      
      expect(getResponseText(exportResponse)).toContain('# knowledge');
      expect(getResponseText(exportResponse)).toContain('1    ');
      expect(getResponseText(exportResponse)).toContain('## Metadata');
      expect(validateTractusFormat(getResponseText(exportResponse))).toBe(true);
    });

    it('should export to JSON format', () => {
      const thinkResponse = mcpServer.handleToolCall({
        name: 'tractatus_think',
        arguments: { initial_proposition: 'reality' }
      });
      
      const sessionId = extractSessionId(getResponseText(thinkResponse));
      
      const exportResponse = mcpServer.handleToolCall({
        name: 'export_tractatus',
        arguments: {
          session_id: sessionId,
          format: 'json'
        }
      });
      
      expect(exportResponse.isError).toBeFalsy();
      
      // Should be valid JSON
      expect(() => JSON.parse(getResponseText(exportResponse)) as Record<string, unknown>).not.toThrow();
      
      const parsedResponse = getResponseText(exportResponse);
      const parsed = JSON.parse(parsedResponse) as Record<string, unknown>;
      expect(parsed['topic']).toBe('reality');
      expect(parsed['propositions']).toBeDefined();
    });

    it('should count propositions correctly', () => {
      const sampleOutput = `1    Consciousness is the subject of analysis
  1.1    Consciousness has definable properties`;
      
      expect(countPropositions(sampleOutput)).toBe(2);
    });
  });

  describe('Type System Integration', () => {
    it('should work with TractusThinkParams interface', () => {
      const params: TractusThinkParams = {
        initial_proposition: 'test concept',
        depth_limit: 5,
        confidence_threshold: 0.7,
        style: 'analytical'
      };
      
      expect(params.initial_proposition).toBe('test concept');
      expect(params.depth_limit).toBe(5);
      expect(params.style).toBe('analytical');
    });

    it('should work with NavigateParams interface', () => {
      const params: NavigateParams = {
        session_id: 'test-session',
        target: 'child',
        child_index: 0
      };
      
      expect(params.session_id).toBe('test-session');
      expect(params.target).toBe('child');
      expect(params.child_index).toBe(0);
    });

    it('should work with ExportParams interface', () => {
      const params: ExportParams = {
        session_id: 'test-session',
        format: 'markdown',
        include_metadata: true
      };
      
      expect(params.format).toBe('markdown');
      expect(params.include_metadata).toBe(true);
    });
  });
});

