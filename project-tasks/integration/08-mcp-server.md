# Task 08: MCP Server Integration

## Status: ❌ Not Started

## Description
Configure and integrate the MCP server with all implemented handlers and tools.

## Dependencies
- ✅ Task 01: Type Definitions (types/index.ts exists)
- ❌ Task 05: Core Engine Implementation
- ❌ Task 06: Utility Functions
- ❌ Task 07: MCP Handlers

## Implementation Steps

### 1. Update src/index.ts with MCP Configuration
```typescript
import { McpServer } from '@modelcontextprotocol/sdk';
import { tractatusThinkHandler } from './handlers/tractatus-think';
import { navigatePropositionHandler } from './handlers/navigate-proposition';
import { exportTractatusHandler } from './handlers/export-tractatus';

// Configure server with all tools
server.setRequestHandler('tractatus_think', tractatusThinkHandler);
server.setRequestHandler('navigate_proposition', navigatePropositionHandler);
server.setRequestHandler('export_tractatus', exportTractatusHandler);
```

### 2. Add Schema Definitions
Create schemas for each tool in `src/schemas/`:
- `tractatus-think.schema.json`
- `navigate-proposition.schema.json`
- `export-tractatus.schema.json`

### 3. Session Management Setup
```typescript
// Global session store
const sessions = new Map<string, TractSession>();
const SESSION_TTL = 3600000; // 1 hour

// Cleanup expired sessions
setInterval(() => {
  const now = Date.now();
  for (const [id, session] of sessions) {
    if (now - session.lastAccessed > SESSION_TTL) {
      sessions.delete(id);
    }
  }
}, 300000); // Check every 5 minutes
```

### 4. Error Handling Middleware
```typescript
server.setErrorHandler((error: any) => {
  if (error instanceof TractatusError) {
    return { error: { code: error.code, message: error.message } };
  }
  return { error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } };
});
```

## Success Criteria
- [ ] All three MCP tools registered and callable
- [ ] Session management working with TTL
- [ ] Error handling properly configured
- [ ] Schema validation for all tool inputs
- [ ] Server starts without errors

## Validation Commands
```bash
# Start the server
npm run dev

# In another terminal, test MCP integration
claude mcp add . --scope local
claude "Test the tractatus_think tool with 'What is consciousness?'"
```

## Notes
- Ensure all handlers are properly typed
- Session cleanup is critical for memory management
- Follow MCP best practices for tool registration