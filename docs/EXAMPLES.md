# Usage Examples

This document provides practical examples of using the Wittgenstein Thinking MCP Server for various philosophical and analytical tasks.

## Table of Contents

- [Basic Usage](#basic-usage)
- [Analysis Styles](#analysis-styles)
- [Navigation Patterns](#navigation-patterns)
- [Export Workflows](#export-workflows)
- [Complex Multi-Session Analysis](#complex-multi-session-analysis)
- [Philosophical Concepts](#philosophical-concepts)
- [Integration Patterns](#integration-patterns)
- [Troubleshooting Examples](#troubleshooting-examples)

## Basic Usage

### Simple Concept Analysis

**Scenario**: Analyze a basic philosophical concept

```json
{
  "tool": "tractatus_think",
  "arguments": {
    "initial_proposition": "What is knowledge?",
    "style": "analytical"
  }
}
```

**Expected Output**:
```
## Tractatus Analysis: What is knowledge?

1    Knowledge involves justified true belief
1.1  Justification provides warrant for belief  
1.11 Warrant must be based on evidence or reasoning
1.12 Evidence connects belief to external reality
1.2  Truth requires correspondence with facts
1.21 Facts are objective states of affairs
1.22 Correspondence can be verified or falsified

**Session ID**: 550e8400-e29b-41d4-a716-446655440000
**Style**: analytical
**Propositions**: 7
**Max Depth**: 2
```

### Navigate to Explore Details

```json
{
  "tool": "navigate_proposition", 
  "arguments": {
    "session_id": "550e8400-e29b-41d4-a716-446655440000",
    "target": "1.1"
  }
}
```

### Export Analysis

```json
{
  "tool": "export_tractatus",
  "arguments": {
    "session_id": "550e8400-e29b-41d4-a716-446655440000", 
    "format": "markdown",
    "include_metadata": true
  }
}
```

## Analysis Styles

### Analytical Style (Default)

**Use case**: Focused, logical decomposition

```json
{
  "tool": "tractatus_think",
  "arguments": {
    "initial_proposition": "What is artificial intelligence?",
    "style": "analytical",
    "depth_limit": 4
  }
}
```

**Characteristics**:
- Systematic logical breakdown
- Clear hierarchical structure  
- Focus on essential relationships
- Terminates at natural boundaries

### Exhaustive Style

**Use case**: Complete exploration of all aspects

```json
{
  "tool": "tractatus_think", 
  "arguments": {
    "initial_proposition": "What is consciousness?",
    "style": "exhaustive",
    "depth_limit": 6
  }
}
```

**Characteristics**:
- Explores multiple dimensions
- Higher proposition count
- More comprehensive coverage
- May hit silence boundaries

### Creative Style

**Use case**: Exploratory analysis with novel connections

```json
{
  "tool": "tractatus_think",
  "arguments": {
    "initial_proposition": "What is beauty?", 
    "style": "creative",
    "depth_limit": 5
  }
}
```

**Characteristics**:
- Unconventional perspectives
- Cross-domain connections
- Metaphorical reasoning
- Aesthetic considerations

## Navigation Patterns

### Basic Tree Exploration

**1. Start at Root**
```json
{
  "tool": "navigate_proposition",
  "arguments": {
    "session_id": "session-id",
    "target": "root"
  }
}
```

**2. Explore First Child**
```json
{
  "tool": "navigate_proposition",
  "arguments": {
    "session_id": "session-id", 
    "target": "child",
    "child_index": 0
  }
}
```

**3. Move to Sibling**
```json
{
  "tool": "navigate_proposition",
  "arguments": {
    "session_id": "session-id",
    "target": "sibling"
  }
}
```

**4. Return to Parent**
```json
{
  "tool": "navigate_proposition",
  "arguments": {
    "session_id": "session-id",
    "target": "parent" 
  }
}
```

### Direct Proposition Access

```json
{
  "tool": "navigate_proposition",
  "arguments": {
    "session_id": "session-id",
    "target": "1.21"
  }
}
```

### Systematic Exploration Pattern

```javascript
// Pseudo-code for complete tree traversal
async function exploreTree(sessionId) {
  // Start at root
  await navigate(sessionId, "root");
  
  // Depth-first exploration
  const queue = ["1"];
  const visited = new Set();
  
  while (queue.length > 0) {
    const current = queue.shift();
    if (visited.has(current)) continue;
    
    // Navigate to proposition
    const result = await navigate(sessionId, current);
    visited.add(current);
    
    // Add children to queue
    const children = extractChildren(result);
    queue.push(...children);
  }
}
```

## Export Workflows

### Research Documentation

**Scenario**: Export for academic research

```json
{
  "tool": "export_tractatus",
  "arguments": {
    "session_id": "session-id",
    "format": "markdown", 
    "include_metadata": true
  }
}
```

**Use cases**:
- Academic papers
- Research notes
- Teaching materials
- Philosophical discussions

### Data Processing

**Scenario**: Export for computational analysis

```json
{
  "tool": "export_tractatus", 
  "arguments": {
    "session_id": "session-id",
    "format": "json",
    "include_metadata": true
  }
}
```

**Use cases**:
- Statistical analysis
- Machine learning datasets
- API integrations
- Database storage

### Comparative Analysis

**Workflow**: Compare multiple analyses

```javascript
// Export multiple sessions for comparison
const analyses = [
  await export_tractatus(session1, "json", true),
  await export_tractatus(session2, "json", true), 
  await export_tractatus(session3, "json", true)
];

// Analyze differences
const comparison = {
  propositionCounts: analyses.map(a => a.metadata.totalPropositions),
  maxDepths: analyses.map(a => a.metadata.maxDepth),
  commonThemes: findCommonPropositions(analyses)
};
```

## Complex Multi-Session Analysis

### Comparative Philosophical Analysis

**Scenario**: Compare different perspectives on the same concept

```javascript
// Session 1: Analytical approach
const session1 = await tractatus_think({
  initial_proposition: "What is free will?",
  style: "analytical"
});

// Session 2: Exhaustive exploration  
const session2 = await tractatus_think({
  initial_proposition: "What is free will?",
  style: "exhaustive"
});

// Session 3: Creative perspective
const session3 = await tractatus_think({
  initial_proposition: "What is free will?", 
  style: "creative"
});

// Compare results
const comparison = {
  analytical: await export_tractatus(session1.id, "json"),
  exhaustive: await export_tractatus(session2.id, "json"),
  creative: await export_tractatus(session3.id, "json")
};
```

### Building on Previous Analysis

**Scenario**: Deep dive into specific aspects

```javascript
// Initial broad analysis
const overview = await tractatus_think({
  initial_proposition: "What is consciousness?",
  style: "analytical"
});

// Navigate to interesting subtopic
await navigate_proposition({
  session_id: overview.sessionId,
  target: "1.2" // Consciousness and brain activity
});

// Start new focused analysis
const detailed = await tractatus_think({
  initial_proposition: "How does brain activity relate to consciousness?",
  style: "exhaustive", 
  depth_limit: 8
});
```

### Cross-Domain Analysis

**Scenario**: Analyze relationships between different concepts

```javascript
// Analyze related concepts
const concepts = [
  "What is intelligence?",
  "What is consciousness?", 
  "What is understanding?",
  "What is learning?"
];

const sessions = await Promise.all(
  concepts.map(concept => tractatus_think({
    initial_proposition: concept,
    style: "analytical"
  }))
);

// Export all for comparison
const analyses = await Promise.all(
  sessions.map(session => export_tractatus(session.id, "json"))
);
```

## Philosophical Concepts

### Abstract Concepts

**Truth Analysis**:
```json
{
  "tool": "tractatus_think",
  "arguments": {
    "initial_proposition": "What is truth?",
    "style": "exhaustive"
  }
}
```

**Expected Structure**:
```
1     Truth is correspondence with reality
1.1   Correspondence requires accurate representation
1.11  Representation involves symbolic mapping
1.12  Mapping preserves structural relationships  
1.2   Reality provides the standard for correspondence
1.21  Reality exists independently of representation
1.22  Independence ensures objectivity of truth
1.3   Truth can be verified through evidence
1.31  Evidence connects propositions to facts
1.32  Verification confirms or disconfirms correspondence
```

### Concrete Concepts

**Technology Analysis**:
```json
{
  "tool": "tractatus_think",
  "arguments": {
    "initial_proposition": "What is artificial intelligence?",
    "style": "analytical"
  }
}
```

### Boundary Cases

**Silence Boundary Example**:
```json
{
  "tool": "tractatus_think", 
  "arguments": {
    "initial_proposition": "What is the ultimate meaning of existence?",
    "style": "creative"
  }
}
```

**Expected Result**:
```
1     Existence raises questions about meaning and purpose
1.1   Meaning implies relationship to something beyond itself
1.11  This "beyond" cannot be empirically determined
1.12  We approach the limits of meaningful discourse

[SILENCE BOUNDARY REACHED]
"Whereof one cannot speak, thereof one must be silent." (7)
```

## Integration Patterns

### AI Reasoning Enhancement

**Combine with Sequential Thinking**:

```javascript
// For "HOW" questions - use sequential thinking
if (question.startsWith("How to")) {
  return await sequential_thinking(question);
}

// For "WHAT IS" questions - use wittgenstein thinking  
if (question.includes("What is")) {
  return await tractatus_think(question);
}

// For complex questions - use both
const whatAnalysis = await tractatus_think(
  `What is ${extractConcept(question)}?`
);
const howAnalysis = await sequential_thinking(
  `How to ${extractProcess(question)}?`
);
```

### Knowledge Base Construction

```javascript
// Build knowledge graph from multiple analyses
async function buildKnowledgeBase(concepts) {
  const analyses = new Map();
  
  for (const concept of concepts) {
    const analysis = await tractatus_think({
      initial_proposition: `What is ${concept}?`,
      style: "analytical"
    });
    
    const structure = await export_tractatus(
      analysis.sessionId, 
      "json"
    );
    
    analyses.set(concept, structure);
  }
  
  return constructKnowledgeGraph(analyses);
}
```

### Educational Applications

```javascript
// Progressive concept learning
async function teachConcept(concept, studentLevel) {
  const depth = studentLevel === "beginner" ? 3 : 6;
  const style = studentLevel === "advanced" ? "exhaustive" : "analytical";
  
  const analysis = await tractatus_think({
    initial_proposition: `What is ${concept}?`,
    style: style,
    depth_limit: depth
  });
  
  // Guide students through the analysis
  return createLearningPath(analysis);
}
```

## Troubleshooting Examples

### Session Not Found

**Problem**: Session ID doesn't exist or expired

```json
{
  "tool": "navigate_proposition",
  "arguments": {
    "session_id": "invalid-id",
    "target": "root"
  }
}
```

**Error Response**:
```json
{
  "isError": true,
  "content": [{ 
    "type": "text",
    "text": "Error: Session 'invalid-id' not found or expired"
  }]
}
```

**Solution**: Create new session with `tractatus_think`

### Navigation Error

**Problem**: Trying to navigate to non-existent proposition

```json
{
  "tool": "navigate_proposition",
  "arguments": {
    "session_id": "valid-session-id",
    "target": "1.99"
  }
}
```

**Error Response**:
```json
{
  "isError": true,
  "content": [{
    "type": "text", 
    "text": "Error: Proposition '1.99' not found in session"
  }]
}
```

**Solution**: Check available propositions with root navigation first

### Silence Boundary Handling

**Problem**: Analysis stops unexpectedly

```json
{
  "tool": "tractatus_think",
  "arguments": {
    "initial_proposition": "What is God?",
    "style": "exhaustive"
  }
}
```

**Result**: 
```
1     God represents the concept of ultimate reality
1.1   Ultimate reality transcends empirical investigation
1.11  Transcendence implies limits of logical analysis

[SILENCE BOUNDARY REACHED]
"Whereof one cannot speak, thereof one must be silent."
```

**Understanding**: This is correct behavior - some topics exceed analytical limits

### Depth Limit Reached

**Problem**: Analysis terminated due to depth constraints

**Solution**: Increase depth_limit parameter
```json
{
  "tool": "tractatus_think",
  "arguments": {
    "initial_proposition": "What is quantum mechanics?",
    "depth_limit": 8
  }
}
```

## Best Practices

### 1. Session Management
- Store session IDs for continued analysis
- Check session expiration (24 hours)
- Use meaningful proposition topics

### 2. Navigation Strategy
- Start with root exploration
- Use direct proposition access for known structures
- Handle navigation errors gracefully

### 3. Export Timing
- Export before session expiration
- Use JSON for data processing
- Use Markdown for human consumption

### 4. Analysis Approach
- Start with analytical style
- Use exhaustive for comprehensive coverage
- Try creative for novel perspectives
- Respect silence boundaries

### 5. Integration
- Combine with other reasoning tools
- Cache results to reduce server load
- Build on previous analyses for deeper insights