/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { describe, it, expect } from 'vitest';
import { visualizeTree, visualizeTreeSummary, visualizeNavigation } from '../../../src/utils/structure-visualizer.js';
import type { TractusTree, Proposition } from '../../../src/types/index.js';

describe('StructureVisualizer', () => {
  const createMockTree = (): TractusTree => {
    const props = new Map<string, Proposition>();
    
    props.set('1', {
      number: '1',
      content: 'Machine learning creates predictive models',
      parent: null,
      children: ['1.1', '1.2'],
      level: 1,
      metadata: {
        decompositionType: 'logical',
        confidence: 0.9,
        isAtomic: false,
        approachesSilence: false,
        createdAt: new Date(),
        lastModified: new Date()
      }
    });
    
    props.set('1.1', {
      number: '1.1',
      content: 'Models are mathematical functions',
      parent: '1',
      children: ['1.11'],
      level: 2,
      metadata: {
        decompositionType: 'logical',
        confidence: 0.8,
        isAtomic: false,
        approachesSilence: false,
        createdAt: new Date(),
        lastModified: new Date()
      }
    });
    
    props.set('1.11', {
      number: '1.11',
      content: 'Functions map inputs to outputs',
      parent: '1.1',
      children: [],
      level: 3,
      metadata: {
        decompositionType: 'logical',
        confidence: 0.85,
        isAtomic: true,
        approachesSilence: false,
        createdAt: new Date(),
        lastModified: new Date()
      }
    });
    
    props.set('1.2', {
      number: '1.2',
      content: 'Creation requires training process',
      parent: '1',
      children: [],
      level: 2,
      metadata: {
        decompositionType: 'functional',
        confidence: 0.75,
        isAtomic: false,
        approachesSilence: false,
        createdAt: new Date(),
        lastModified: new Date()
      }
    });

    return {
      topic: 'Machine Learning Analysis',
      propositions: props,
      metadata: {
        totalPropositions: 4,
        maxDepth: 3,
        contradictionsFound: [],
        silenceBoundariesHit: [],
        createdAt: new Date(),
        lastModified: new Date()
      },
      options: {
        maxDepth: 5,
        confidenceThreshold: 0.7,
        style: 'exhaustive'
      }
    };
  };

  describe('visualizeTree', () => {
    it('should create ASCII tree representation', () => {
      const tree = createMockTree();
      const result = visualizeTree(tree);
      
      expect(result).toContain('📊 Logical Structure Analysis');
      expect(result).toContain('Machine Learning Analysis');
      expect(result).toContain('1 ─ Machine learning creates predictive models');
      expect(result).toContain('├─ 1.1 ─ Models are mathematical functions');
      expect(result).toContain('└─ 1.2 ─ Creation requires training process');
    });

    it('should include content in visualization by default', () => {
      const tree = createMockTree();
      const result = visualizeTree(tree, { showContent: true });
      
      expect(result).toContain('Machine learning creates predictive models');
      expect(result).toContain('Models are mathematical functions');
    });

    it('should support hiding content', () => {
      const tree = createMockTree();
      const result = visualizeTree(tree, { showContent: false });
      
      expect(result).toContain('1');
      expect(result).toContain('1.1');
      expect(result).not.toContain('Machine learning creates predictive models');
    });

    it('should show confidence when requested', () => {
      const tree = createMockTree();
      const result = visualizeTree(tree, { showConfidence: true });
      
      expect(result).toContain('conf:');
    });

    it('should show types when requested', () => {
      const tree = createMockTree();
      const result = visualizeTree(tree, { showTypes: true });
      
      expect(result).toContain('type: logical');
      expect(result).toContain('type: functional');
    });

    it('should highlight specified propositions', () => {
      const tree = createMockTree();
      const result = visualizeTree(tree, { highlightNumbers: ['1.1'] });
      
      expect(result).toContain('*1.1*');
    });

    it('should respect depth limits', () => {
      const tree = createMockTree();
      const result = visualizeTree(tree, { maxDepth: 2 });
      
      expect(result).toContain('1.1');
      expect(result).toContain('[depth limit reached]');
    });

    it('should truncate long content', () => {
      const tree = createMockTree();
      const result = visualizeTree(tree, { maxContentLength: 10 });
      
      expect(result).toContain('...');
    });

    it('should show atomic propositions', () => {
      const tree = createMockTree();
      const result = visualizeTree(tree, { showTypes: true });
      
      expect(result).toContain('atomic');
    });

    it('should handle empty trees', () => {
      const emptyTree: TractusTree = {
        topic: 'Empty',
        propositions: new Map(),
        metadata: {
          totalPropositions: 0,
          maxDepth: 0,
          contradictionsFound: [],
          silenceBoundariesHit: [],
          createdAt: new Date(),
          lastModified: new Date()
        },
        options: {
          maxDepth: 5,
          confidenceThreshold: 0.7,
          style: 'exhaustive'
        }
      };
      
      const result = visualizeTree(emptyTree);
      expect(result).toContain('Empty tree - no propositions yet');
    });
  });

  describe('visualizeTreeSummary', () => {
    it('should create compact summary', () => {
      const tree = createMockTree();
      const result = visualizeTreeSummary(tree);
      
      expect(result).toContain('📋 Structure Summary');
      expect(result).toContain('Machine Learning Analysis');
      expect(result).toContain('Total Propositions: 4');
      expect(result).toContain('Maximum Depth: 3');
      expect(result).toContain('Root Propositions: 1');
    });

    it('should show branching factor', () => {
      const tree = createMockTree();
      const result = visualizeTreeSummary(tree);
      
      expect(result).toContain('Average Branching:');
    });

    it('should show atomic proposition percentage', () => {
      const tree = createMockTree();
      const result = visualizeTreeSummary(tree);
      
      expect(result).toContain('Atomic Propositions:');
      expect(result).toContain('%');
    });

    it('should show propositions by level', () => {
      const tree = createMockTree();
      const result = visualizeTreeSummary(tree);
      
      expect(result).toContain('📋 By Level:');
      expect(result).toContain('Level 1:');
      expect(result).toContain('Level 2:');
      expect(result).toContain('Level 3:');
    });

    it('should handle silence boundaries', () => {
      const tree = createMockTree();
      tree.metadata.silenceBoundariesHit = ['ethics', 'metaphysics'];
      
      const result = visualizeTreeSummary(tree);
      expect(result).toContain('Silence Boundaries: 2');
    });
  });

  describe('visualizeNavigation', () => {
    it('should show current position and navigation options', () => {
      const tree = createMockTree();
      const result = visualizeNavigation(tree, '1.1');
      
      expect(result).toContain('📍 Current Position: 1.1');
      expect(result).toContain('Models are mathematical functions');
      expect(result).toContain('⬆️  Parent: 1');
      expect(result).toContain('↔️  Siblings:');
      expect(result).toContain('⬇️  Children:');
    });

    it('should handle root propositions', () => {
      const tree = createMockTree();
      const result = visualizeNavigation(tree, '1');
      
      expect(result).toContain('⬆️  Parent: [Root level]');
      expect(result).toContain('↔️  Siblings: None');
    });

    it('should handle leaf propositions', () => {
      const tree = createMockTree();
      const result = visualizeNavigation(tree, '1.11');
      
      expect(result).toContain('⬇️  Children: None');
    });

    it('should handle invalid positions', () => {
      const tree = createMockTree();
      const result = visualizeNavigation(tree, '999');
      
      expect(result).toBe('Invalid position');
    });

    it('should show siblings when they exist', () => {
      const tree = createMockTree();
      const result = visualizeNavigation(tree, '1.1');
      
      expect(result).toContain('1.2 -');
    });
  });
});