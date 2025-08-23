import { describe, it, expect, beforeEach } from 'vitest';
import { TractusThinkHandler } from '../../src/handlers/tractatus-think.js';
import { TractusThinkParams } from '../../src/types/index.js';

describe('TractusThink Unified Interface', () => {
  let handler: TractusThinkHandler;

  beforeEach(() => {
    handler = new TractusThinkHandler();
  });

  describe('Complete Workflow - Unified Interface', () => {
    it('should complete full analysis workflow with unified interface', async () => {
      // 1. START: Initialize analysis
      const startParams: TractusThinkParams = {
        operation: 'start',
        concept: 'What is a well-designed API?',
        style: 'analytical',
        depth_limit: 4,
      };

      const startResult = await handler.handle(startParams);
      expect(startResult.isError).toBe(false);
      expect(startResult.content[0].text).toContain('Session:');

      // Extract session ID
      const responseText = startResult.content[0].text;
      const sessionIdMatch = responseText.match(/\*\*Session:\*\* ([a-f0-9-]{36})/);
      expect(sessionIdMatch).toBeTruthy();
      const sessionId = sessionIdMatch![1];

      // 2. ADD: Build logical structure
      const addParams1: TractusThinkParams = {
        operation: 'add',
        session_id: sessionId,
        content: 'Well-designed APIs have clear contracts',
      };

      const addResult1 = await handler.handle(addParams1);
      expect(addResult1.isError).toBe(false);
      expect(addResult1.content[0].text).toContain('[SUCCESS] **1**:');
      expect(addResult1.content[0].text).toContain('Well-designed APIs have clear contracts');

      // 3. ADD: Decompose further
      const addParams2: TractusThinkParams = {
        operation: 'add',
        session_id: sessionId,
        parent_number: '1',
        content: 'Clear contracts specify inputs and outputs precisely',
        decomposition_type: 'clarification',
      };

      const addResult2 = await handler.handle(addParams2);
      expect(addResult2.isError).toBe(false);
      expect(addResult2.content[0].text).toContain('[SUCCESS] **1.1**:');

      // 4. ADD: Independent proposition
      const addParams3: TractusThinkParams = {
        operation: 'add',
        session_id: sessionId,
        content: 'Well-designed APIs are consistent in naming patterns',
      };

      const addResult3 = await handler.handle(addParams3);
      expect(addResult3.isError).toBe(false);
      expect(addResult3.content[0].text).toContain('[SUCCESS] **2**:');

      // 5. NAVIGATE: Review structure
      const navParams: TractusThinkParams = {
        operation: 'navigate',
        session_id: sessionId,
        target: '1.1',
      };

      const navResult = await handler.handle(navParams);
      expect(navResult.isError).toBe(false);
      expect(navResult.content[0].text).toContain('Current Position: 1.1');

      // 6. ANALYZE: Check structure
      const analyzeParams: TractusThinkParams = {
        operation: 'analyze',
        session_id: sessionId,
      };

      const analyzeResult = await handler.handle(analyzeParams);
      expect(analyzeResult.isError).toBe(false);
      expect(analyzeResult.content[0].text).toContain('## [ANALYZING] Enhanced Structure Analysis');
      expect(analyzeResult.content[0].text).toContain('**Total Propositions**:');
      expect(analyzeResult.content[0].text).toContain('**Maximum Depth**:');

      // 7. EXPORT: Get final analysis
      const exportParams: TractusThinkParams = {
        operation: 'export',
        session_id: sessionId,
        format: 'markdown',
        include_metadata: true,
      };

      const exportResult = await handler.handle(exportParams);
      expect(exportResult.isError).toBe(false);
      expect(exportResult.content[0].text).toContain('# What is a well-designed API?');
      expect(exportResult.content[0].text).toContain('1\tWell-designed APIs have clear contracts');
      expect(exportResult.content[0].text).toContain(
        '1.1\tClear contracts specify inputs and outputs precisely'
      );
      expect(exportResult.content[0].text).toContain(
        '2\tWell-designed APIs are consistent in naming patterns'
      );
    });

    it('should handle operation validation correctly', async () => {
      // Missing operation
      const invalidParams1 = {
        concept: 'test',
      } as TractusThinkParams;

      const result1 = await handler.handle(invalidParams1);
      expect(result1.isError).toBe(true);
      expect(result1.content[0].text).toContain('operation is required');

      // Missing concept for start operation
      const invalidParams2: TractusThinkParams = {
        operation: 'start',
      };

      const result2 = await handler.handle(invalidParams2);
      expect(result2.isError).toBe(true);
      expect(result2.content[0].text).toContain('concept is required for start operation');

      // Missing session_id for add operation
      const invalidParams3: TractusThinkParams = {
        operation: 'add',
        content: 'test content',
      };

      const result3 = await handler.handle(invalidParams3);
      expect(result3.isError).toBe(true);
      expect(result3.content[0].text).toContain(
        'session_id and content are required for add operation'
      );
    });

    it('should demonstrate practical concept analysis', async () => {
      // Analyze a software engineering concept
      const startParams: TractusThinkParams = {
        operation: 'start',
        concept: 'What makes code maintainable?',
        style: 'exhaustive',
      };

      const startResult = await handler.handle(startParams);
      expect(startResult.isError).toBe(false);

      const sessionId = startResult.content[0].text.match(/\*\*Session:\*\* ([a-f0-9-]{36})/)![1];

      // Build analysis of maintainability
      const propositions = [
        'Maintainable code has clear, readable structure',
        'Maintainable code follows consistent patterns',
        'Maintainable code has comprehensive tests',
        'Maintainable code minimizes coupling between components',
      ];

      for (const [index, content] of propositions.entries()) {
        const addParams: TractusThinkParams = {
          operation: 'add',
          session_id: sessionId,
          content,
        };

        const result = await handler.handle(addParams);
        expect(result.isError).toBe(false);
        expect(result.content[0].text).toContain(`[SUCCESS] **${index + 1}**:`);
      }

      // Analyze the structure
      const analyzeParams: TractusThinkParams = {
        operation: 'analyze',
        session_id: sessionId,
      };

      const analyzeResult = await handler.handle(analyzeParams);
      expect(analyzeResult.isError).toBe(false);
      expect(analyzeResult.content[0].text).toContain('**Total Propositions**: 4');
    });
  });

  describe('Error Handling', () => {
    it('should handle unknown operations', async () => {
      const invalidParams = {
        operation: 'unknown_operation',
      } as TractusThinkParams;

      const result = await handler.handle(invalidParams);
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Unknown operation: unknown_operation');
    });

    it('should handle non-existent session', async () => {
      const invalidParams: TractusThinkParams = {
        operation: 'add',
        session_id: 'non-existent-session',
        content: 'test content',
      };

      const result = await handler.handle(invalidParams);
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Session non-existent-session not found');
    });
  });
});
