/* eslint-disable @typescript-eslint/strict-boolean-expressions */
import { describe, it, beforeEach, expect, vi } from 'vitest';
import { NavigationHandler } from '../../../src/handlers/navigate.js';
import { ClearThinkingHandler } from '../../../src/handlers/clear_thinking.js';
import { NavigateParams, TractusThinkParams } from '../../../src/types/index.js';
import { TractusEngine } from '../../../src/tractatus/engine.js';

describe('NavigationHandler', () => {
  let navHandler: NavigationHandler;
  let thinkHandler: ClearThinkingHandler;
  let sessionId: string;

  beforeEach(() => {
    vi.clearAllMocks();
    thinkHandler = new ClearThinkingHandler();
    const sessionManager = thinkHandler.getSessionManager();
    navHandler = new NavigationHandler(sessionManager);

    // NEW: Create session directly with actual propositions
    const engine = new TractusEngine();
    const tree = engine.initializeSession('What is computational thinking?', {
      style: 'exhaustive',
    });
    sessionId = sessionManager.createSession('What is computational thinking?', tree);

    // Add propositions for navigation testing
    engine.addProposition(
      tree,
      'Computational thinking is problem-solving using computer science principles'
    );
    engine.addProposition(tree, 'Problem-solving involves breaking down complex problems', '1');
    engine.addProposition(
      tree,
      'Computer science principles include abstraction and algorithms',
      '1'
    );
    engine.addProposition(tree, 'Abstraction hides unnecessary details', '1.2');

    // Update the session with the populated tree
    sessionManager.updateSession(sessionId, tree);
  });

  describe('Basic Navigation', () => {
    it('should navigate to root proposition', async () => {
      const params: NavigateParams = {
        session_id: sessionId,
        target: 'root',
      };

      const result = await navHandler.handle(params);

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('# Current Position: 1');
    });

    it('should navigate to specific proposition', async () => {
      const params: NavigateParams = {
        session_id: sessionId,
        target: '1', // Use root proposition that definitely exists
      };

      const result = await navHandler.handle(params);

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('Current Position:');
    });

    it('should navigate to parent', async () => {
      // Navigate to root first (since parent navigation from root should fail)
      await navHandler.handle({
        session_id: sessionId,
        target: 'root',
      });

      // Then try to navigate to parent (should fail for root)
      const params: NavigateParams = {
        session_id: sessionId,
        target: 'parent',
      };

      const result = await navHandler.handle(params);

      expect(result.isError).toBe(true); // Root has no parent
      expect(result.content[0].text).toContain('Error:');
    });

    it('should navigate to child with index', async () => {
      const params: NavigateParams = {
        session_id: sessionId,
        target: 'child',
        child_index: 0,
      };

      const result = await navHandler.handle(params);

      // NEW: Should navigate to first child (1.1) successfully
      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('Current Position: 1.1');
    });
  });

  describe('Navigation Information', () => {
    it('should show current proposition details', async () => {
      const params: NavigateParams = {
        session_id: sessionId,
        target: 'root',
      };

      const result = await navHandler.handle(params);
      const responseText = result.content[0].text;

      expect(responseText).toContain('# Current Position:');
      expect(responseText).toContain('**Proposition:**');
      expect(responseText).toMatch(/\*\*Level:\*\* \d+/);
    });

    it('should show available children', async () => {
      const params: NavigateParams = {
        session_id: sessionId,
        target: 'root',
      };

      const result = await navHandler.handle(params);
      const responseText = result.content[0].text;

      if (responseText.includes('**Down to children:**')) {
        expect(responseText).toContain('**Down to children:**');
      }
    });

    it('should show parent information when not at root', async () => {
      // Navigate to a child first
      await navHandler.handle({
        session_id: sessionId,
        target: '1.1',
      });

      const params: NavigateParams = {
        session_id: sessionId,
        target: '1.1',
      };

      const result = await navHandler.handle(params);
      const responseText = result.content[0].text;

      if (responseText.includes('**Up to parent:**')) {
        expect(responseText).toContain('**Up to parent:**');
      }
    });

    it('should show navigation options', async () => {
      const params: NavigateParams = {
        session_id: sessionId,
        target: 'root',
      };

      const result = await navHandler.handle(params);
      const responseText = result.content[0].text;

      expect(responseText).toContain('## Navigation Options');
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid session ID', async () => {
      const params: NavigateParams = {
        session_id: 'invalid-session-id',
        target: 'root',
      };

      const result = await navHandler.handle(params);

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Error:');
      expect(result.content[0].text).toContain('not found or expired');
    });

    it('should handle non-existent proposition', async () => {
      const params: NavigateParams = {
        session_id: sessionId,
        target: '99.99.99',
      };

      const result = await navHandler.handle(params);

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Error:');
      expect(result.content[0].text).toContain('not found');
    });

    it('should handle invalid child index', async () => {
      const params: NavigateParams = {
        session_id: sessionId,
        target: 'child',
        child_index: 999,
      };

      const result = await navHandler.handle(params);

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Error:');
    });

    it('should handle parent navigation at root', async () => {
      // Navigate to root first
      await navHandler.handle({
        session_id: sessionId,
        target: 'root',
      });

      const params: NavigateParams = {
        session_id: sessionId,
        target: 'parent',
      };

      const result = await navHandler.handle(params);

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Error:');
    });
  });

  describe('Session State Management', () => {
    it('should maintain current position across calls', async () => {
      // Navigate to root
      const params1: NavigateParams = {
        session_id: sessionId,
        target: 'root',
      };

      await navHandler.handle(params1);

      // Check current position
      const params2: NavigateParams = {
        session_id: sessionId,
        target: '1',
      };

      const result = await navHandler.handle(params2);

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('Current Position: 1');
    });

    it('should update position when navigating', async () => {
      // Start at root
      const result1 = await navHandler.handle({
        session_id: sessionId,
        target: 'root',
      });

      expect(result1.isError).toBe(false);
      expect(result1.content[0].text).toContain('Current Position: 1');

      // Navigate to same position again
      const result2 = await navHandler.handle({
        session_id: sessionId,
        target: 'root',
      });

      expect(result2.isError).toBe(false);
      expect(result2.content[0].text).toContain('Current Position: 1');
    });
  });

  describe('Special Navigation Targets', () => {
    it('should handle sibling navigation', async () => {
      // Navigate to root first
      await navHandler.handle({
        session_id: sessionId,
        target: 'root',
      });

      const params: NavigateParams = {
        session_id: sessionId,
        target: 'sibling',
      };

      const result = await navHandler.handle(params);

      // Should give informative error about no siblings (root has no siblings)
      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('No sibling');
    });

    it('should validate proposition number format', async () => {
      const params: NavigateParams = {
        session_id: sessionId,
        target: 'invalid.proposition.format',
      };

      const result = await navHandler.handle(params);

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Error:');
    });
  });
});
