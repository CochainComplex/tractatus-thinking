# Task 07: Create MCP Tool Handlers ❌

**Status:** Not Started  
**Dependencies:** `05-core-engine.md`, `06-utilities.md` completed  
**Estimated Time:** 40 minutes  
**Priority:** Critical

## Prerequisites Check
- [ ] Task 05 completed (✅ in `implementation/05-core-engine.md`)
- [ ] Task 06 completed (✅ in `implementation/06-utilities.md`)
- [ ] TractusEngine and utilities implemented
- [ ] TypeScript compilation working

## Objective
Create the three MCP tool handlers that expose the Wittgenstein thinking functionality: tractatus_think, navigate_proposition, and export_tractatus.

## Implementation Steps

### 1. Create Session Manager
Create `src/handlers/session-manager.ts`:

```typescript
import { TractusTree, SessionManager as ISessionManager } from '../types/index.js';
import { v4 as uuidv4 } from 'uuid';

export class SessionManager implements ISessionManager {
  private sessions: Map<string, TractusTree> = new Map();
  private maxSessions = 100;
  private sessionTTL = 24 * 60 * 60 * 1000; // 24 hours

  createSession(concept: string, tree: TractusTree): string {
    const sessionId = uuidv4();
    
    // Cleanup old sessions if at limit
    if (this.sessions.size >= this.maxSessions) {
      this.cleanupSessions();
    }
    
    tree.id = sessionId;
    this.sessions.set(sessionId, tree);
    
    return sessionId;
  }

  getSession(sessionId: string): TractusTree | undefined {
    const session = this.sessions.get(sessionId);
    
    if (session) {
      // Check if session is expired
      const age = Date.now() - session.metadata.created.getTime();
      if (age > this.sessionTTL) {
        this.sessions.delete(sessionId);
        return undefined;
      }
    }
    
    return session;
  }

  listSessions(): string[] {
    // Cleanup expired sessions first
    this.cleanupSessions();
    return Array.from(this.sessions.keys());
  }

  cleanupSessions(): void {
    const now = Date.now();
    
    for (const [sessionId, tree] of this.sessions.entries()) {
      const age = now - tree.metadata.created.getTime();
      if (age > this.sessionTTL) {
        this.sessions.delete(sessionId);
      }
    }
  }

  updateSession(sessionId: string, tree: TractusTree): boolean {
    if (this.sessions.has(sessionId)) {
      tree.metadata.lastModified = new Date();
      this.sessions.set(sessionId, tree);
      return true;
    }
    return false;
  }

  deleteSession(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }

  getSessionCount(): number {
    return this.sessions.size;
  }
}
```

### 2. Create Tractatus Think Handler
Create `src/handlers/tractatus_think.ts`:

```typescript
import { 
  MCPToolResponse, 
  TractusThinkParams,
  ThinkOptions,
  WittgensteinError,
  ErrorCode 
} from '../types/index.js';
import { TractusEngine } from '../tractatus/engine.js';
import { Formatter } from '../utils/formatter.js';
import { SessionManager } from './session-manager.js';

export class TractusThinkHandler {
  private engine: TractusEngine;
  private formatter: Formatter;
  private sessionManager: SessionManager;

  constructor() {
    this.engine = new TractusEngine();
    this.formatter = new Formatter();
    this.sessionManager = new SessionManager();
  }

  async handle(params: TractusThinkParams): Promise<MCPToolResponse> {
    try {
      // Validate parameters
      if (!params.initial_proposition || params.initial_proposition.trim().length === 0) {
        throw new WittgensteinError(
          'initial_proposition is required and cannot be empty',
          ErrorCode.GENERATION_ERROR
        );
      }

      // Prepare thinking options
      const options: ThinkOptions = {
        depth_limit: params.depth_limit || 5,
        confidence_threshold: params.confidence_threshold || 0.3,
        style: params.style || 'analytical',
        detect_silence: true,
        max_propositions: 50
      };

      // Generate thinking tree
      const tree = this.engine.think(params.initial_proposition, options);
      
      // Create session
      const sessionId = this.sessionManager.createSession(params.initial_proposition, tree);
      
      // Format output
      const formattedOutput = this.formatter.format(tree, {
        format: 'markdown',
        includeMetadata: true
      });

      // Prepare response
      const responseText = `# Tractatus Analysis: ${params.initial_proposition}\n\n` +
                          `**Session ID:** ${sessionId}\n\n` +
                          formattedOutput + 
                          `\n\n**Navigation:** Use \`navigate_proposition\` with session ID ${sessionId} to explore the tree.` +
                          `\n**Export:** Use \`export_tractatus\` with session ID ${sessionId} to export in different formats.`;

      return {
        content: [{
          type: 'text',
          text: responseText
        }],
        isError: false
      };

    } catch (error) {
      const errorMessage = error instanceof WittgensteinError 
        ? error.message 
        : `Unexpected error during thinking: ${error.message}`;

      return {
        content: [{
          type: 'text',
          text: `Error: ${errorMessage}`
        }],
        isError: true
      };
    }
  }

  getSessionManager(): SessionManager {
    return this.sessionManager;
  }
}
```

### 3. Create Navigation Handler
Create `src/handlers/navigate.ts`:

```typescript
import { 
  MCPToolResponse, 
  NavigateParams,
  NavigationResult,
  WittgensteinError,
  ErrorCode 
} from '../types/index.js';
import { SessionManager } from './session-manager.js';
import { Formatter } from '../utils/formatter.js';
import { NumberingSystem } from '../utils/numbering-system.js';

export class NavigationHandler {
  private sessionManager: SessionManager;
  private formatter: Formatter;
  private numberingSystem: NumberingSystem;

  constructor(sessionManager: SessionManager) {
    this.sessionManager = sessionManager;
    this.formatter = new Formatter();
    this.numberingSystem = new NumberingSystem();
  }

  async handle(params: NavigateParams): Promise<MCPToolResponse> {
    try {
      // Validate session
      const tree = this.sessionManager.getSession(params.session_id);
      if (!tree) {
        throw new WittgensteinError(
          `Session ${params.session_id} not found or expired`,
          ErrorCode.GENERATION_ERROR
        );
      }

      // Determine target proposition
      let targetNumber: string;
      
      switch (params.target) {
        case 'parent':
          targetNumber = this.navigateToParent(tree.currentPosition);
          break;
        case 'child':
          targetNumber = this.navigateToChild(tree.currentPosition, tree, params.child_index);
          break;
        case 'sibling':
          targetNumber = this.navigateToSibling(tree.currentPosition, tree);
          break;
        case 'root':
          targetNumber = '1';
          break;
        default:
          // Direct navigation to specific proposition
          targetNumber = params.target;
          break;
      }

      // Validate target exists
      const targetProposition = tree.propositions.get(targetNumber);
      if (!targetProposition) {
        throw new WittgensteinError(
          `Proposition ${targetNumber} not found in session`,
          ErrorCode.GENERATION_ERROR
        );
      }

      // Update navigation state
      tree.navigationHistory.push(targetNumber);
      tree.currentPosition = targetNumber;
      tree.metadata.lastModified = new Date();
      this.sessionManager.updateSession(params.session_id, tree);

      // Prepare navigation result
      const navigationResult = this.buildNavigationResult(targetProposition, tree);
      
      // Format response
      const responseText = this.formatNavigationResponse(navigationResult, tree);

      return {
        content: [{
          type: 'text',
          text: responseText
        }],
        isError: false
      };

    } catch (error) {
      const errorMessage = error instanceof WittgensteinError 
        ? error.message 
        : `Navigation error: ${error.message}`;

      return {
        content: [{
          type: 'text',
          text: `Error: ${errorMessage}`
        }],
        isError: true
      };
    }
  }

  private navigateToParent(currentPosition: string): string {
    const parentNumber = this.numberingSystem.getParentNumber(currentPosition);
    if (!parentNumber) {
      throw new WittgensteinError(
        `No parent proposition for ${currentPosition}`,
        ErrorCode.GENERATION_ERROR
      );
    }
    return parentNumber;
  }

  private navigateToChild(currentPosition: string, tree: any, childIndex?: number): string {
    const currentProp = tree.propositions.get(currentPosition);
    if (!currentProp || currentProp.children.length === 0) {
      throw new WittgensteinError(
        `No child propositions for ${currentPosition}`,
        ErrorCode.GENERATION_ERROR
      );
    }

    const index = childIndex || 0;
    if (index >= currentProp.children.length) {
      throw new WittgensteinError(
        `Child index ${index} out of range for ${currentPosition}`,
        ErrorCode.GENERATION_ERROR
      );
    }

    return currentProp.children[index];
  }

  private navigateToSibling(currentPosition: string, tree: any): string {
    const allNumbers = Array.from(tree.propositions.keys());
    const siblings = this.numberingSystem.getSiblings(currentPosition, allNumbers);
    
    if (siblings.length === 0) {
      throw new WittgensteinError(
        `No sibling propositions for ${currentPosition}`,
        ErrorCode.GENERATION_ERROR
      );
    }

    return siblings[0]; // Return first sibling
  }

  private buildNavigationResult(proposition: any, tree: any): NavigationResult {
    const allNumbers = Array.from(tree.propositions.keys());
    const siblings = this.numberingSystem.getSiblings(proposition.number, allNumbers)
      .map(num => tree.propositions.get(num))
      .filter(Boolean);

    return {
      proposition,
      path: tree.navigationHistory,
      siblings,
      canNavigateUp: this.numberingSystem.getParentNumber(proposition.number) !== null,
      canNavigateDown: proposition.children.length > 0
    };
  }

  private formatNavigationResponse(result: NavigationResult, tree: any): string {
    let response = `# Current Position: ${result.proposition.number}\n\n`;
    
    response += `**Proposition:** ${result.proposition.content}\n\n`;
    
    if (result.proposition.metadata.confidence < 0.5) {
      response += `⚠️ *Low confidence (${result.proposition.metadata.confidence.toFixed(2)})*\n\n`;
    }

    if (result.proposition.metadata.approachesSilence) {
      response += `🤫 *Approaching silence boundary*\n\n`;
    }

    // Show navigation options
    response += `## Navigation Options\n\n`;
    
    if (result.canNavigateUp) {
      const parentNum = this.numberingSystem.getParentNumber(result.proposition.number);
      response += `- **Up to parent:** ${parentNum}\n`;
    }
    
    if (result.canNavigateDown) {
      response += `- **Down to children:**\n`;
      result.proposition.children.forEach((childNum: string, index: number) => {
        const childProp = tree.propositions.get(childNum);
        response += `  - [${index}] ${childNum}: ${childProp.content.substring(0, 60)}...\n`;
      });
    }
    
    if (result.siblings.length > 0) {
      response += `- **Siblings:**\n`;
      result.siblings.forEach(sibling => {
        response += `  - ${sibling.number}: ${sibling.content.substring(0, 60)}...\n`;
      });
    }

    response += `\n**Path:** ${result.path.join(' → ')}\n`;
    response += `\n**Session ID:** ${tree.id}`;

    return response;
  }
}
```

### 4. Create Export Handler
Create `src/handlers/export.ts`:

```typescript
import { 
  MCPToolResponse, 
  ExportParams,
  ExportResult,
  WittgensteinError,
  ErrorCode 
} from '../types/index.js';
import { SessionManager } from './session-manager.js';
import { Formatter } from '../utils/formatter.js';

export class ExportHandler {
  private sessionManager: SessionManager;
  private formatter: Formatter;

  constructor(sessionManager: SessionManager) {
    this.sessionManager = sessionManager;
    this.formatter = new Formatter();
  }

  async handle(params: ExportParams): Promise<MCPToolResponse> {
    try {
      // Validate session
      const tree = this.sessionManager.getSession(params.session_id);
      if (!tree) {
        throw new WittgensteinError(
          `Session ${params.session_id} not found or expired`,
          ErrorCode.GENERATION_ERROR
        );
      }

      // Prepare export options
      const exportOptions = {
        format: params.format || 'markdown',
        includeMetadata: params.include_metadata !== false, // Default to true
        maxDepth: undefined, // Export all by default
        onlyComplete: false
      };

      // Generate export
      const exportResult: ExportResult = this.formatter.export(tree, exportOptions);
      
      // Format response based on export format
      let responseText: string;
      
      switch (exportOptions.format) {
        case 'json':
          responseText = `# Export: ${tree.topic} (JSON)\n\n\`\`\`json\n${exportResult.content}\n\`\`\``;
          break;
        case 'latex':
          responseText = `# Export: ${tree.topic} (LaTeX)\n\n\`\`\`latex\n${exportResult.content}\n\`\`\``;
          break;
        case 'graphviz':
          responseText = `# Export: ${tree.topic} (Graphviz)\n\n\`\`\`dot\n${exportResult.content}\n\`\`\``;
          break;
        case 'markdown':
        default:
          responseText = exportResult.content;
          break;
      }

      // Add export metadata
      responseText += `\n\n---\n**Export Information:**\n`;
      responseText += `- Format: ${exportResult.metadata.format}\n`;
      responseText += `- Generated: ${exportResult.metadata.generatedAt.toLocaleString()}\n`;
      responseText += `- Propositions: ${exportResult.metadata.propositionCount}\n`;
      responseText += `- Max Depth: ${exportResult.metadata.maxDepth}\n`;
      responseText += `- Session ID: ${params.session_id}`;

      return {
        content: [{
          type: 'text',
          text: responseText
        }],
        isError: false
      };

    } catch (error) {
      const errorMessage = error instanceof WittgensteinError 
        ? error.message 
        : `Export error: ${error.message}`;

      return {
        content: [{
          type: 'text',
          text: `Error: ${errorMessage}`
        }],
        isError: true
      };
    }
  }

  async handleBulkExport(sessionIds: string[], format: string = 'markdown'): Promise<MCPToolResponse> {
    try {
      const exports: string[] = [];
      
      for (const sessionId of sessionIds) {
        const result = await this.handle({
          session_id: sessionId,
          format: format as any,
          include_metadata: true
        });
        
        if (!result.isError) {
          exports.push(result.content[0].text);
        }
      }

      const combinedExport = exports.join('\n\n---\n\n');
      
      return {
        content: [{
          type: 'text',
          text: `# Bulk Export (${sessionIds.length} sessions)\n\n${combinedExport}`
        }],
        isError: false
      };

    } catch (error) {
      return {
        content: [{
          type: 'text',
          text: `Bulk export error: ${error.message}`
        }],
        isError: true
      };
    }
  }
}
```

### 5. Create Handlers Index
Create `src/handlers/index.ts`:

```typescript
export { TractusThinkHandler } from './tractatus_think.js';
export { NavigationHandler } from './navigate.js';
export { ExportHandler } from './export.js';
export { SessionManager } from './session-manager.js';
```

## Validation Commands
```bash
# Check TypeScript compilation
npm run typecheck

# Verify handler files exist
test -f src/handlers/tractatus_think.ts && test -f src/handlers/navigate.ts && test -f src/handlers/export.ts && test -f src/handlers/session-manager.ts

# Check exports
grep -q "export class TractusThinkHandler" src/handlers/tractatus_think.ts
grep -q "export class NavigationHandler" src/handlers/navigate.ts
grep -q "export class ExportHandler" src/handlers/export.ts
grep -q "export class SessionManager" src/handlers/session-manager.ts

# Run MCP integration tests
npm test -- mcp-integration
```

## Success Criteria
- [ ] All four handler files implemented
- [ ] TractusThinkHandler generates thinking sessions
- [ ] NavigationHandler enables tree traversal
- [ ] ExportHandler supports multiple formats
- [ ] SessionManager handles session lifecycle
- [ ] TypeScript compiles without errors
- [ ] All handlers properly handle errors
- [ ] Session management with TTL working
- [ ] Navigation supports parent/child/sibling movement
- [ ] Export supports markdown, JSON, LaTeX, Graphviz
- [ ] MCP integration tests pass
- [ ] Error handling with WittgensteinError types

## Next Task
Once complete, proceed to `integration/08-mcp-server.md`

## References
- `.claude/implementation-examples.md` (Handler examples)
- MCP SDK documentation
- `src/types/index.ts` (Type definitions)

---
**Auto-Status Update:** This task is ❌ Not Started. Mark as ✅ Complete when all success criteria met.