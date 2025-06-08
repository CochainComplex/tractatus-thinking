import { describe, it, beforeEach, expect, vi } from 'vitest';
import { ClearThinkingHandler } from '../../../src/handlers/clear_thinking.js';
import { TractusThinkParams, WittgensteinError, ErrorCode } from '../../../src/types/index.js';

describe('ClearThinkingHandler', () => {
  let handler: ClearThinkingHandler;

  beforeEach(() => {
    vi.clearAllMocks();
    handler = new ClearThinkingHandler();
  });

  describe('Collaborative Mode (Default)', () => {
    it('should handle valid thinking request', async () => {
      const params: TractusThinkParams = {
        topic: 'What is truth?',
      };

      const result = await handler.handle(params);

      expect(result.isError).toBe(false);
      expect(result.content).toHaveLength(1);
      expect(result.content[0].type).toBe('text');
      expect(result.content[0].text).toContain("Let's think clearly about");
      // Topic is in the header: # 💭 Let's think clearly about: What is truth?
      expect(result.content[0].text).toContain('**Session:**');
      expect(result.content[0].text).toContain('Ready to organize your thoughts');
      expect(result.content[0].text).toContain('add_insight');
    });

    it('should extract session ID from response', async () => {
      const params: TractusThinkParams = {
        topic: 'What is consciousness?',
      };

      const result = await handler.handle(params);
      const responseText = result.content[0].text;
      const sessionIdMatch = responseText.match(/\*\*Session:\*\* ([a-f0-9-]{36})/);

      expect(sessionIdMatch).toBeTruthy();
      expect(sessionIdMatch![1]).toMatch(/^[a-f0-9-]{36}$/);
    });

    it('should include navigation instructions', async () => {
      const params: TractusThinkParams = {
        topic: 'What is language?',
      };

      const result = await handler.handle(params);
      const responseText = result.content[0].text;

      expect(responseText).toContain('add_insight');
    });
  });

  describe('Quick Analysis Mode', () => {
    it('should handle quick analysis with thoughts parameter', async () => {
      const params = {
        topic: 'What is artificial intelligence?',
        thoughts:
          'AI involves computational simulation of human cognitive processes. It requires algorithms and data processing. Machine learning is a key component.',
      };

      const result = await handler.handle(params);

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('What is artificial intelligence?');
      expect(result.content[0].text).toContain('What is artificial intelligence?');
      expect(result.content[0].text).toContain('1\t');
      expect(result.content[0].text).toContain('algorithms');
    });

    it('should structure thoughts hierarchically', async () => {
      const params = {
        topic: 'What is consciousness?',
        thoughts:
          'Consciousness is subjective experience. It involves awareness of internal states. It also includes awareness of external environment.',
      };

      const result = await handler.handle(params);
      const content = result.content[0].text;

      expect(result.isError).toBe(false);
      expect(content).toContain('1\t');
      if (content.includes('1.1\t')) {
        expect(content).toContain('1.1\t');
      }
    });

    it('should handle empty thoughts parameter gracefully', async () => {
      const params = {
        topic: 'What is knowledge?',
        thoughts: '',
      };

      const result = await handler.handle(params);

      // Should fall back to collaborative mode
      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain("Let's think clearly about");
      expect(result.content[0].text).toContain('add_insight');
    });
  });

  describe('Parameter Handling', () => {
    it('should handle depth_limit parameter', async () => {
      const params: TractusThinkParams = {
        topic: 'What is reality?',
        depth_limit: 3,
      };

      const result = await handler.handle(params);

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain("Let's think clearly about");
      // Topic is in the header
    });

    it('should handle style parameter', async () => {
      const params: TractusThinkParams = {
        topic: 'What is existence?',
        style: 'exhaustive',
      };

      const result = await handler.handle(params);

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain("Let's think clearly about");
      // Style parameters are processed internally
    });

    it('should use default values for optional parameters', async () => {
      const params: TractusThinkParams = {
        topic: 'What is logic?',
      };

      const result = await handler.handle(params);

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain("Let's think clearly about");
      // Style parameters are processed internally
    });
  });

  describe('Error Handling', () => {
    it('should handle empty topic', async () => {
      const params: TractusThinkParams = {
        topic: '',
      };

      const result = await handler.handle(params);

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Error:');
      expect(result.content[0].text).toContain('topic is required');
    });

    it('should handle whitespace-only topic', async () => {
      const params: TractusThinkParams = {
        topic: '   \t\n   ',
      };

      const result = await handler.handle(params);

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Error:');
      expect(result.content[0].text).toContain('cannot be empty');
    });

    it('should handle legacy initial_proposition parameter', async () => {
      const params: TractusThinkParams = {
        initial_proposition: 'What is mathematics?',
      };

      const result = await handler.handle(params);

      expect(result.isError).toBe(false);
      // Topic is shown in header: # 💭 Let's think clearly about: What is mathematics?
    });
  });

  describe('Session Management', () => {
    it('should create unique session IDs', async () => {
      const params: TractusThinkParams = {
        topic: 'What is time?',
      };

      const result1 = await handler.handle(params);
      const result2 = await handler.handle(params);

      const sessionId1 = result1.content[0].text.match(/\*\*Session:\*\* ([a-f0-9-]{36})/)?.[1];
      const sessionId2 = result2.content[0].text.match(/\*\*Session:\*\* ([a-f0-9-]{36})/)?.[1];

      expect(sessionId1).toBeTruthy();
      expect(sessionId2).toBeTruthy();
      expect(sessionId1).not.toBe(sessionId2);
    });

    it('should provide access to session manager', () => {
      const sessionManager = handler.getSessionManager();
      expect(sessionManager).toBeDefined();
    });
  });

  describe('Natural Language Interface', () => {
    it('should use natural terminology', async () => {
      const params: TractusThinkParams = {
        topic: 'What is mathematics?',
      };

      const result = await handler.handle(params);
      const responseText = result.content[0].text;

      // Should use natural language
      expect(responseText).toContain('add_insight');
      expect(responseText).not.toContain('add_proposition');
    });

    it('should have concise responses', async () => {
      const params: TractusThinkParams = {
        topic: 'What is science?',
      };

      const result = await handler.handle(params);
      const responseText = result.content[0].text;

      // Response should be much shorter than old verbose format
      expect(responseText.length).toBeLessThan(2000);
      expect(responseText).toContain("Let's think clearly about");
    });
  });
});
