# Usage Examples

This document provides practical examples of using the Wittgenstein Thinking MCP Server for collaborative philosophical analysis.

## Table of Contents

- [Thinking Assistant Pattern](#thinking-assistant-pattern)
- [Basic Collaborative Analysis](#basic-collaborative-analysis)
- [Complex Multi-Step Analysis](#complex-multi-step-analysis)
- [Different Analysis Styles](#different-analysis-styles)
- [Navigation Patterns](#navigation-patterns)
- [Export Workflows](#export-workflows)
- [Philosophical Concepts](#philosophical-concepts)
- [Integration Patterns](#integration-patterns)
- [Troubleshooting Examples](#troubleshooting-examples)

## Thinking Assistant Pattern

**Key Principle**: You provide all philosophical content, the tool provides Tractatus structure management.

### The Collaborative Workflow

```
1. Initialize → 2. You Think → 3. Tool Structures → 4. You Continue → 5. Export
```

**Unlike auto-generation tools**, this is a thinking partnership where:
- **You** analyze the concept and provide insights
- **Tool** manages numbering, validates logic, suggests next steps
- **Together** you build hierarchical logical analysis

---

## Basic Collaborative Analysis

### Example 1: Understanding Knowledge

**Step 1: Initialize the analysis**
```json
{
  "tool": "tractatus_think",
  "arguments": {
    "initial_proposition": "What is knowledge?",
    "style": "analytical"
  }
}
```

**Response:**
```
# 🧠 Wittgensteinian Analysis Initialized

**Topic:** What is knowledge?
**Session ID:** abc-123-def-456
**Style:** analytical

## 📋 How This Works

Unlike tools that generate content for you, this is a **thinking assistant**...

### 🎯 Your Next Steps:

1. **Add Your First Proposition**
   add_proposition({
     "session_id": "abc-123-def-456",
     "content": "YOUR analysis of what knowledge is"
   })
```

**Step 2: Add your philosophical analysis**
```json
{
  "tool": "add_proposition", 
  "arguments": {
    "session_id": "abc-123-def-456",
    "content": "Knowledge involves justified true belief"
  }
}
```

**Response:**
```
# ✅ Proposition Added

**Number:** 1
**Content:** Knowledge involves justified true belief
**Tree Size:** 1 propositions

## 🎯 Next Steps

This proposition can be further decomposed. Consider:

- Consider what components or aspects this proposition contains
- Think about different cases or possibilities within this proposition
- Explore what this proposition logically implies

**To add a child proposition:**
add_proposition({
  "session_id": "abc-123-def-456",
  "parent_number": "1",
  "content": "YOUR analysis of a component/aspect"
})
```

**Step 3: Decompose your analysis**
```json
{
  "tool": "add_proposition",
  "arguments": {
    "session_id": "abc-123-def-456", 
    "parent_number": "1",
    "content": "Justification provides warrant for belief"
  }
}
```

**Step 4: Continue building the analysis**
```json
{
  "tool": "add_proposition",
  "arguments": {
    "session_id": "abc-123-def-456",
    "parent_number": "1", 
    "content": "Truth requires correspondence with reality"
  }
}
```

**Step 5: Add deeper analysis**
```json
{
  "tool": "add_proposition",
  "arguments": {
    "session_id": "abc-123-def-456",
    "parent_number": "1.1",
    "content": "Warrant must be based on evidence or reasoning"
  }
}
```

**Final Structure Built Together:**
```
1    Knowledge involves justified true belief
1.1  Justification provides warrant for belief
1.11 Warrant must be based on evidence or reasoning
1.12 Evidence connects belief to external reality
1.2  Truth requires correspondence with reality
1.21 Correspondence can be verified or falsified
1.22 Verification relies on intersubjective agreement
```

---

## Complex Multi-Step Analysis

### Example 2: Artificial Intelligence

**Initialize:**
```json
{
  "tool": "tractatus_think",
  "arguments": {
    "initial_proposition": "What is artificial intelligence?",
    "style": "exhaustive",
    "depth_limit": 6
  }
}
```

**Build Your Analysis Step by Step:**

```json
// Root analysis
{
  "tool": "add_proposition",
  "arguments": {
    "session_id": "xyz-789",
    "content": "Artificial intelligence involves computational simulation of cognition"
  }
}
// Returns: Number "1"

// First decomposition
{
  "tool": "add_proposition", 
  "arguments": {
    "session_id": "xyz-789",
    "parent_number": "1",
    "content": "Computational processes can model cognitive functions"
  }
}
// Returns: Number "1.1"

{
  "tool": "add_proposition",
  "arguments": {
    "session_id": "xyz-789", 
    "parent_number": "1",
    "content": "Intelligence exhibits goal-directed behavior"
  }
}
// Returns: Number "1.2"

// Deeper analysis of 1.1
{
  "tool": "add_proposition",
  "arguments": {
    "session_id": "xyz-789",
    "parent_number": "1.1", 
    "content": "Algorithms can represent decision-making processes"
  }
}
// Returns: Number "1.11"

{
  "tool": "add_proposition",
  "arguments": {
    "session_id": "xyz-789",
    "parent_number": "1.1",
    "content": "Data structures can represent knowledge states"
  }
}
// Returns: Number "1.12"

// Analysis of 1.2
{
  "tool": "add_proposition",
  "arguments": {
    "session_id": "xyz-789",
    "parent_number": "1.2",
    "content": "Intelligent systems pursue objectives"
  }
}
// Returns: Number "1.21"

{
  "tool": "add_proposition", 
  "arguments": {
    "session_id": "xyz-789",
    "parent_number": "1.2",
    "content": "Goal pursuit requires adaptive strategies"
  }
}
// Returns: Number "1.22"
```

**Collaborative Result:**
```
1    Artificial intelligence involves computational simulation of cognition
1.1  Computational processes can model cognitive functions
1.11 Algorithms can represent decision-making processes
1.12 Data structures can represent knowledge states
1.2  Intelligence exhibits goal-directed behavior
1.21 Intelligent systems pursue objectives
1.22 Goal pursuit requires adaptive strategies
```

---

## Different Analysis Styles

### Analytical Style: Focused Decomposition

```json
{
  "tool": "tractatus_think",
  "arguments": {
    "initial_proposition": "What is consciousness?",
    "style": "analytical"
  }
}
```

Build systematic, logical decomposition:
```
1    Consciousness involves subjective experience
1.1  Subjective experience has qualitative properties
1.11 Qualitative properties are privately accessible
1.12 Private access creates the explanatory gap
1.2  Consciousness exhibits intentionality
1.21 Mental states are directed toward objects
1.22 Intentionality distinguishes mind from matter
```

### Exhaustive Style: Comprehensive Analysis

```json
{
  "tool": "tractatus_think",
  "arguments": {
    "initial_proposition": "What is consciousness?",
    "style": "exhaustive"
  }
}
```

Build complete exploration:
```
1    Consciousness involves subjective experience
1.1  Subjective experience has qualitative properties
1.2  Consciousness exhibits intentionality
1.3  Consciousness appears unified
2    Consciousness emerges from brain activity
2.1  Neural correlates exist for conscious states
2.2  Brain damage affects conscious experience
3    Consciousness poses explanatory challenges
3.1  The hard problem concerns subjective experience
3.2  The binding problem concerns unified experience
```

### Creative Style: Exploratory Connections

```json
{
  "tool": "tractatus_think",
  "arguments": {
    "initial_proposition": "What is consciousness?", 
    "style": "creative"
  }
}
```

Build novel connections:
```
1    Consciousness involves subjective experience
1.1  Experience might be fundamental like mass or charge
1.2  Experience could be relational rather than intrinsic
2    Consciousness resembles information integration
2.1  Integration creates unity from diverse inputs
2.2  Information theories suggest measurable consciousness
3    Consciousness parallels quantum measurement
3.1  Observer effects in both domains
3.2  Collapse from superposition to definite states
```

---

## Navigation Patterns

### Exploring Your Analysis Structure

**Navigate to specific propositions:**
```json
{
  "tool": "navigate_proposition",
  "arguments": {
    "session_id": "abc-123-def-456",
    "target": "1.2"
  }
}
```

**Navigate by relationship:**
```json
// Go to parent
{
  "tool": "navigate_proposition", 
  "arguments": {
    "session_id": "abc-123-def-456",
    "target": "parent"
  }
}

// Go to first child
{
  "tool": "navigate_proposition",
  "arguments": {
    "session_id": "abc-123-def-456",
    "target": "child",
    "child_index": 0
  }
}

// Go to next sibling
{
  "tool": "navigate_proposition",
  "arguments": {
    "session_id": "abc-123-def-456",
    "target": "sibling"
  }
}
```

**Navigation response shows current context:**
```
# Current Position: 1.2

**Content:** Intelligence exhibits goal-directed behavior
**Level:** 1
**Parent:** 1 (Artificial intelligence involves computational simulation of cognition)

## Children:
- 1.21: Intelligent systems pursue objectives
- 1.22: Goal pursuit requires adaptive strategies

## Navigation Options:
- parent: Go to proposition 1
- child: Go to 1.21 (index 0) or 1.22 (index 1)
- sibling: Not available (no siblings at this level)
- root: Go to proposition 1
```

---

## Export Workflows

### Markdown Export for Documentation

```json
{
  "tool": "export_tractatus",
  "arguments": {
    "session_id": "abc-123-def-456",
    "format": "markdown",
    "include_metadata": true
  }
}
```

**Output:**
```markdown
# What is artificial intelligence?

1    Artificial intelligence involves computational simulation of cognition
1.1  Computational processes can model cognitive functions
1.11 Algorithms can represent decision-making processes
1.12 Data structures can represent knowledge states
1.2  Intelligence exhibits goal-directed behavior
1.21 Intelligent systems pursue objectives
1.22 Goal pursuit requires adaptive strategies

**Analysis Information:**
- Session ID: abc-123-def-456
- Created: 1/5/2025, 2:30:45 PM
- Style: analytical
- Propositions: 7
- Max Depth: 2
- Collaborative Analysis: LLM + Wittgenstein Tool
```

### JSON Export for Programming

```json
{
  "tool": "export_tractatus",
  "arguments": {
    "session_id": "abc-123-def-456",
    "format": "json",
    "include_metadata": true
  }
}
```

**Output:**
```json
{
  "id": "abc-123-def-456",
  "topic": "What is artificial intelligence?",
  "propositions": {
    "1": {
      "number": "1",
      "content": "Artificial intelligence involves computational simulation of cognition",
      "level": 0,
      "parent": null,
      "children": ["1.1", "1.2"],
      "metadata": {
        "isAtomic": false,
        "confidence": 0.85,
        "decompositionType": "analysis",
        "isContradiction": false,
        "isTautology": false,
        "approachesSilence": false,
        "created": "2025-01-05T14:30:45.123Z",
        "modified": "2025-01-05T14:30:45.123Z"
      }
    }
  },
  "metadata": {
    "totalPropositions": 7,
    "maxDepth": 2,
    "style": "analytical",
    "created": "2025-01-05T14:30:45.123Z",
    "lastModified": "2025-01-05T14:35:12.456Z"
  }
}
```

---

## Philosophical Concepts

### Consciousness Analysis

**Complete collaborative workflow:**

```bash
# 1. Initialize
tractatus_think({
  "initial_proposition": "What is consciousness?",
  "style": "analytical"
})

# 2. Build your analysis
add_proposition({
  "session_id": "session-id",
  "content": "Consciousness involves subjective experience"
})

add_proposition({
  "session_id": "session-id", 
  "parent_number": "1",
  "content": "Subjective experience has qualitative properties"
})

add_proposition({
  "session_id": "session-id",
  "parent_number": "1.1", 
  "content": "These properties are known as qualia"
})

# 3. Navigate your structure
navigate_proposition({
  "session_id": "session-id",
  "target": "1.1"
})

# 4. Export when complete
export_tractatus({
  "session_id": "session-id",
  "format": "markdown"
})
```

### Ethics and Values

**Example reaching silence boundaries:**

```json
{
  "tool": "add_proposition",
  "arguments": {
    "session_id": "ethics-session",
    "content": "Good actions promote human flourishing"
  }
}

{
  "tool": "add_proposition", 
  "arguments": {
    "session_id": "ethics-session",
    "parent_number": "1",
    "content": "Flourishing involves actualizing human potential"
  }
}

{
  "tool": "add_proposition",
  "arguments": {
    "session_id": "ethics-session",
    "parent_number": "1.1",
    "content": "The ultimate nature of good transcends description"
  }
}
```

**Tool response at silence boundary:**
```
## ⚠️ Warnings
- Approaching silence boundary: Metaphysical limits reached

## 🚫 Analysis Boundary

- This proposition may be approaching silence boundaries
- Consider moving to a different branch of analysis
- This level of decomposition may be sufficient

Consider moving to a different branch or completing your analysis.
```

---

## Integration Patterns

### Building a Knowledge Base

**Multiple session workflow:**

```bash
# Session 1: Core concepts
session1 = tractatus_think("What is machine learning?")
# ... build analysis ...
export_tractatus(session1, "json") → save to knowledge_base/ml.json

# Session 2: Related concepts  
session2 = tractatus_think("What is neural network?")
# ... build analysis ...
export_tractatus(session2, "json") → save to knowledge_base/nn.json

# Session 3: Applications
session3 = tractatus_think("What is computer vision?")
# ... build analysis ...
export_tractatus(session3, "json") → save to knowledge_base/cv.json
```

### Comparative Analysis

**Analyzing different perspectives:**

```bash
# Perspective 1: Materialist view
session_materialist = tractatus_think("What is consciousness from a materialist perspective?")
add_proposition({
  "session_id": session_materialist,
  "content": "Consciousness is neural activity in the brain"
})
# ... continue building ...

# Perspective 2: Dualist view  
session_dualist = tractatus_think("What is consciousness from a dualist perspective?")
add_proposition({
  "session_id": session_dualist,
  "content": "Consciousness is non-physical mental substance"
})
# ... continue building ...

# Compare exports
export_tractatus(session_materialist, "markdown") 
export_tractatus(session_dualist, "markdown")
```

### Research Workflow

**Systematic concept exploration:**

```bash
# 1. Initial broad analysis
broad_session = tractatus_think("What is quantum computing?")
# Build high-level understanding

# 2. Navigate to specific areas
navigate_proposition(broad_session, "1.2") # Focus on quantum properties
  
# 3. Deep dive sessions on specific propositions
deep_session = tractatus_think("What are quantum superposition states?")
# Build detailed analysis

# 4. Export for research documentation
export_tractatus(broad_session, "markdown") → research/quantum_overview.md
export_tractatus(deep_session, "markdown") → research/superposition_analysis.md
```

---

## Troubleshooting Examples

### Logical Independence Warnings

**Problem:** Adding proposition that references sibling

```json
{
  "tool": "add_proposition",
  "arguments": {
    "session_id": "session-id",
    "parent_number": "1",
    "content": "Unlike proposition 1.1, this alternative view suggests..." 
  }
}
```

**Response:**
```
## ⚠️ Warnings
- May violate logical independence with sibling proposition

**Suggestion:** Rephrase to explore a different aspect without referencing 1.1 directly.
```

### Session Management

**Handling expired sessions:**

```json
{
  "tool": "add_proposition",
  "arguments": {
    "session_id": "expired-session-id",
    "content": "This will fail"
  }
}
```

**Response:**
```
Error: Session expired-session-id not found (Code: INVALID_INPUT)
```

**Solution:** Start a new session with `tractatus_think`.

### Atomic Proposition Detection

**Tool feedback on atomic propositions:**

```json
{
  "tool": "add_proposition",
  "arguments": {
    "session_id": "session-id",
    "parent_number": "1.11",
    "content": "Red exists"
  }
}
```

**Response:**
```
# ✅ Proposition Added

**Number:** 1.111
**Content:** Red exists

## 🚫 Analysis Boundary

- This proposition may be approaching silence boundaries
- Consider moving to a different branch of analysis  
- This level of decomposition may be sufficient
```

---

## Best Practices Summary

### For Effective Collaborative Analysis

1. **Start with your own thinking** - Don't expect the tool to think for you
2. **Use tool suggestions** - Pay attention to decomposition guidance
3. **Respect logical independence** - Siblings shouldn't reference each other
4. **Honor silence boundaries** - Some things cannot be further analyzed
5. **Navigate to understand** - Use navigation to see your analysis structure
6. **Export to share** - Document your collaborative thinking

### Collaborative Thinking Pattern

```
Your Insights + Tool Structure = Powerful Philosophical Analysis
```

The tool doesn't replace philosophical thinking - it enhances it by providing logical organization, validation, and navigation of your ideas according to Wittgenstein's Tractatus method.

See [API Reference](./API.md) for complete tool documentation.