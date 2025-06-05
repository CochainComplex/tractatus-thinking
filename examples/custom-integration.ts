/**
 * Custom Integration Example
 * 
 * This example demonstrates how to integrate Wittgenstein Thinking with other tools:
 * 1. Building a knowledge base from multiple analyses
 * 2. Creating a philosophical chatbot
 * 3. Integrating with sequential thinking for complete reasoning
 * 4. Educational content generation
 * 5. Research data processing pipeline
 */

import { WittgensteinClient, isTextContent } from './basic-usage.js';
import * as fs from 'fs/promises';
import * as path from 'path';

interface KnowledgeNode {
  concept: string;
  definition: string;
  propositions: string[];
  relationships: Map<string, string>;
  depth: number;
  silenceBoundary: boolean;
}

interface ConceptRelationship {
  source: string;
  target: string;
  type: 'elaborates' | 'relates_to' | 'contradicts' | 'presupposes';
  strength: number;
}

class PhilosophicalKnowledgeBase {
  private nodes: Map<string, KnowledgeNode> = new Map();
  private relationships: ConceptRelationship[] = [];
  private client: WittgensteinClient;

  constructor() {
    this.client = new WittgensteinClient();
  }

  async connect() {
    await this.client.connect();
  }

  async disconnect() {
    await this.client.disconnect();
  }

  /**
   * Builds a knowledge base from a list of philosophical concepts
   */
  async buildKnowledgeBase(concepts: string[]): Promise<void> {
    console.log(`\n🏗️ Building knowledge base with ${concepts.length} concepts`);

    for (const concept of concepts) {
      await this.analyzeConcept(concept);
    }

    this.findConceptualRelationships();
    console.log(`✅ Knowledge base built: ${this.nodes.size} nodes, ${this.relationships.length} relationships`);
  }

  private async analyzeConcept(concept: string): Promise<void> {
    console.log(`📖 Analyzing concept: ${concept}`);

    try {
      // Analyze the concept
      const thinkResult = await this.client.think({
        initial_proposition: `What is ${concept}?`,
        style: "analytical",
        depth_limit: 5
      });

      if (thinkResult.isError) {
        const errorContent = Array.isArray(thinkResult.content) && isTextContent(thinkResult.content[0]) ? 
          thinkResult.content[0].text : 'Unknown error';
        console.log(`❌ Failed to analyze ${concept}: ${errorContent}`);
        return;
      }

      const responseContent = Array.isArray(thinkResult.content) && isTextContent(thinkResult.content[0]) ? 
        thinkResult.content[0].text : '';
      const sessionId = this.extractSessionId(responseContent);
      if (!sessionId) {
        console.log(`❌ Could not extract session ID for ${concept}`);
        return;
      }

      // Export for processing
      const exportResult = await this.client.export({
        session_id: sessionId,
        format: "json",
        include_metadata: true
      });

      if (exportResult.isError) {
        console.log(`❌ Export failed for ${concept}`);
        return;
      }

      // Parse the analysis
      const exportContent = Array.isArray(exportResult.content) && isTextContent(exportResult.content[0]) ? 
        exportResult.content[0].text : '';
      const jsonMatch = exportContent.match(/```json\n([\s\S]*?)\n```/);
      if (!jsonMatch) {
        console.log(`❌ Could not parse JSON for ${concept}`);
        return;
      }

      const analysisData = JSON.parse(jsonMatch[1]);
      const silenceBoundary = responseContent.includes('SILENCE BOUNDARY');

      // Create knowledge node
      const node: KnowledgeNode = {
        concept,
        definition: analysisData.propositions[0]?.content || `${concept} (analysis incomplete)`,
        propositions: analysisData.propositions.map((p: any) => `${p.number}: ${p.content}`),
        relationships: new Map(),
        depth: analysisData.metadata.maxDepth,
        silenceBoundary
      };

      this.nodes.set(concept, node);
      console.log(`✅ ${concept} added to knowledge base (${analysisData.propositions.length} propositions)`);

    } catch (error) {
      console.log(`❌ Error analyzing ${concept}:`, error);
    }
  }

  private findConceptualRelationships(): void {
    console.log(`\n🔗 Finding relationships between ${this.nodes.size} concepts`);

    const concepts = Array.from(this.nodes.keys());
    
    for (let i = 0; i < concepts.length; i++) {
      for (let j = i + 1; j < concepts.length; j++) {
        const concept1 = concepts[i];
        const concept2 = concepts[j];
        
        const relationship = this.analyzeConceptRelationship(concept1, concept2);
        if (relationship) {
          this.relationships.push(relationship);
        }
      }
    }

    console.log(`✅ Found ${this.relationships.length} conceptual relationships`);
  }

  private analyzeConceptRelationship(concept1: string, concept2: string): ConceptRelationship | null {
    const node1 = this.nodes.get(concept1);
    const node2 = this.nodes.get(concept2);

    if (!node1 || !node2) return null;

    // Simple relationship detection based on shared words
    const words1 = new Set(node1.definition.toLowerCase().match(/\b\w+\b/g) || []);
    const words2 = new Set(node2.definition.toLowerCase().match(/\b\w+\b/g) || []);
    
    const intersection = new Set(Array.from(words1).filter(x => words2.has(x)));
    const union = new Set([...Array.from(words1), ...Array.from(words2)]);
    
    const similarity = intersection.size / union.size;

    if (similarity > 0.2) { // Threshold for relationship
      return {
        source: concept1,
        target: concept2,
        type: 'relates_to',
        strength: similarity
      };
    }

    return null;
  }

  /**
   * Query the knowledge base for related concepts
   */
  findRelatedConcepts(concept: string, maxResults: number = 5): string[] {
    const related = this.relationships
      .filter(rel => rel.source === concept || rel.target === concept)
      .sort((a, b) => b.strength - a.strength)
      .slice(0, maxResults)
      .map(rel => rel.source === concept ? rel.target : rel.source);

    return related;
  }

  /**
   * Export knowledge base to file
   */
  async exportKnowledgeBase(filename: string): Promise<void> {
    const data = {
      nodes: Object.fromEntries(this.nodes),
      relationships: this.relationships,
      metadata: {
        created: new Date().toISOString(),
        totalConcepts: this.nodes.size,
        totalRelationships: this.relationships.length
      }
    };

    await fs.writeFile(filename, JSON.stringify(data, null, 2));
    console.log(`💾 Knowledge base exported to ${filename}`);
  }

  getConcept(concept: string): KnowledgeNode | undefined {
    return this.nodes.get(concept);
  }

  private extractSessionId(text: string): string | null {
    const match = text.match(/\*\*Session ID:\*\* ([a-f0-9-]{36})/);
    return match?.[1] ?? null;
  }
}

class PhilosophicalChatbot {
  private knowledgeBase: PhilosophicalKnowledgeBase;
  private client: WittgensteinClient;

  constructor(knowledgeBase: PhilosophicalKnowledgeBase) {
    this.knowledgeBase = knowledgeBase;
    this.client = new WittgensteinClient();
  }

  async connect() {
    await this.client.connect();
  }

  async disconnect() {
    await this.client.disconnect();
  }

  /**
   * Process a philosophical question and provide a structured response
   */
  async processQuestion(question: string): Promise<string> {
    console.log(`\n💭 Processing question: "${question}"`);

    try {
      // Determine if this is a "what is" question suitable for Wittgenstein analysis
      if (this.isConceptualQuestion(question)) {
        return await this.handleConceptualQuestion(question);
      } else {
        return await this.handleGeneralQuestion(question);
      }

    } catch (error) {
      return `I apologize, but I encountered an error while processing your question: ${error}`;
    }
  }

  private isConceptualQuestion(question: string): boolean {
    const conceptualPatterns = [
      /what is/i,
      /define/i,
      /meaning of/i,
      /nature of/i,
      /concept of/i
    ];

    return conceptualPatterns.some(pattern => pattern.test(question));
  }

  private async handleConceptualQuestion(question: string): Promise<string> {
    // Extract the concept from the question
    const concept = this.extractConcept(question);
    
    // Check if we already have this concept in our knowledge base
    const existingNode = this.knowledgeBase.getConcept(concept);
    if (existingNode) {
      const related = this.knowledgeBase.findRelatedConcepts(concept, 3);
      return this.formatConceptualResponse(existingNode, related);
    }

    // Perform new analysis
    const thinkResult = await this.client.think({
      initial_proposition: question,
      style: "analytical",
      depth_limit: 4
    });

    if (thinkResult.isError) {
      const errorContent = Array.isArray(thinkResult.content) && isTextContent(thinkResult.content[0]) ? 
        thinkResult.content[0].text : 'Unknown error';
      return `I encountered difficulties analyzing this concept: ${errorContent}`;
    }

    // Format the response
    const responseContent = Array.isArray(thinkResult.content) && isTextContent(thinkResult.content[0]) ? 
      thinkResult.content[0].text : '';
    return this.formatAnalysisResponse(responseContent, question);
  }

  private async handleGeneralQuestion(question: string): Promise<string> {
    // For non-conceptual questions, provide guidance on how to rephrase
    return `I specialize in conceptual analysis using Wittgenstein's method. To help you better, please rephrase your question as "What is [concept]?" or ask about the nature or meaning of a specific concept.

For example:
- "What is consciousness?"
- "What is the nature of truth?"
- "What does justice mean?"

Your question: "${question}" could perhaps be rephrased to focus on a specific concept I can analyze.`;
  }

  private extractConcept(question: string): string {
    // Simple concept extraction - in practice, this would be more sophisticated
    const whatIsMatch = question.match(/what is (.+?)\?/i);
    if (whatIsMatch) {
      return whatIsMatch[1].trim();
    }

    const meaningOfMatch = question.match(/meaning of (.+)/i);
    if (meaningOfMatch) {
      return meaningOfMatch[1].trim();
    }

    return question.toLowerCase().replace(/[?.,!]/g, '').trim();
  }

  private formatConceptualResponse(node: KnowledgeNode, related: string[]): string {
    let response = `## ${node.concept}\n\n`;
    response += `**Definition**: ${node.definition}\n\n`;
    
    if (node.propositions.length > 1) {
      response += `**Key propositions**:\n`;
      node.propositions.slice(0, 5).forEach(prop => {
        response += `- ${prop}\n`;
      });
      response += '\n';
    }

    if (related.length > 0) {
      response += `**Related concepts**: ${related.join(', ')}\n\n`;
    }

    if (node.silenceBoundary) {
      response += `*Note: This analysis reached a silence boundary, indicating we've approached the limits of what can be meaningfully expressed about this concept.*\n`;
    }

    return response;
  }

  private formatAnalysisResponse(analysisText: string, originalQuestion: string): string {
    // Extract the main content from the analysis
    const lines = analysisText.split('\n');
    const analysisSection = lines.slice(2).filter(line => 
      line.trim() && !line.includes('Session ID') && !line.includes('Navigation')
    );

    let response = `## Analysis of: ${originalQuestion}\n\n`;
    response += analysisSection.join('\n');

    if (analysisText.includes('SILENCE BOUNDARY')) {
      response += `\n\n*This analysis has reached a silence boundary - a limit of meaningful expression as identified by Wittgenstein's method.*`;
    }

    return response;
  }
}

class EducationalContentGenerator {
  private client: WittgensteinClient;

  constructor() {
    this.client = new WittgensteinClient();
  }

  async connect() {
    await this.client.connect();
  }

  async disconnect() {
    await this.client.disconnect();
  }

  /**
   * Generate educational content for a concept at different levels
   */
  async generateLearningPath(concept: string, levels: string[] = ['beginner', 'intermediate', 'advanced']): Promise<Map<string, any>> {
    console.log(`\n📚 Generating learning path for: ${concept}`);
    
    const learningPath = new Map<string, any>();

    for (const level of levels) {
      console.log(`📖 Creating ${level} level content...`);
      
      const content = await this.createLevelContent(concept, level);
      learningPath.set(level, content);
    }

    return learningPath;
  }

  private async createLevelContent(concept: string, level: string): Promise<any> {
    const depthLimits = {
      'beginner': 3,
      'intermediate': 5,
      'advanced': 7
    };

    const styles = {
      'beginner': 'analytical' as const,
      'intermediate': 'analytical' as const,
      'advanced': 'exhaustive' as const
    };

    const thinkResult = await this.client.think({
      initial_proposition: `What is ${concept}?`,
      style: styles[level as keyof typeof styles] || 'analytical',
      depth_limit: depthLimits[level as keyof typeof depthLimits] || 4
    });

    if (thinkResult.isError) {
      const errorContent = Array.isArray(thinkResult.content) && isTextContent(thinkResult.content[0]) ? 
        thinkResult.content[0].text : 'Unknown error';
      return { error: errorContent };
    }

    const responseContent = Array.isArray(thinkResult.content) && isTextContent(thinkResult.content[0]) ? 
      thinkResult.content[0].text : '';
    const sessionId = this.extractSessionId(responseContent);
    if (!sessionId) {
      return { error: "Could not extract session ID" };
    }

    // Export as markdown for educational use
    const exportResult = await this.client.export({
      session_id: sessionId,
      format: "markdown",
      include_metadata: true
    });

    if (exportResult.isError) {
      return { error: "Export failed" };
    }

    const exportContent = Array.isArray(exportResult.content) && isTextContent(exportResult.content[0]) ? 
      exportResult.content[0].text : '';
    
    return {
      level,
      concept,
      content: exportContent,
      sessionId,
      interactive: level === 'advanced' // Advanced level gets interactive navigation
    };
  }

  async exportLearningPath(learningPath: Map<string, any>, outputDir: string): Promise<void> {
    await fs.mkdir(outputDir, { recursive: true });

    for (const [level, content] of Array.from(learningPath)) {
      if (!content.error) {
        const filename = path.join(outputDir, `${content.concept}-${level}.md`);
        await fs.writeFile(filename, content.content);
        console.log(`📄 Exported ${level} content to ${filename}`);
      }
    }
  }

  private extractSessionId(text: string): string | null {
    const match = text.match(/\*\*Session ID:\*\* ([a-f0-9-]{36})/);
    return match?.[1] ?? null;
  }
}

async function customIntegrationExample() {
  console.log("🚀 Starting Custom Integration Example");

  // 1. Build a philosophical knowledge base
  const knowledgeBase = new PhilosophicalKnowledgeBase();
  await knowledgeBase.connect();

  const philosophicalConcepts = [
    "consciousness",
    "free will", 
    "truth",
    "justice",
    "beauty",
    "knowledge"
  ];

  await knowledgeBase.buildKnowledgeBase(philosophicalConcepts);
  await knowledgeBase.exportKnowledgeBase("philosophical-knowledge-base.json");
  await knowledgeBase.disconnect();

  // 2. Create a philosophical chatbot
  const chatbot = new PhilosophicalChatbot(knowledgeBase);
  await chatbot.connect();

  const testQuestions = [
    "What is consciousness?",
    "What does truth mean?",
    "How can I be happy?", // This should trigger guidance to rephrase
    "What is the nature of justice?"
  ];

  console.log("\n🤖 Testing Philosophical Chatbot:");
  for (const question of testQuestions) {
    const response = await chatbot.processQuestion(question);
    console.log(`\nQ: ${question}`);
    console.log(`A: ${response.substring(0, 200)}...`);
  }

  await chatbot.disconnect();

  // 3. Generate educational content
  const educator = new EducationalContentGenerator();
  await educator.connect();

  const learningPath = await educator.generateLearningPath("artificial intelligence");
  await educator.exportLearningPath(learningPath, "./educational-content");

  await educator.disconnect();

  console.log("\n✅ Custom integration example completed successfully!");
  console.log("\nGenerated files:");
  console.log("- philosophical-knowledge-base.json");
  console.log("- educational-content/ directory with learning materials");
}

// Run the example
if (require.main === module) {
  customIntegrationExample().catch(console.error);
}

export { 
  PhilosophicalKnowledgeBase, 
  PhilosophicalChatbot, 
  EducationalContentGenerator,
  customIntegrationExample 
};