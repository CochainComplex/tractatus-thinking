# Development Guide

Welcome to the Wittgenstein Thinking MCP Server development guide! This document provides everything you need to know to contribute to this philosophical reasoning tool.

## Table of Contents

- [Getting Started](#getting-started)
- [Development Philosophy](#development-philosophy)
- [Code Style and Standards](#code-style-and-standards)
- [Testing Philosophy](#testing-philosophy)
- [Contribution Workflow](#contribution-workflow)
- [Architecture Principles](#architecture-principles)
- [Debugging and Troubleshooting](#debugging-and-troubleshooting)
- [Release Process](#release-process)

## Getting Started

### Prerequisites

- **Node.js 18+** with npm 9+
- **TypeScript 5.x** knowledge
- **Basic understanding** of Wittgenstein's Tractatus (see [PHILOSOPHY.md](./PHILOSOPHY.md))
- **MCP familiarity** helpful but not required

### Development Setup

1. **Clone and Setup**
   ```bash
   git clone <repository-url>
   cd wittgenstein-thinking
   npm install
   ```

2. **Verify Installation**
   ```bash
   npm run typecheck    # Should pass without errors
   npm test            # Should run 130 tests with 70%+ coverage
   npm run build       # Should create dist/ directory
   ```

3. **Development Commands**
   ```bash
   npm run dev         # Start development server with hot reload
   npm run test:watch  # Run tests in watch mode
   npm run lint        # Check code style
   npm run lint:fix    # Auto-fix linting issues
   ```

### Project Structure

```
src/
├── types/              # TypeScript type definitions
├── tractatus/          # Core philosophical engine
├── handlers/           # MCP tool handlers
├── utils/              # Utility functions
├── schemas/            # Zod validation schemas
└── index.ts           # MCP server entry point

tests/
├── unit/              # Unit tests for components
├── integration/       # End-to-end workflow tests
├── philosophy/        # Wittgenstein principle tests
└── fixtures/          # Test data and utilities

docs/                  # Documentation
examples/              # Usage examples
project-tasks/         # Development task system
```

## Development Philosophy

### Core Principles

1. **Philosophical Accuracy Over Convenience**
   - Faithful implementation of Wittgenstein's method
   - Authentic Tractatus numbering system (1.11, not 1.1.1)
   - Respect for silence boundaries
   - Logical independence of sibling propositions

2. **Test-Driven Development**
   - Write tests before implementation
   - Maintain high test coverage (70%+)
   - Test philosophical accuracy, not just functionality
   - Include edge cases and boundary conditions

3. **Type Safety**
   - Strict TypeScript configuration
   - Comprehensive type definitions
   - Runtime validation with Zod schemas
   - No `any` types in production code

4. **Clear Code Structure**
   - Single responsibility principle
   - Pure functions where possible
   - Immutable data structures
   - Explicit error handling

### Philosophical Constraints

When implementing features, always consider:

- **Does this respect Wittgenstein's method?**
- **Are silence boundaries properly detected?**
- **Is the numbering system authentic?**
- **Do siblings remain logically independent?**
- **Does the structure "show" what cannot be "said"?**

## Code Style and Standards

### TypeScript Guidelines

```typescript
// ✅ Good: Explicit types, immutable data, pure functions
interface Proposition {
  readonly number: string;
  readonly content: string;
  readonly level: number;
  readonly parent: string | null;
  readonly children: readonly string[];
}

function generateProposition(
  content: string, 
  parent: Proposition | null
): Proposition {
  return {
    number: generateNumber(parent),
    content,
    level: parent ? parent.level + 1 : 0,
    parent: parent?.number ?? null,
    children: []
  };
}

// ❌ Bad: Mutable data, unclear types
let prop: any = {
  num: "1",
  text: content,
  kids: []
};
prop.kids.push("1.1");
```

### Naming Conventions

- **Classes**: PascalCase (`TractusEngine`, `SessionManager`)
- **Functions**: camelCase (`analyzeProposition`, `detectSilenceBoundary`)
- **Constants**: SCREAMING_SNAKE_CASE (`MAX_DEPTH`, `SILENCE_KEYWORDS`)
- **Types/Interfaces**: PascalCase (`ThinkingStyle`, `PropositionMetadata`)
- **Files**: kebab-case (`tractatus-engine.ts`, `silence-detector.ts`)

### Error Handling

```typescript
// ✅ Good: Explicit error types and handling
class SilenceBoundaryError extends Error {
  constructor(
    public readonly propositionNumber: string,
    public readonly boundaryType: SilenceBoundaryType
  ) {
    super(`Silence boundary reached at ${propositionNumber}: ${boundaryType}`);
  }
}

function analyzeProposition(content: string): Result<Proposition, AnalysisError> {
  try {
    if (detectSilenceBoundary(content)) {
      return Err(new SilenceBoundaryError("1.11", "metaphysical"));
    }
    return Ok(createProposition(content));
  } catch (error) {
    return Err(new AnalysisError("Unexpected error during analysis", error));
  }
}

// ❌ Bad: Generic errors, no context
function analyze(text: string): any {
  if (checkBad(text)) throw new Error("Bad");
  return makeStuff(text);
}
```

### Documentation Requirements

All public functions must have JSDoc comments:

```typescript
/**
 * Analyzes a concept using Wittgenstein's Tractatus method.
 * 
 * @param concept - The philosophical concept to analyze
 * @param style - Analysis style affecting depth and approach
 * @param depthLimit - Maximum levels of proposition nesting
 * @returns Promise resolving to a structured proposition tree
 * 
 * @throws {SilenceBoundaryError} When analysis reaches metaphysical limits
 * @throws {ValidationError} When concept cannot be parsed
 * 
 * @example
 * ```typescript
 * const tree = await engine.analyzeProposition(
 *   "What is consciousness?", 
 *   "analytical", 
 *   5
 * );
 * console.log(tree.propositions.size); // Number of generated propositions
 * ```
 */
async function analyzeProposition(
  concept: string,
  style: ThinkingStyle,
  depthLimit: number
): Promise<TractusTree> {
  // Implementation
}
```

## Testing Philosophy

### Test Categories

1. **Unit Tests** (`tests/unit/`)
   - Test individual functions and classes
   - Mock external dependencies
   - Fast execution (< 100ms each)
   - High code coverage

2. **Integration Tests** (`tests/integration/`)
   - Test complete workflows
   - Real MCP tool interactions
   - End-to-end scenarios
   - Performance validation

3. **Philosophy Tests** (`tests/philosophy/`)
   - Verify Wittgenstein principles
   - Test philosophical accuracy
   - Validate Tractatus constraints
   - Silence boundary detection

### Writing Good Tests

```typescript
// ✅ Good: Descriptive, focused, philosophical accuracy
describe('TractusEngine', () => {
  describe('proposition numbering', () => {
    it('should use authentic Tractatus numbering (1.11, not 1.1.1)', async () => {
      const engine = new TractusEngine();
      const tree = await engine.analyzeProposition("What is truth?", "analytical", 3);
      
      const propositions = Array.from(tree.propositions.keys());
      
      // Verify authentic numbering pattern
      expect(propositions).toContain("1");
      expect(propositions).toContain("1.1");
      expect(propositions).toContain("1.11");
      
      // Ensure no software-style versioning
      expect(propositions).not.toContain("1.1.1");
      expect(propositions).not.toContain("1.2.1");
    });

    it('should maintain logical independence between siblings', async () => {
      const tree = await analyzeProposition("What is knowledge?", "analytical", 2);
      
      const siblings = findSiblings(tree, "1.1");
      for (const sibling of siblings) {
        const proposition = tree.propositions.get(sibling);
        // Siblings should not reference each other
        expect(proposition?.content).not.toContain(
          getSiblingContent(tree, sibling)
        );
      }
    });
  });

  describe('silence boundaries', () => {
    it('should detect metaphysical silence boundaries', async () => {
      const result = await engine.analyzeProposition(
        "What is the ultimate nature of being?",
        "exhaustive",
        6
      );
      
      expect(result.metadata.silenceBoundariesHit).toBeGreaterThan(0);
      expect(result.toString()).toContain("Whereof one cannot speak");
    });
  });
});

// ❌ Bad: Unclear, testing implementation details
describe('Engine', () => {
  it('should work', async () => {
    const e = new TractusEngine();
    const r = await e.analyze("stuff", "style", 1);
    expect(r).toBeTruthy();
  });
});
```

### Test Coverage Requirements

- **Overall**: 70%+ line coverage
- **Core engine**: 85%+ coverage
- **Handlers**: 80%+ coverage
- **Utilities**: 75%+ coverage
- **Philosophy adherence**: 100% of principles tested

### Running Tests

```bash
# All tests
npm test

# Specific suites
npm run test:unit
npm run test:integration  
npm run test:philosophy

# Coverage reporting
npm run test:coverage

# Watch mode for development
npm run test:watch

# Debug specific test
npm test -- --grep "silence boundaries"
```

## Contribution Workflow

### 1. Issue Creation

Before starting work:
- Check existing issues and discussions
- Create detailed issue with philosophical context
- Discuss approach with maintainers
- Get approval for major changes

### 2. Branch Strategy

```bash
# Feature development
git checkout -b feature/enhance-silence-detection

# Bug fixes  
git checkout -b fix/navigation-error-handling

# Documentation
git checkout -b docs/update-api-reference
```

### 3. Development Process

1. **Write Tests First**
   ```bash
   # Create failing test
   npm run test:watch
   # Implement feature
   # Ensure tests pass
   ```

2. **Maintain Code Quality**
   ```bash
   npm run lint        # Check style
   npm run typecheck   # Verify types
   npm test           # Run full suite
   ```

3. **Document Changes**
   - Update relevant documentation
   - Add JSDoc comments
   - Update examples if needed

### 4. Pull Request Process

1. **Before Submitting**
   ```bash
   npm run lint:fix     # Fix style issues
   npm run test:coverage # Ensure coverage maintained
   npm run build        # Verify build works
   ```

2. **PR Description Template**
   ```markdown
   ## Summary
   Brief description of changes

   ## Philosophical Rationale  
   How this aligns with Wittgenstein's method

   ## Testing
   - [ ] Unit tests added/updated
   - [ ] Integration tests pass
   - [ ] Philosophy tests validate accuracy
   - [ ] Coverage maintained

   ## Documentation
   - [ ] JSDoc comments added
   - [ ] API docs updated if needed
   - [ ] Examples updated if needed

   ## Breaking Changes
   List any breaking changes and migration path
   ```

3. **Review Process**
   - Code review by maintainers
   - Philosophy review for accuracy
   - CI/CD validation
   - Manual testing if needed

### 5. Merge Requirements

- ✅ All tests passing
- ✅ Code coverage maintained
- ✅ No TypeScript errors
- ✅ Philosophical accuracy verified
- ✅ Documentation updated
- ✅ Two approving reviews

## Architecture Principles

### 1. Separation of Concerns

```typescript
// ✅ Good: Clear separation
class TractusEngine {
  // Only philosophical reasoning
  async analyzeProposition(concept: string): Promise<TractusTree> {}
}

class SessionManager {
  // Only session lifecycle
  createSession(tree: TractusTree): string {}
}

class ExportHandler {
  // Only formatting and export
  async handle(params: ExportParams): Promise<MCPToolResponse> {}
}

// ❌ Bad: Mixed responsibilities
class PhilosophyManager {
  analyzeProposition() {}
  manageSession() {}
  formatOutput() {}
  validateInput() {}
}
```

### 2. Immutability

```typescript
// ✅ Good: Immutable structures
interface Proposition {
  readonly number: string;
  readonly content: string;
  readonly children: readonly string[];
}

function addChild(proposition: Proposition, child: string): Proposition {
  return {
    ...proposition,
    children: [...proposition.children, child]
  };
}

// ❌ Bad: Mutable state
function addChild(proposition: Proposition, child: string): void {
  proposition.children.push(child); // Mutates original
}
```

### 3. Dependency Injection

```typescript
// ✅ Good: Testable dependencies
class TractusThinkHandler {
  constructor(
    private sessionManager: SessionManager,
    private engine: TractusEngine
  ) {}
}

// In tests
const mockSessionManager = new MockSessionManager();
const handler = new TractusThinkHandler(mockSessionManager, engine);

// ❌ Bad: Hard dependencies
class TractusThinkHandler {
  private sessionManager = new SessionManager(); // Hard to test
}
```

## Debugging and Troubleshooting

### Common Issues

1. **TypeScript Errors**
   ```bash
   # Check specific file
   npx tsc --noEmit src/tractatus/engine.ts
   
   # Verbose output
   npx tsc --noEmit --listFiles
   ```

2. **Test Failures**
   ```bash
   # Run specific test
   npm test -- --grep "silence boundary"
   
   # Debug mode
   npm test -- --inspect-brk
   ```

3. **MCP Integration Issues**
   ```bash
   # Test MCP server directly
   node dist/index.js
   
   # Validate tool registration
   npm run validate-mcp
   ```

### Debug Configuration

```typescript
// Enable debug logging
const DEBUG = process.env.DEBUG === 'true';

function debugLog(message: string, data?: any): void {
  if (DEBUG) {
    console.log(`[DEBUG] ${message}`, data);
  }
}

// Use in code
debugLog('Analyzing proposition', { concept, style, depth });
```

### Performance Profiling

```bash
# Profile memory usage
node --inspect dist/index.js

# CPU profiling  
node --prof dist/index.js

# Analyze profiles
node --prof-process isolate-*.log
```

## Release Process

### Version Strategy

- **Major** (1.0.0): Breaking changes or major philosophical updates
- **Minor** (0.1.0): New features, additional analysis styles
- **Patch** (0.0.1): Bug fixes, documentation updates

### Release Checklist

1. **Pre-Release**
   ```bash
   npm run test:coverage  # Ensure 70%+ coverage
   npm run lint          # No style issues
   npm run typecheck     # No type errors
   npm run build         # Successful build
   ```

2. **Version Update**
   ```bash
   npm version patch     # or minor/major
   git push origin main --tags
   ```

3. **Release Notes**
   - Philosophical improvements
   - New features
   - Bug fixes
   - Breaking changes
   - Migration guide

4. **Documentation**
   - Update API docs
   - Refresh examples
   - Verify links
   - Update philosophy guide if needed

### Deployment

```bash
# Build for production
npm run build

# Test production build
node dist/index.js --help

# Package for distribution
npm pack
```

## Getting Help

### Resources

- **Philosophy Questions**: See [PHILOSOPHY.md](./PHILOSOPHY.md)
- **API Usage**: See [API.md](./API.md)
- **Examples**: See [EXAMPLES.md](./EXAMPLES.md)
- **Architecture**: See [ARCHITECTURE.md](./ARCHITECTURE.md)

### Community

- **Issues**: GitHub Issues for bugs and features
- **Discussions**: GitHub Discussions for questions
- **Philosophy**: Discuss Wittgenstein interpretations
- **Code Review**: Help review other contributions

### Maintainer Contact

When reaching out:
- Provide clear reproduction steps
- Include philosophical context for changes
- Reference specific Tractatus propositions when relevant
- Be patient - philosophical accuracy takes time

---

**Remember**: This project implements a philosophical method, not just software. Every contribution should advance both the technical and philosophical goals of faithful Tractatus implementation.