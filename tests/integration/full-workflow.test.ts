/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/strict-boolean-expressions */
import { describe, it, expect, beforeEach } from 'vitest';
import { TractusThinkHandler } from '../../src/handlers/tractatus-think.js';
import { TractusThinkParams } from '../../src/types/index.js';

describe('Full Philosophical Analysis Workflow - Legacy Compatibility', () => {
  let handler: TractusThinkHandler;

  beforeEach(() => {
    handler = new TractusThinkHandler();
  });

  describe('Complete Analysis Cycle', () => {
    it('should complete a full analysis cycle', async () => {
      // 1. Start thinking session using unified interface
      const thinkParams: TractusThinkParams = {
        operation: 'start',
        concept: 'What is truth?',
        style: 'analytical',
        depth_limit: 4,
      };

      const thinkResult = await handler.handle(thinkParams);
      expect(thinkResult.isError).toBe(false);

      // Extract session ID
      const responseText = thinkResult.content[0].text;
      const sessionIdMatch = responseText.match(/\*\*Session:\*\* ([a-f0-9-]{36})/);
      expect(sessionIdMatch).toBeTruthy();
      const sessionId = sessionIdMatch![1];

      // 2. Add propositions using unified interface
      const addParams1: TractusThinkParams = {
        operation: 'add',
        session_id: sessionId,
        content: 'Truth is correspondence between statements and reality',
      };
      const addResult1 = await handler.handle(addParams1);
      expect(addResult1.isError).toBe(false);

      const addParams2: TractusThinkParams = {
        operation: 'add',
        session_id: sessionId,
        parent_number: '1',
        content: 'Correspondence requires structural similarity',
      };
      const addResult2 = await handler.handle(addParams2);
      expect(addResult2.isError).toBe(false);

      const addParams3: TractusThinkParams = {
        operation: 'add',
        session_id: sessionId,
        content: 'Truth has pragmatic utility for action',
      };
      const addResult3 = await handler.handle(addParams3);
      expect(addResult3.isError).toBe(false);

      // 3. Navigate through the structure
      const navParams: TractusThinkParams = {
        operation: 'navigate',
        session_id: sessionId,
        target: 'root',
      };

      const navResult = await handler.handle(navParams);
      expect(navResult.isError).toBe(false);
      expect(navResult.content[0].text).toContain('Current Position: 1');

      // 4. Navigate to child
      const navToChild: TractusThinkParams = {
        operation: 'navigate',
        session_id: sessionId,
        target: 'child',
        child_index: 0,
      };

      const childResult = await handler.handle(navToChild);
      expect(childResult.isError).toBe(false);
      expect(childResult.content[0].text).toContain('Current Position: 1.1');

      // 5. Export in markdown format
      const exportParams: TractusThinkParams = {
        operation: 'export',
        session_id: sessionId,
        format: 'markdown',
        include_metadata: true,
      };

      const exportResult = await handler.handle(exportParams);
      expect(exportResult.isError).toBe(false);
      expect(exportResult.content[0].text).toContain('1\t');
      expect(exportResult.content[0].text).toContain('**Export Information:**');

      // 6. Export in JSON format
      const jsonExportParams: TractusThinkParams = {
        operation: 'export',
        session_id: sessionId,
        format: 'json',
      };

      const jsonResult = await handler.handle(jsonExportParams);
      expect(jsonResult.isError).toBe(false);
      expect(jsonResult.content[0].text).toContain('"propositions"');

      // 7. Analyze structure
      const analyzeParams: TractusThinkParams = {
        operation: 'analyze',
        session_id: sessionId,
      };

      const analyzeResult = await handler.handle(analyzeParams);
      expect(analyzeResult.isError).toBe(false);
      expect(analyzeResult.content[0].text).toContain('## [ANALYZING] Enhanced Structure Analysis');
      expect(analyzeResult.content[0].text).toContain('**Total Propositions**: 3');
    });

    it('should handle philosophical analysis with depth', async () => {
      // Start with consciousness analysis
      const startParams: TractusThinkParams = {
        operation: 'start',
        concept: 'What is consciousness?',
        style: 'exhaustive',
        depth_limit: 5,
      };

      const startResult = await handler.handle(startParams);
      expect(startResult.isError).toBe(false);

      const sessionId = startResult.content[0].text.match(/\*\*Session:\*\* ([a-f0-9-]{36})/)![1];

      // Build a deeper structure
      const propositions = [
        { content: 'Consciousness involves subjective experience', parent: null },
        { content: 'Subjective experience has qualitative properties', parent: '1' },
        { content: 'Qualitative properties are known as qualia', parent: '1.1' },
        { content: 'Consciousness exhibits intentionality', parent: null },
        { content: 'Mental states are directed toward objects', parent: '2' },
      ];

      for (const prop of propositions) {
        const addParams: TractusThinkParams = {
          operation: 'add',
          session_id: sessionId,
          content: prop.content,
          parent_number: prop.parent,
        };

        const result = await handler.handle(addParams);
        expect(result.isError).toBe(false);
      }

      // Analyze the complete structure
      const analyzeParams: TractusThinkParams = {
        operation: 'analyze',
        session_id: sessionId,
      };

      const analyzeResult = await handler.handle(analyzeParams);
      expect(analyzeResult.isError).toBe(false);
      expect(analyzeResult.content[0].text).toContain('**Total Propositions**: 5');
      expect(analyzeResult.content[0].text).toContain('**Maximum Depth**: 3');
    });
  });

  describe('Error Handling', () => {
    it('should handle session not found gracefully', async () => {
      const invalidParams: TractusThinkParams = {
        operation: 'add',
        session_id: 'invalid-session-id',
        content: 'test content',
      };

      const result = await handler.handle(invalidParams);
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Session invalid-session-id not found');
    });

    it('should validate required parameters', async () => {
      const invalidParams: TractusThinkParams = {
        operation: 'start',
        // Missing concept
      };

      const result = await handler.handle(invalidParams);
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('concept is required for start operation');
    });
  });
});
