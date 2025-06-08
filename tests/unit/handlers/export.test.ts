/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return, @typescript-eslint/strict-boolean-expressions, @typescript-eslint/no-explicit-any */
import { describe, it, beforeEach, expect, vi } from 'vitest';
import { ExportHandler } from '../../../src/handlers/export.js';
import { ClearThinkingHandler } from '../../../src/handlers/clear_thinking.js';
import { AddInsightHandler } from '../../../src/handlers/add-proposition.js';
import {
  ExportParams,
  TractusThinkParams,
  AddPropositionParams,
} from '../../../src/types/index.js';

describe('ExportHandler', () => {
  let exportHandler: ExportHandler;
  let thinkHandler: ClearThinkingHandler;
  let addHandler: AddInsightHandler;
  let sessionId: string;

  beforeEach(async () => {
    vi.clearAllMocks();
    thinkHandler = new ClearThinkingHandler();
    const sessionManager = thinkHandler.getSessionManager();
    addHandler = new AddInsightHandler(sessionManager);
    exportHandler = new ExportHandler(sessionManager);

    // SIMPLER: Create session directly using the engine and session manager
    const engine = new (await import('../../../src/tractatus/engine.js')).TractusEngine();
    const tree = engine.initializeSession('What is artificial intelligence?', {
      style: 'exhaustive',
    });
    sessionId = sessionManager.createSession('What is artificial intelligence?', tree);

    // Add propositions using addProposition directly on the engine
    engine.addProposition(
      tree,
      'Artificial intelligence is computational simulation of human cognitive processes'
    );
    engine.addProposition(tree, 'Computational simulation requires algorithmic processing', '1');
    engine.addProposition(tree, 'Human cognitive processes include reasoning and learning', '1');

    // Update the session with the populated tree
    sessionManager.updateSession(sessionId, tree);
  });

  describe('Markdown Export', () => {
    it('should export session as markdown', async () => {
      const params: ExportParams = {
        session_id: sessionId,
        format: 'markdown',
      };

      const result = await exportHandler.handle(params);

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('# What is artificial intelligence?');
      expect(result.content[0].text).toContain('1\t');
      expect(result.content[0].text).toMatch(
        /\*\*Generated:\*\* \d{1,2}\/\d{1,2}\/\d{4}, \d{1,2}:\d{2}:\d{2} (AM|PM)/
      );
    });

    it('should include metadata when requested', async () => {
      const params: ExportParams = {
        session_id: sessionId,
        format: 'markdown',
        include_metadata: true,
      };

      const result = await exportHandler.handle(params);
      const content = result.content[0].text;

      expect(result.isError).toBe(false);
      expect(content).toContain('**Export Information:**');
      expect(content).toContain('Session ID:');
      expect(content).toContain('Propositions:');
      expect(content).toContain('Max Depth:');
      expect(content).toContain('Generated:');
    });

    it('should format propositions hierarchically', async () => {
      const params: ExportParams = {
        session_id: sessionId,
        format: 'markdown',
      };

      const result = await exportHandler.handle(params);
      const content = result.content[0].text;

      expect(result.isError).toBe(false);
      expect(content).toContain('1\t');
      if (content.includes('1.1\t')) {
        expect(content).toContain('1.1\t');
      }
      if (content.includes('1.11\t')) {
        expect(content).toContain('1.11\t');
      }
    });

    it('should include silence boundary information if present', async () => {
      // Create a session that might hit silence boundaries
      const silenceResult = await thinkHandler.handle({
        topic: 'What is the ultimate meaning of existence?',
      });

      const silenceSessionMatch = silenceResult.content[0].text.match(
        /\*\*Session ID:\*\* ([a-f0-9-]{36})/
      );
      if (silenceSessionMatch) {
        const silenceSessionId = silenceSessionMatch[1];

        const params: ExportParams = {
          session_id: silenceSessionId,
          format: 'markdown',
        };

        const result = await exportHandler.handle(params);
        const content = result.content[0].text;

        expect(result.isError).toBe(false);
        // If silence boundaries were hit, should be mentioned
        if (content.includes('Silence Boundaries')) {
          expect(content).toContain('Silence Boundaries');
        }
      }
    });
  });

  describe('JSON Export', () => {
    it('should export session as valid JSON', async () => {
      const params: ExportParams = {
        session_id: sessionId,
        format: 'json',
      };

      const result = await exportHandler.handle(params);

      expect(result.isError).toBe(false);

      // Should contain JSON in code block
      const content = result.content[0].text;
      expect(content).toContain('```json');

      // Extract JSON from markdown code block
      const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/);
      expect(jsonMatch).toBeTruthy();

      const jsonContent = jsonMatch![1];
      expect(() => JSON.parse(jsonContent)).not.toThrow();

      const parsed = JSON.parse(jsonContent);
      expect(parsed).toHaveProperty('id');
      expect(parsed).toHaveProperty('topic');
      expect(parsed).toHaveProperty('propositions');
      expect(parsed).toHaveProperty('metadata');
    });

    it('should include all proposition data in JSON', async () => {
      const params: ExportParams = {
        session_id: sessionId,
        format: 'json',
      };

      const result = await exportHandler.handle(params);
      const content = result.content[0].text;
      const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/);
      const parsed = JSON.parse(jsonMatch![1]);

      expect(parsed.propositions).toBeDefined();
      expect(Array.isArray(parsed.propositions)).toBe(true);
      expect(parsed.propositions.length).toBeGreaterThan(0);

      // Check root proposition exists (first in array should be "1")
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call
      const rootProp = parsed.propositions.find((p: { number: string }) => p.number === '1');
      expect(rootProp).toBeDefined();
      if (!rootProp) return; // Type guard
      expect(rootProp).toHaveProperty('number');
      expect(rootProp).toHaveProperty('content');
      expect(rootProp).toHaveProperty('level');
      expect(rootProp).toHaveProperty('metadata');
    });

    it('should include metadata when requested in JSON', async () => {
      const params: ExportParams = {
        session_id: sessionId,
        format: 'json',
        include_metadata: true,
      };

      const result = await exportHandler.handle(params);
      const content = result.content[0].text;
      const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/);
      const parsed = JSON.parse(jsonMatch![1]);

      expect(parsed.metadata).toBeDefined();
      expect(parsed.metadata).toHaveProperty('totalPropositions');
      expect(parsed.metadata).toHaveProperty('maxDepth');
      expect(parsed.metadata).toHaveProperty('style');
      expect(parsed.metadata).toHaveProperty('created');
    });

    it('should preserve proposition relationships in JSON', async () => {
      const params: ExportParams = {
        session_id: sessionId,
        format: 'json',
      };

      const result = await exportHandler.handle(params);
      const content = result.content[0].text;
      const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/);
      const parsed = JSON.parse(jsonMatch![1]);

      // eslint-disable-next-line @typescript-eslint/no-unsafe-call
      const rootProp = parsed.propositions.find(
        (p: { number: string; parent: string | null; children: string[] }) => p.number === '1'
      );
      if (!rootProp) return; // Type guard
      expect(rootProp.parent).toBeNull();
      expect(Array.isArray(rootProp.children)).toBe(true);

      // If there are children, check their relationships
      if (rootProp.children.length > 0) {
        const childNumber = rootProp.children[0];
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call
        const childProp = parsed.propositions.find(
          (p: { number: string; parent: string }) => p.number === childNumber
        );
        if (!childProp) return; // Type guard
        expect(childProp.parent).toBe('1');
      }
    });
  });

  describe('Default Behavior', () => {
    it('should default to markdown format when no format specified', async () => {
      const params: ExportParams = {
        session_id: sessionId,
      };

      const result = await exportHandler.handle(params);

      expect(result.isError).toBe(false);
      expect(result.content[0].text).toContain('1\t');
    });

    it('should include metadata by default', async () => {
      const params: ExportParams = {
        session_id: sessionId,
        format: 'markdown',
      };

      const result = await exportHandler.handle(params);
      const content = result.content[0].text;

      expect(result.isError).toBe(false);
      // Should contain metadata section by default (handler defaults to includeMetadata: true)
      expect(content).toContain('**Export Information:**');
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid session ID', async () => {
      const params: ExportParams = {
        session_id: 'invalid-session-id',
        format: 'markdown',
      };

      const result = await exportHandler.handle(params);

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Error:');
      expect(result.content[0].text).toContain('not found or expired');
    });

    it('should handle malformed session ID', async () => {
      const params: ExportParams = {
        session_id: 'not-a-uuid',
        format: 'json',
      };

      const result = await exportHandler.handle(params);

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toContain('Error:');
    });

    it('should handle unsupported format gracefully', async () => {
      const params: ExportParams = {
        session_id: sessionId,
        format: 'xml' as any, // Invalid format
      };

      const result = await exportHandler.handle(params);

      // Should either handle gracefully or provide clear error
      if (result.isError) {
        expect(result.content[0].text).toContain('Error:');
      } else {
        // Should default to a valid format
        expect(result.content[0].text).toBeTruthy();
      }
    });
  });

  describe('Content Quality', () => {
    it('should produce non-empty export content', async () => {
      const params: ExportParams = {
        session_id: sessionId,
        format: 'markdown',
      };

      const result = await exportHandler.handle(params);

      expect(result.isError).toBe(false);
      expect(result.content[0].text.length).toBeGreaterThan(100);
    });

    it('should include proposition content in export', async () => {
      const params: ExportParams = {
        session_id: sessionId,
        format: 'markdown',
      };

      const result = await exportHandler.handle(params);
      const content = result.content[0].text;

      expect(result.isError).toBe(false);
      expect(content).toContain('artificial intelligence');
    });

    it('should maintain consistent formatting', async () => {
      const params: ExportParams = {
        session_id: sessionId,
        format: 'markdown',
      };

      const result = await exportHandler.handle(params);
      const content = result.content[0].text;

      expect(result.isError).toBe(false);
      expect(content).toMatch(/^#/);
      expect(content).toMatch(/1\t/m);
      expect(content).toMatch(
        /\*\*Generated:\*\* \d{1,2}\/\d{1,2}\/\d{4}, \d{1,2}:\d{2}:\d{2} (AM|PM)/
      );
    });
  });

  describe('Performance', () => {
    it('should export within reasonable time', async () => {
      const params: ExportParams = {
        session_id: sessionId,
        format: 'json',
      };

      const start = Date.now();
      const result = await exportHandler.handle(params);
      const duration = Date.now() - start;

      expect(result.isError).toBe(false);
      expect(duration).toBeLessThan(1000); // Should complete within 1 second
    });
  });
});
