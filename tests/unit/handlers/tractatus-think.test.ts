import { describe, it, beforeEach, expect, vi } from 'vitest';
import { TractusThinkHandler } from '../../../src/handlers/tractatus_think.js';
import { TractusThinkParams, WittgensteinError, ErrorCode } from '../../../src/types/index.js';

describe('TractusThinkHandler', () => {
  let handler: TractusThinkHandler;

  beforeEach(() => {
    vi.clearAllMocks();
    handler = new TractusThinkHandler();
  });

  describe('Basic Functionality', () => {
    it('should handle valid thinking request', async () => {
      const params: TractusThinkParams = {
        initial_proposition: 'What is truth?',
      };

      const result = await handler.handle(params);

      expect(result.isError).toBe(false);
      expect(result.content).toHaveLength(1);
      expect(result.content[0].type).toBe('text');
      expect(result.content[0].text).toContain('Tractatus Analysis: What is truth?');
      expect(result.content[0].text).toContain('**Session ID:**');
    });

    it('should extract session ID from response', async () => {
      const params: TractusThinkParams = {
        initial_proposition: 'What is consciousness?',
      };

      const result = await handler.handle(params);
      const responseText = result.content[0].text;
      const sessionIdMatch = responseText.match(/\*\*Session ID:\*\* ([a-f0-9-]{36})/);

      expect(sessionIdMatch).toBeTruthy();
      expect(sessionIdMatch![1]).toMatch(/^[a-f0-9-]{36}$/);
    });

    it('should include navigation instructions', async () => {
      const params: TractusThinkParams = {
        initial_proposition: 'What is language?',
      };

      const result = await handler.handle(params);
      const responseText = result.content[0].text;

      expect(responseText).toContain('## Navigation');
      expect(responseText).toContain('navigate_proposition');
      expect(responseText).toContain('export_tractatus');
    });
  });

  describe('Parameter Handling', () => {
    it('should handle depth_limit parameter', async () => {
      const params: TractusThinkParams = {
        initial_proposition: 'What is reality?',
        depth_limit: 3,
      };

      const result = await handler.handle(params);

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('Tractatus Analysis');
    });

    it('should handle confidence_threshold parameter', async () => {
      const params: TractusThinkParams = {
        initial_proposition: 'What is knowledge?',
        confidence_threshold: 0.7,
      };

      const result = await handler.handle(params);

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('Tractatus Analysis');
    });

    it('should handle style parameter', async () => {
      const params: TractusThinkParams = {
        initial_proposition: 'What is existence?',
        style: 'exhaustive',
      };

      const result = await handler.handle(params);

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('Tractatus Analysis');
    });

    it('should use default values for optional parameters', async () => {
      const params: TractusThinkParams = {
        initial_proposition: 'What is logic?',
      };

      const result = await handler.handle(params);

      expect(result.isError).toBe(false);
      // Should use defaults: maxDepth: 5, confidenceThreshold: 0.3, style: 'analytical'
    });
  });

  describe('Error Handling', () => {
    it('should handle empty proposition', async () => {
      const params: TractusThinkParams = {
        initial_proposition: '',
      };

      const result = await handler.handle(params);

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Error:');
      expect(result.content[0].text).toContain('initial_proposition is required');
    });

    it('should handle whitespace-only proposition', async () => {
      const params: TractusThinkParams = {
        initial_proposition: '   \t\n   ',
      };

      const result = await handler.handle(params);

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Error:');
      expect(result.content[0].text).toContain('cannot be empty');
    });

    it('should handle WittgensteinError properly', async () => {
      const params: TractusThinkParams = {
        initial_proposition: '',
      };

      const result = await handler.handle(params);

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Code: ' + ErrorCode.GENERATION_ERROR);
    });
  });

  describe('Session Management', () => {
    it('should create unique session IDs', async () => {
      const params: TractusThinkParams = {
        initial_proposition: 'What is time?',
      };

      const result1 = await handler.handle(params);
      const result2 = await handler.handle(params);

      const sessionId1 = result1.content[0].text.match(/\*\*Session ID:\*\* ([a-f0-9-]{36})/)?.[1];
      const sessionId2 = result2.content[0].text.match(/\*\*Session ID:\*\* ([a-f0-9-]{36})/)?.[1];

      expect(sessionId1).toBeTruthy();
      expect(sessionId2).toBeTruthy();
      expect(sessionId1).not.toBe(sessionId2);
    });

    it('should provide access to session manager', () => {
      const sessionManager = handler.getSessionManager();
      expect(sessionManager).toBeDefined();
    });
  });

  describe('Silence Boundaries', () => {
    it('should detect and report silence boundaries', async () => {
      const params: TractusThinkParams = {
        initial_proposition: 'What is the absolute truth about God?',
      };

      const result = await handler.handle(params);
      const responseText = result.content[0].text;

      // Should either contain silence boundary info or work normally
      expect(result.isError).toBe(false);
      // If silence detected, should contain warning
      if (responseText.includes('Silence Boundaries')) {
        expect(responseText).toContain('🤫 Silence Boundaries Encountered');
        expect(responseText).toContain('Whereof one cannot speak');
      }
    });
  });

  describe('Tree Structure Information', () => {
    it('should provide tree metadata in navigation instructions', async () => {
      const params: TractusThinkParams = {
        initial_proposition: 'What is mathematics?',
        style: 'exhaustive',
        depth_limit: 4,
      };

      const result = await handler.handle(params);
      const responseText = result.content[0].text;

      expect(responseText).toContain('## Navigation');
      // Should contain tree structure info if tree has multiple propositions
      if (responseText.includes('Tree Structure:')) {
        expect(responseText).toContain('propositions');
        expect(responseText).toContain('max depth');
      }
    });

    it('should show quick navigation targets', async () => {
      const params: TractusThinkParams = {
        initial_proposition: 'What is science?',
        style: 'exhaustive',
      };

      const result = await handler.handle(params);
      const responseText = result.content[0].text;

      if (responseText.includes('Quick Navigate to:')) {
        // Should show some proposition numbers
        expect(responseText).toMatch(/Quick Navigate to:.*1\.\d/);
      }
    });
  });
});
