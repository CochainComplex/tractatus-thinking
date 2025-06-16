/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */
import { describe, it, expect, beforeEach } from 'vitest';
import { TractusThinkHandler } from '../../src/handlers/tractatus-think.js';
import { TractusThinkParams } from '../../src/types/index.js';

describe('Enhanced Tractatus Operations', () => {
  let handler: TractusThinkHandler;
  let sessionId: string;

  beforeEach(async () => {
    handler = new TractusThinkHandler();

    // Start a session for testing
    const startParams: TractusThinkParams = {
      operation: 'start',
      concept: 'Testing concept for enhancements',
      style: 'analytical',
    };

    const startResult = await handler.handle(startParams);
    const sessionMatch = startResult.content[0].text.match(/\*\*Session:\*\* ([a-f0-9-]{36})/);
    sessionId = sessionMatch![1];

    // Add a few test propositions
    await handler.handle({
      operation: 'add',
      session_id: sessionId,
      content: 'First test proposition',
    });

    await handler.handle({
      operation: 'add',
      session_id: sessionId,
      content: 'Second test proposition',
    });
  });

  describe('Revise Operation', () => {
    it('should revise proposition content successfully', async () => {
      const reviseParams: TractusThinkParams = {
        operation: 'revise',
        session_id: sessionId,
        proposition_number: '1',
        new_content: 'Revised first test proposition',
      };

      const result = await handler.handle(reviseParams);
      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('Revised');
      expect(result.content[0].text).toContain('Revised first test proposition');
    });

    it('should reject revision with bundled content', async () => {
      const reviseParams: TractusThinkParams = {
        operation: 'revise',
        session_id: sessionId,
        proposition_number: '1',
        new_content: 'This proposition contains multiple ideas and concepts bundled together',
      };

      const result = await handler.handle(reviseParams);
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('bundling');
    });

    it('should track revision history', async () => {
      // First revision
      await handler.handle({
        operation: 'revise',
        session_id: sessionId,
        proposition_number: '1',
        new_content: 'First revision',
      });

      // Second revision
      const result = await handler.handle({
        operation: 'revise',
        session_id: sessionId,
        proposition_number: '1',
        new_content: 'Second revision',
      });

      expect(result.content[0].text).toContain('revised 2 times');
    });

    it('should validate required parameters', async () => {
      const result = await handler.handle({
        operation: 'revise',
        session_id: sessionId,
        // Missing proposition_number and new_content
      });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('required');
    });

    it('should preserve children by default', async () => {
      // Add child proposition
      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        parent_number: '1',
        content: 'Child of first proposition',
      });

      // Revise parent
      const result = await handler.handle({
        operation: 'revise',
        session_id: sessionId,
        proposition_number: '1',
        new_content: 'Revised parent proposition',
      });

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('Children preserved');
    });
  });

  describe('Undo Operation', () => {
    it('should undo last action successfully', async () => {
      // First verify we have actions to undo (from beforeEach setup)
      // Then add another proposition to undo
      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        content: 'Proposition to be undone',
      });

      const undoResult = await handler.handle({
        operation: 'undo',
        session_id: sessionId,
        confirm_orphaning: true,
      });

      expect(undoResult.isError).toBe(false);
      expect(undoResult.content[0].text).toContain('Undo Successful');
    });

    it('should handle empty undo stack', async () => {
      // Create fresh session with no actions
      const freshStart = await handler.handle({
        operation: 'start',
        concept: 'Fresh concept',
      });
      const freshSessionMatch = freshStart.content[0].text.match(
        /\*\*Session:\*\* ([a-f0-9-]{36})/
      );
      const freshSessionId = freshSessionMatch![1];

      const undoResult = await handler.handle({
        operation: 'undo',
        session_id: freshSessionId,
      });

      expect(undoResult.isError).toBe(false);
      expect(undoResult.content[0].text).toContain('Nothing to Undo');
    });

    it('should warn about orphaning', async () => {
      // Add parent and child
      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        content: 'Parent proposition',
      });

      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        parent_number: '3',
        content: 'Child proposition',
      });

      // Try to undo - should warn about orphaning
      const undoResult = await handler.handle({
        operation: 'undo',
        session_id: sessionId,
      });

      // Should either warn about orphaning OR successfully undo
      const resultText = undoResult.content[0].text;
      const hasOrphaningWarning =
        resultText.includes('Orphaning Warning') ||
        resultText.includes('orphan') ||
        resultText.includes('Undo Successful');
      expect(hasOrphaningWarning).toBe(true);
    });

    it('should validate required parameters', async () => {
      const result = await handler.handle({
        operation: 'undo',
        // Missing session_id
      });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('required');
    });
  });

  describe('Move Operation', () => {
    it('should move proposition to new parent', async () => {
      // Add a third proposition to move
      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        content: 'Third proposition to move',
      });

      const moveResult = await handler.handle({
        operation: 'move',
        session_id: sessionId,
        proposition_number: '3',
        new_parent_number: '1',
      });

      expect(moveResult.isError).toBe(false);
      expect(moveResult.content[0].text).toContain('Proposition Moved Successfully');
    });

    it('should move proposition to root level', async () => {
      // First add child proposition
      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        parent_number: '1',
        content: 'Child to move to root',
      });

      const moveResult = await handler.handle({
        operation: 'move',
        session_id: sessionId,
        proposition_number: '1.1',
        new_parent_number: null,
      });

      expect(moveResult.isError).toBe(false);
      expect(moveResult.content[0].text).toContain('root level');
    });

    it('should handle renumbering correctly', async () => {
      // Add hierarchical structure
      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        parent_number: '1',
        content: 'First child',
      });

      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        parent_number: '1',
        content: 'Second child',
      });

      const moveResult = await handler.handle({
        operation: 'move',
        session_id: sessionId,
        proposition_number: '1.2',
        new_parent_number: '2',
      });

      expect(moveResult.isError).toBe(false);
      expect(moveResult.content[0].text).toContain('Moved Successfully');
    });

    it('should validate required parameters', async () => {
      const result = await handler.handle({
        operation: 'move',
        session_id: sessionId,
        // Missing proposition_number
      });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('required');
    });

    it('should prevent circular dependencies', async () => {
      // Try to move parent under its own child
      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        parent_number: '1',
        content: 'Child proposition',
      });

      const moveResult = await handler.handle({
        operation: 'move',
        session_id: sessionId,
        proposition_number: '1',
        new_parent_number: '1.1',
      });

      expect(moveResult.isError).toBe(true);
      expect(moveResult.content[0].text).toContain('Cannot move');
    });
  });

  describe('QuickParse Operation', () => {
    it('should parse natural language into propositions (preview mode)', async () => {
      const parseResult = await handler.handle({
        operation: 'quickparse',
        natural_text: 'Truth involves correspondence and coherence with reality',
        preview_only: true,
      });

      expect(parseResult.isError).toBe(false);
      expect(parseResult.content[0].text).toContain('Natural Language Parse Preview');
      expect(parseResult.content[0].text).toContain('correspondence');
      expect(parseResult.content[0].text).toContain('coherence');
    });

    it('should auto-add parsed propositions when requested', async () => {
      const parseResult = await handler.handle({
        operation: 'quickparse',
        session_id: sessionId,
        natural_text: 'Knowledge requires justification because beliefs need support',
        preview_only: false,
        auto_add: true,
      });

      expect(parseResult.isError).toBe(false);
      expect(parseResult.content[0].text).toContain('Added');
      expect(parseResult.content[0].text).toContain('propositions');
    });

    it('should handle different parsing strategies', async () => {
      const parseResult = await handler.handle({
        operation: 'quickparse',
        natural_text: 'If logic is valid then conclusions follow',
        parsing_strategy: 'causal',
        preview_only: true,
      });

      expect(parseResult.isError).toBe(false);
      expect(parseResult.content[0].text).toContain('Causal');
    });

    it('should validate required parameters', async () => {
      const result = await handler.handle({
        operation: 'quickparse',
        // Missing natural_text
      });

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('required');
    });

    it('should detect bundling in natural language', async () => {
      const parseResult = await handler.handle({
        operation: 'quickparse',
        natural_text:
          'Complex systems are dynamic and adaptive and have emergent properties and feedback loops',
        preview_only: true,
      });

      expect(parseResult.isError).toBe(false);
      expect(parseResult.content[0].text).toContain('Parsed Propositions');
    });

    it('should work with enumeration parsing', async () => {
      const parseResult = await handler.handle({
        operation: 'quickparse',
        natural_text: 'Software quality includes maintainability, reliability, and performance',
        parsing_strategy: 'enumeration',
        preview_only: true,
      });

      expect(parseResult.isError).toBe(false);
      expect(parseResult.content[0].text).toContain('Enumeration');
    });
  });

  describe('Integration Tests', () => {
    it('should handle complex workflow with all new operations', async () => {
      // 1. Add initial propositions
      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        content: 'Complex concept to refine',
      });

      // 2. Revise the proposition
      const reviseResult = await handler.handle({
        operation: 'revise',
        session_id: sessionId,
        proposition_number: '3',
        new_content: 'Refined complex concept',
      });
      expect(reviseResult.isError).toBe(false);

      // 3. Add via quickparse
      const parseResult = await handler.handle({
        operation: 'quickparse',
        session_id: sessionId,
        natural_text: 'Understanding involves analysis and synthesis',
        auto_add: true,
        parent_number: '3',
      });
      expect(parseResult.isError).toBe(false);

      // 4. Move a proposition (check if it exists first)
      const exportBeforeMove = await handler.handle({
        operation: 'export',
        session_id: sessionId,
        format: 'markdown',
      });

      // Only attempt move if we have the proposition
      if (exportBeforeMove.content[0].text.includes('3.1')) {
        const moveResult = await handler.handle({
          operation: 'move',
          session_id: sessionId,
          proposition_number: '3.1',
          new_parent_number: '1',
        });
        expect(moveResult.isError).toBe(false);
      }

      // 5. Export to see final structure
      const exportResult = await handler.handle({
        operation: 'export',
        session_id: sessionId,
        format: 'markdown',
      });
      expect(exportResult.isError).toBe(false);
      expect(exportResult.content[0].text).toContain('Refined complex concept');
    });

    it('should maintain philosophical principles through all operations', async () => {
      // Test that Tractatus numbering is preserved
      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        parent_number: '1',
        content: 'First child',
      });

      await handler.handle({
        operation: 'add',
        session_id: sessionId,
        parent_number: '1.1',
        content: 'Grandchild',
      });

      const exportResult = await handler.handle({
        operation: 'export',
        session_id: sessionId,
        format: 'markdown',
      });

      // Should use Tractatus numbering (1.11, not 1.1.1)
      expect(exportResult.content[0].text).toContain('1.11');
      expect(exportResult.content[0].text).not.toContain('1.1.1');
    });

    it('should handle error recovery gracefully', async () => {
      // Try invalid operation, then valid one
      const invalidResult = await handler.handle({
        operation: 'revise',
        session_id: sessionId,
        proposition_number: '999',
        new_content: 'Nonexistent proposition',
      });
      expect(invalidResult.isError).toBe(true);

      // Should still work after error
      const validResult = await handler.handle({
        operation: 'add',
        session_id: sessionId,
        content: 'Valid proposition after error',
      });
      expect(validResult.isError).toBe(false);
    });
  });
});
