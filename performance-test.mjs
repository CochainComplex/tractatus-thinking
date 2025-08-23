#!/usr/bin/env node

const startTime = process.hrtime.bigint();

try {
  // Import the MCP server module
  await import('./dist/index.js');
  
  const endTime = process.hrtime.bigint();
  const startupTime = Number(endTime - startTime) / 1000000; // Convert to milliseconds
  
  console.log('Startup time:', startupTime.toFixed(2), 'ms');
  console.log('Memory usage after startup:');
  const memoryUsage = process.memoryUsage();
  console.log('- RSS (Resident Set Size):', (memoryUsage.rss / 1024 / 1024).toFixed(2), 'MB');
  console.log('- Heap Used:', (memoryUsage.heapUsed / 1024 / 1024).toFixed(2), 'MB'); 
  console.log('- Heap Total:', (memoryUsage.heapTotal / 1024 / 1024).toFixed(2), 'MB');
  console.log('- External:', (memoryUsage.external / 1024 / 1024).toFixed(2), 'MB');
  
  // Test session manager memory overhead
  const { SessionManager } = await import('./dist/index.js');
  if (SessionManager) {
    const sessionManager = new SessionManager();
    const beforeSessions = process.memoryUsage();
    
    // Create multiple sessions to test memory scaling
    const sessions = [];
    for (let i = 0; i < 10; i++) {
      const mockTree = {
        id: `test-${i}`,
        topic: `Test topic ${i}`,
        propositions: new Map(),
        rootNumbers: [],
        currentPosition: '1',
        navigationHistory: ['1'],
        metadata: {
          totalPropositions: 0,
          maxDepth: 0,
          silenceBoundariesHit: [],
          contradictionsFound: [],
          style: 'analytical',
          created: new Date(),
          lastModified: new Date(),
        },
        options: {
          maxDepth: 5,
          confidenceThreshold: 0.3,
          silenceBoundaryStrict: false,
        },
        revisionHistory: new Map(),
        undoStack: [],
      };
      
      const sessionId = sessionManager.createSession(`concept-${i}`, mockTree);
      sessions.push(sessionId);
    }
    
    const afterSessions = process.memoryUsage();
    const sessionMemoryOverhead = (afterSessions.heapUsed - beforeSessions.heapUsed) / 1024; // KB
    console.log('Memory overhead for 10 sessions:', sessionMemoryOverhead.toFixed(2), 'KB');
    console.log('Average memory per session:', (sessionMemoryOverhead / 10).toFixed(2), 'KB');
  }
  
} catch (error) {
  console.error('Error during performance test:', error);
}