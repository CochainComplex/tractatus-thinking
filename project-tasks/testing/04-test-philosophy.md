# Task 04: Add Philosophy-Specific Tests ❌

**Status:** Not Started  
**Dependencies:** `03-convert-tests.md` completed  
**Estimated Time:** 30 minutes  
**Priority:** High

## Prerequisites Check
- [ ] Task 03 completed (✅ in `testing/03-convert-tests.md`)
- [ ] All .todo() tests converted to real tests
- [ ] Tests passing (`npm test`)

## Objective
Add comprehensive philosophy-specific tests that validate the deep Wittgensteinian principles. These tests ensure the implementation truly follows Tractatus methodology, not just superficial proposition numbering.

## Implementation Steps

### 1. Advanced Logical Structure Tests
Add to `tests/philosophy/wittgenstein-principles.test.ts`:

```typescript
describe('Advanced Tractatus Principles', () => {
  test('picture theory: propositions as logical pictures', () => {
    const engine = new TractusEngine();
    const result = engine.think('states of affairs');
    
    // Every proposition should represent a possible state of affairs
    const props = Array.from(result.propositions.values());
    props.forEach(prop => {
      expect(prop.metadata.showsNotSays).toBeDefined();
      
      // Atomic propositions should have truth values
      if (prop.metadata.isAtomic) {
        expect(prop.metadata.truthValue).toBeDefined();
      }
    });
  });

  test('logical space coverage without gaps', () => {
    const engine = new TractusEngine();
    const result = engine.think('possibilities');
    
    // Check that sibling propositions cover logical space without overlap
    const rootProps = result.rootNumbers.map(n => result.propositions.get(n)!);
    
    // No logical gaps (all relevant cases covered)
    expect(rootProps.length).toBeGreaterThan(1);
    
    // No logical overlap (propositions should be mutually exclusive where appropriate)
    rootProps.forEach((prop, i) => {
      rootProps.slice(i + 1).forEach(otherProp => {
        expect(prop.content).not.toBe(otherProp.content);
      });
    });
  });

  test('tautologies and contradictions detection', () => {
    const engine = new TractusEngine();
    const result = engine.think('logical relationships');
    
    const props = Array.from(result.propositions.values());
    
    // Should detect any tautologies
    const tautologies = props.filter(p => p.metadata.isTautology);
    
    // Should detect any contradictions
    const contradictions = props.filter(p => p.metadata.isContradiction);
    
    // Tautologies should be marked appropriately
    tautologies.forEach(taut => {
      expect(taut.metadata.truthValue).toBe(true);
      expect(taut.metadata.confidence).toBe(1.0);
    });
    
    // Contradictions should be marked appropriately
    contradictions.forEach(contra => {
      expect(contra.metadata.truthValue).toBe(false);
      expect(contra.metadata.confidence).toBe(0.0);
    });
  });
});
```

### 2. Silence Boundary Detection Tests
Create comprehensive silence tests:

```typescript
describe('Silence Boundary Detection', () => {
  test('ethical propositions trigger silence', () => {
    const ethicalConcepts = [
      'moral goodness',
      'what one ought to do',
      'the meaning of life',
      'absolute value',
      'ethical imperative'
    ];
    
    ethicalConcepts.forEach(concept => {
      const engine = new TractusEngine();
      const result = engine.think(concept);
      
      expect(result.metadata.silenceBoundariesHit).toContain('ethical');
      
      // Should have Tractatus reference
      const boundary = result.metadata.silenceBoundariesHit.find(b => b.includes('ethical'));
      expect(boundary).toMatch(/6\.4|6\.41|6\.42/); // Tractatus sections on ethics
    });
  });

  test('metaphysical propositions trigger silence', () => {
    const metaphysicalConcepts = [
      'the world as a whole',
      'God',
      'absolute reality',
      'essence of existence',
      'why there is something rather than nothing'
    ];
    
    metaphysicalConcepts.forEach(concept => {
      const engine = new TractusEngine();
      const result = engine.think(concept);
      
      expect(result.metadata.silenceBoundariesHit).toContain('metaphysical');
      
      // Should suggest silence
      const lastProp = Array.from(result.propositions.values()).pop();
      expect(lastProp?.metadata.approachesSilence).toBe(true);
    });
  });

  test('aesthetic judgments trigger silence', () => {
    const aestheticConcepts = [
      'absolute beauty',
      'what makes art good',
      'pure aesthetic value',
      'the sublime'
    ];
    
    aestheticConcepts.forEach(concept => {
      const engine = new TractusEngine();
      const result = engine.think(concept);
      
      expect(result.metadata.silenceBoundariesHit).toContain('aesthetic');
    });
  });

  test('proper silence with Tractatus quotation', () => {
    const engine = new TractusEngine();
    const result = engine.think('ultimate reality');
    
    // Should end with silence reference
    const output = new Formatter().format(result);
    expect(output).toMatch(/whereof one cannot speak|7\s+Whereof/i);
  });
});
```

### 3. Truth Function and Logical Operations Tests
Add tests for logical relationships:

```typescript
describe('Truth Functions and Logic', () => {
  test('complex propositions as truth functions of elementary ones', () => {
    const engine = new TractusEngine();
    const result = engine.think('logical combinations');
    
    // Find complex (non-atomic) propositions
    const complexProps = Array.from(result.propositions.values())
      .filter(p => !p.metadata.isAtomic && p.children.length > 0);
    
    complexProps.forEach(prop => {
      expect(prop.metadata.decompositionType).toBeOneOf([
        'clarification', 'analysis', 'cases', 'implication', 'negation'
      ]);
    });
  });

  test('logical independence validation', () => {
    const engine = new TractusEngine();
    const result = engine.think('independent facts');
    
    // Test that sibling propositions are logically independent
    const testIndependence = (parentNum: string) => {
      const parent = result.propositions.get(parentNum);
      if (parent && parent.children.length > 1) {
        const childProps = parent.children.map(childNum => 
          result.propositions.get(childNum)!
        );
        
        // Check logical independence (no child implies another)
        childProps.forEach((child1, i) => {
          childProps.slice(i + 1).forEach(child2 => {
            expect(child1.metadata.isContradiction).toBe(false);
            expect(child2.metadata.isContradiction).toBe(false);
            // Children should not logically entail each other
            expect(child1.content).not.toContain(child2.content);
          });
        });
      }
    };
    
    // Test independence at different levels
    ['1', '1.1', '1.2', '2'].forEach(testIndependence);
  });

  test('negation handling', () => {
    const engine = new TractusEngine();
    const result = engine.think('existence and non-existence');
    
    // Should handle negations properly
    const negations = Array.from(result.propositions.values())
      .filter(p => p.metadata.decompositionType === 'negation');
    
    if (negations.length > 0) {
      negations.forEach(neg => {
        expect(neg.content).toMatch(/not|cannot|isn't|aren't|doesn't/i);
        expect(neg.metadata.truthValue).toBeDefined();
      });
    }
  });
});
```

### 4. Depth and Complexity Management Tests
Add tests for system limits:

```typescript
describe('System Limits and Management', () => {
  test('depth limit enforcement', () => {
    const engine = new TractusEngine();
    const result = engine.think('recursive concept', { depth_limit: 3 });
    
    // No proposition should exceed depth limit
    const maxDepth = Math.max(
      ...Array.from(result.propositions.values()).map(p => p.level)
    );
    
    expect(maxDepth).toBeLessThanOrEqual(3);
    expect(result.metadata.maxDepth).toBeLessThanOrEqual(3);
  });

  test('confidence threshold filtering', () => {
    const engine = new TractusEngine();
    const result = engine.think('uncertain territory', { 
      confidence_threshold: 0.7 
    });
    
    // All propositions should meet confidence threshold
    const props = Array.from(result.propositions.values());
    props.forEach(prop => {
      expect(prop.metadata.confidence).toBeGreaterThanOrEqual(0.7);
    });
  });

  test('circular reference detection', () => {
    const engine = new TractusEngine();
    
    // This should not hang or create infinite recursion
    const result = engine.think('self-reference and paradoxes');
    
    // Should complete within reasonable bounds
    expect(result.propositions.size).toBeLessThan(100);
    expect(result.metadata.totalPropositions).toBeLessThan(100);
    
    // Should detect any circular references
    const hasCircular = Array.from(result.propositions.values())
      .some(p => p.content.toLowerCase().includes('self') || 
                 p.content.toLowerCase().includes('recursive'));
    
    if (hasCircular) {
      expect(result.metadata.silenceBoundariesHit).toContain('circular');
    }
  });

  test('style variations produce different structures', () => {
    const concept = 'knowledge acquisition';
    
    const analytical = new TractusEngine().think(concept, { style: 'analytical' });
    const exhaustive = new TractusEngine().think(concept, { style: 'exhaustive' });
    const creative = new TractusEngine().think(concept, { style: 'creative' });
    
    // Different styles should produce different proposition counts
    expect(analytical.propositions.size).not.toBe(exhaustive.propositions.size);
    expect(analytical.metadata.style).toBe('analytical');
    expect(exhaustive.metadata.style).toBe('exhaustive');
    expect(creative.metadata.style).toBe('creative');
  });
});
```

## Validation Commands
```bash
# Run philosophy-specific tests
npm run test:philosophy

# Check test coverage for philosophy
npm run test:coverage -- tests/philosophy

# Run all tests with verbose output
npm test -- --reporter=verbose

# Test specific philosophical principles
npm test -- --grep="silence"
npm test -- --grep="logical independence"
npm test -- --grep="truth function"
```

## Success Criteria
- [ ] All philosophy tests pass (`npm run test:philosophy`)
- [ ] Silence boundary detection working for ethics, metaphysics, aesthetics
- [ ] Logical independence validated between sibling propositions
- [ ] Truth function relationships properly tested
- [ ] Depth and confidence limits enforced
- [ ] Style variations produce measurably different outputs
- [ ] Circular reference detection working
- [ ] Test coverage for philosophy module above 85%

## Next Task
Once complete, proceed to `implementation/05-core-engine.md`

## References
- `.claude/wittgenstein-philosophy.md` (Core philosophical principles)
- `.claude/algorithmic-specification.md` (Silence detection algorithms)
- Tractatus Logico-Philosophicus sections 6.4+ (Ethics and silence)

---
**Auto-Status Update:** This task is ❌ Not Started. Mark as ✅ Complete when all success criteria met.