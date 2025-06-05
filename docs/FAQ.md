# Frequently Asked Questions

Common questions about the Wittgenstein Thinking MCP Server, philosophical principles, and practical usage.

## Table of Contents

- [Philosophical Questions](#philosophical-questions)
- [Technical Questions](#technical-questions)
- [Usage Questions](#usage-questions)
- [Troubleshooting](#troubleshooting)
- [Integration Questions](#integration-questions)

## Philosophical Questions

### Q: Why does the analysis stop at certain topics?

**A**: This implements Wittgenstein's concept of silence boundaries from the Tractatus. Proposition 7 states: "Whereof one cannot speak, thereof one must be silent." Some topics - particularly metaphysical, ethical, or mystical concepts - transcend the limits of logical analysis and meaningful language.

**Examples of silence boundaries:**
- "What is the ultimate meaning of existence?"
- "What is God's essence?"
- "What is absolute beauty?"

The system recognizes these limits and stops analysis rather than generating meaningless propositions.

### Q: What's the difference between 1.11 and 1.1.1 numbering?

**A**: The Tractatus uses a specific numbering system that differs from software versioning:

**✅ Correct Tractatus numbering:**
- 1, 1.1, 1.11, 1.12, 1.111, 1.112

**❌ Wrong (software-style versioning):**
- 1, 1.1, 1.1.1, 1.1.2, 1.2.1, 1.2.2

Each decimal level represents a different degree of elaboration. The number 1.11 is the first elaboration of 1.1, not a sub-category like version 1.1.1.

### Q: Why are sibling propositions independent of each other?

**A**: Wittgenstein's method requires that propositions at the same level (siblings) be logically independent. For example:

```
1.1  Knowledge requires justification
1.2  Knowledge involves true belief
```

Understanding 1.1 doesn't depend on understanding 1.2, and vice versa. They are different aspects of the same parent concept (1), not sequential steps.

### Q: What does "show vs say" mean in practice?

**A**: Wittgenstein distinguished between what language can explicitly state and what it can only reveal through structure:

- **Say**: "Consciousness involves subjective experience" (explicit content)
- **Show**: The hierarchical relationship between consciousness and its aspects (revealed by the tree structure)

The logical form of the analysis shows relationships that cannot be explicitly stated in propositions.

### Q: How do you determine what's "atomic" in proposition analysis?

**A**: Atomic propositions are reached when:
1. Further decomposition would lose meaning
2. The proposition represents a fundamental conceptual relationship
3. Analysis hits a silence boundary
4. The maximum depth limit is reached

For example, "Qualia are qualitative properties" might be atomic because decomposing "qualitative" further doesn't add meaningful philosophical insight.

## Technical Questions

### Q: How long do sessions last?

**A**: Sessions have a 24-hour time-to-live (TTL) by default. After 24 hours of inactivity, sessions are automatically cleaned up to prevent memory overflow. The server maintains a maximum of 100 concurrent sessions.

### Q: Can I save sessions permanently?

**A**: Currently, sessions are stored in memory and expire after 24 hours. For permanent storage:
1. Export your session to JSON or Markdown format
2. Save the exported file
3. Use the analysis for future reference

Future versions may include persistent storage options.

### Q: What's the maximum depth for analysis?

**A**: The default maximum depth is 6 levels, but this can be configured up to 10 levels via the `depth_limit` parameter. However, most philosophical concepts reach natural termination or silence boundaries before hitting technical limits.

### Q: How does the server handle concurrent requests?

**A**: The server processes requests concurrently and maintains session isolation. Each session has a unique UUID, and there's no cross-session interference. The in-memory storage provides fast access with O(1) lookup times.

### Q: What happens if the server restarts?

**A**: All sessions are lost when the server restarts since they're stored in memory. Always export important analyses before server maintenance. Consider this when deploying in production environments.

## Usage Questions

### Q: Which analysis style should I use?

**A**: Choose based on your goals:

- **Analytical** (default): Focused, systematic breakdown. Best for clear, logical concepts.
- **Exhaustive**: Complete exploration of all aspects. Use for complex, multi-faceted concepts.
- **Creative**: Exploratory with novel connections. Good for abstract or artistic concepts.

**Examples:**
```json
// For clear concepts
{"style": "analytical"}

// For complex philosophical problems  
{"style": "exhaustive"}

// For aesthetic or creative concepts
{"style": "creative"}
```

### Q: How do I navigate effectively through large proposition trees?

**A**: Use a systematic approach:

1. **Start at root**: Get overview of the entire analysis
2. **Explore children**: Use `child_index` to examine specific branches  
3. **Use direct access**: Navigate to specific propositions like "1.21"
4. **Track your path**: Note interesting propositions for deeper exploration
5. **Export frequently**: Save your exploration for later reference

### Q: What does "session not found" mean?

**A**: This error occurs when:
- The session ID is invalid or malformed
- The session has expired (> 24 hours old)
- The server has restarted since session creation
- You're using the wrong session ID

**Solution**: Create a new session with `tractatus_think`.

### Q: Can I analyze multiple concepts in one session?

**A**: Each session focuses on one initial proposition. For multiple concepts:
1. Create separate sessions for each concept
2. Export each analysis
3. Compare results externally
4. Or use the custom integration examples to build comparative analysis tools

### Q: How do I handle analysis that seems incomplete?

**A**: If analysis seems shallow or incomplete:
1. Try increasing `depth_limit`
2. Use "exhaustive" style for more comprehensive coverage
3. Check if you hit a silence boundary (legitimate stopping point)
4. Rephrase your initial proposition to be more specific

## Troubleshooting

### Q: The analysis returned very few propositions. Why?

**A**: Several possibilities:
1. **Silence boundary**: The concept reached philosophical limits
2. **Simple concept**: Some concepts are genuinely basic
3. **Low depth limit**: Increase the `depth_limit` parameter
4. **Analytical style**: Try "exhaustive" for more comprehensive analysis

### Q: I get "Error: Session not found or expired"

**A**: Common causes and solutions:
- **Session expired**: Create a new session (sessions last 24 hours)
- **Server restart**: Sessions are lost on restart
- **Wrong session ID**: Check the ID from your last `tractatus_think` response
- **Typo in session ID**: UUIDs must be exact (36 characters with hyphens)

### Q: Navigation says "proposition not found"

**A**: This happens when:
- The proposition number doesn't exist in the current tree
- You're trying to navigate to a child that wasn't generated
- The numbering format is incorrect

**Solutions:**
- Navigate to "root" first to see available propositions
- Check the response from previous navigation for valid options
- Use exact proposition numbers (e.g., "1.11", not "1.1.1")

### Q: TypeScript errors when using the examples

**A**: Ensure you have:
1. Installed all dependencies: `npm install`
2. Built the project: `npm run build`
3. Correct import paths for your setup
4. Compatible TypeScript version (5.x)

### Q: The MCP server won't start

**A**: Check these common issues:
1. **Port conflicts**: Ensure the port isn't already in use
2. **Missing dependencies**: Run `npm install`
3. **Build errors**: Run `npm run build` and fix any TypeScript errors
4. **Permission issues**: Ensure you have write access to the directory

### Q: Performance is slow with deep analysis

**A**: Optimization strategies:
1. **Reduce depth**: Lower the `depth_limit` parameter
2. **Use analytical style**: More focused than exhaustive
3. **Increase timeout**: For very complex concepts
4. **Export early**: Save intermediate results

## Integration Questions

### Q: How do I integrate with other AI reasoning tools?

**A**: Common integration patterns:

**With Sequential Thinking:**
```javascript
// Use Wittgenstein for "WHAT IS" questions
if (question.includes("What is")) {
  return await tractatus_think(question);
}

// Use sequential thinking for "HOW TO" questions  
if (question.includes("How to")) {
  return await sequential_thinking(question);
}
```

**With Knowledge Graphs:**
- Export analyses as JSON
- Extract proposition relationships
- Build graph nodes from concepts
- Link related analyses

### Q: Can I use this with Claude, GPT-4, or other LLMs?

**A**: Yes! The MCP protocol is designed for LLM integration:

1. **Claude**: Add as MCP tool in Claude Desktop or API
2. **GPT-4**: Use through custom plugin or function calling
3. **Other LLMs**: Any system that supports MCP or function calling

### Q: How do I build a knowledge base from multiple analyses?

**A**: See the custom integration examples:
1. Analyze multiple related concepts
2. Export each as JSON
3. Extract relationships between propositions
4. Build cross-concept connections
5. Store in graph database or knowledge management system

### Q: Can I customize the analysis styles?

**A**: Currently, the three built-in styles (analytical, exhaustive, creative) are available. For custom styles:
1. Fork the repository
2. Extend the `ThinkingStyle` type
3. Implement custom logic in `TractusEngine`
4. Add corresponding tests

See [DEVELOPMENT.md](./DEVELOPMENT.md) for contribution guidelines.

### Q: How do I handle rate limiting?

**A**: The server has built-in rate limits:
- Analysis requests: 10 per minute per client
- Navigation requests: 60 per minute per client
- Export requests: 20 per minute per client

For higher throughput:
1. Implement client-side caching
2. Batch navigation requests
3. Export sessions once and reuse
4. Consider running your own server instance

### Q: What about multilingual support?

**A**: Currently, the system is designed for English philosophical analysis. Multilingual support would require:
1. Language-specific silence boundary detection
2. Cultural philosophical tradition awareness
3. Translation of Tractus principles
4. Extended testing for philosophical accuracy

This could be a future enhancement - contributions welcome!

### Q: How do I cite analyses in academic work?

**A**: Suggested citation format:

**For the tool:**
```
Wittgenstein Thinking MCP Server. (2025). Philosophical analysis generated using Tractatus Logico-Philosophicus method. [Software]. Available at: [repository-url]
```

**For specific analyses:**
```
Analysis of "consciousness" generated using Wittgenstein Thinking MCP Server, analytical style, depth 4. Session ID: [session-id]. Generated on [date].
```

Include the exported analysis as an appendix or supplementary material.

---

## Still Have Questions?

### Before Asking

1. **Check the documentation**:
   - [API Reference](./API.md) for technical details
   - [Philosophy Guide](./PHILOSOPHY.md) for philosophical concepts
   - [Examples](./EXAMPLES.md) for usage patterns

2. **Search existing issues**: Your question might already be answered

3. **Try the examples**: Run the code examples to understand the system

### Getting Help

- **GitHub Issues**: For bugs and feature requests
- **GitHub Discussions**: For questions and philosophical discussions
- **Documentation**: For implementation details

### Contributing to FAQ

Found a question that should be here? Please contribute:
1. Open an issue with the "documentation" label
2. Include the question and your suggested answer
3. Reference relevant philosophical or technical concepts

Help us make this FAQ more comprehensive for the community!