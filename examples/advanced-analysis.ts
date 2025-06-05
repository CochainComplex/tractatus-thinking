/**
 * Advanced Analysis Example
 * 
 * This example demonstrates sophisticated philosophical analysis patterns:
 * 1. Comparative analysis across multiple styles
 * 2. Deep navigation and exploration
 * 3. Building on previous analyses
 * 4. Handling silence boundaries
 * 5. Data processing and comparison
 */

import { WittgensteinClient, isTextContent } from './basic-usage.js';

interface AnalysisResult {
  sessionId: string;
  style: string;
  propositions: any[];
  metadata: any;
  silenceBoundaries: boolean;
}

class AdvancedWittgensteinAnalyzer {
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
   * Performs comparative analysis using different styles
   */
  async comparativeAnalysis(concept: string): Promise<AnalysisResult[]> {
    const styles: Array<'analytical' | 'exhaustive' | 'creative'> = ['analytical', 'exhaustive', 'creative'];
    const results: AnalysisResult[] = [];

    console.log(`\n🔍 Starting comparative analysis of: "${concept}"`);

    for (const style of styles) {
      console.log(`\n📊 Analyzing with ${style} style...`);
      
      try {
        // Start analysis
        const thinkResult = await this.client.think({
          initial_proposition: concept,
          style: style,
          depth_limit: 6
        });

        if (thinkResult.isError) {
          const errorContent = Array.isArray(thinkResult.content) && isTextContent(thinkResult.content[0]) ? 
            thinkResult.content[0].text : 'Unknown error';
          console.log(`❌ ${style} analysis failed: ${errorContent}`);
          continue;
        }

        // Extract session ID
        const responseContent = Array.isArray(thinkResult.content) && isTextContent(thinkResult.content[0]) ? 
          thinkResult.content[0].text : '';
        const sessionId = this.extractSessionId(responseContent);
        if (!sessionId) {
          console.log(`❌ Could not extract session ID for ${style} analysis`);
          continue;
        }

        // Export as JSON for processing
        const exportResult = await this.client.export({
          session_id: sessionId,
          format: "json",
          include_metadata: true
        });

        if (exportResult.isError) {
          console.log(`❌ Export failed for ${style} analysis`);
          continue;
        }

        // Parse JSON export
        const exportContent = Array.isArray(exportResult.content) && isTextContent(exportResult.content[0]) ? 
          exportResult.content[0].text : '';
        const jsonMatch = exportContent.match(/```json\n([\s\S]*?)\n```/);
        if (!jsonMatch) {
          console.log(`❌ Could not parse JSON for ${style} analysis`);
          continue;
        }

        const analysisData = JSON.parse(jsonMatch[1]);
        const silenceBoundaries = responseContent.includes('SILENCE BOUNDARY');

        results.push({
          sessionId,
          style,
          propositions: analysisData.propositions,
          metadata: analysisData.metadata,
          silenceBoundaries
        });

        console.log(`✅ ${style} analysis complete: ${analysisData.propositions.length} propositions`);

      } catch (error) {
        console.log(`❌ Error in ${style} analysis:`, error);
      }
    }

    return results;
  }

  /**
   * Performs deep exploration of a specific proposition tree
   */
  async deepExploration(sessionId: string): Promise<Map<string, any>> {
    const exploredPropositions = new Map<string, any>();
    
    console.log(`\n🗺️ Starting deep exploration of session ${sessionId}`);

    try {
      // Start at root
      const rootResult = await this.client.navigate({
        session_id: sessionId,
        target: "root"
      });

      if (rootResult.isError) {
        const errorContent = Array.isArray(rootResult.content) && isTextContent(rootResult.content[0]) ? 
          rootResult.content[0].text : 'Unknown error';
        throw new Error(`Failed to navigate to root: ${errorContent}`);
      }

      // Extract current proposition info
      const rootContent = Array.isArray(rootResult.content) && isTextContent(rootResult.content[0]) ? 
        rootResult.content[0].text : '';
      const rootInfo = this.parseNavigationResult(rootContent);
      exploredPropositions.set("1", rootInfo);

      // Systematically explore all propositions
      const toExplore = ["1"];
      const visited = new Set<string>();

      while (toExplore.length > 0) {
        const current = toExplore.shift()!;
        if (visited.has(current)) continue;

        console.log(`🧭 Exploring proposition ${current}`);

        // Navigate to current proposition
        const navResult = await this.client.navigate({
          session_id: sessionId,
          target: current
        });

        if (!navResult.isError) {
          const navContent = Array.isArray(navResult.content) && isTextContent(navResult.content[0]) ? 
            navResult.content[0].text : '';
          const propInfo = this.parseNavigationResult(navContent);
          exploredPropositions.set(current, propInfo);
          visited.add(current);

          // Add children to exploration queue
          if (propInfo.children && propInfo.children.length > 0) {
            toExplore.push(...propInfo.children);
          }
        }

        // Small delay to avoid overwhelming the server
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      console.log(`✅ Deep exploration complete: ${exploredPropositions.size} propositions explored`);

    } catch (error) {
      console.log(`❌ Error during deep exploration:`, error);
    }

    return exploredPropositions;
  }

  /**
   * Analyzes related concepts and finds connections
   */
  async conceptualMapping(concepts: string[]): Promise<Map<string, AnalysisResult>> {
    const conceptMap = new Map<string, AnalysisResult>();

    console.log(`\n🌐 Starting conceptual mapping of ${concepts.length} concepts`);

    for (const concept of concepts) {
      console.log(`\n🎯 Analyzing: "${concept}"`);

      try {
        const thinkResult = await this.client.think({
          initial_proposition: `What is ${concept}?`,
          style: "analytical",
          depth_limit: 5
        });

        if (thinkResult.isError) {
          const errorContent = Array.isArray(thinkResult.content) && isTextContent(thinkResult.content[0]) ? 
            thinkResult.content[0].text : 'Unknown error';
          console.log(`❌ Failed to analyze "${concept}": ${errorContent}`);
          continue;
        }

        const responseContent = Array.isArray(thinkResult.content) && isTextContent(thinkResult.content[0]) ? 
          thinkResult.content[0].text : '';
        const sessionId = this.extractSessionId(responseContent);
        if (!sessionId) {
          console.log(`❌ Could not extract session ID for "${concept}"`);
          continue;
        }

        // Export for analysis
        const exportResult = await this.client.export({
          session_id: sessionId,
          format: "json",
          include_metadata: true
        });

        if (!exportResult.isError) {
          const exportContent = Array.isArray(exportResult.content) && isTextContent(exportResult.content[0]) ? 
            exportResult.content[0].text : '';
          const jsonMatch = exportContent.match(/```json\n([\s\S]*?)\n```/);
          if (jsonMatch) {
            const analysisData = JSON.parse(jsonMatch[1]);
            const silenceBoundaries = responseContent.includes('SILENCE BOUNDARY');

            conceptMap.set(concept, {
              sessionId,
              style: "analytical",
              propositions: analysisData.propositions,
              metadata: analysisData.metadata,
              silenceBoundaries
            });

            console.log(`✅ "${concept}" analyzed: ${analysisData.propositions.length} propositions`);
          }
        }

      } catch (error) {
        console.log(`❌ Error analyzing "${concept}":`, error);
      }
    }

    return conceptMap;
  }

  /**
   * Finds common themes across different analyses
   */
  findCommonThemes(results: AnalysisResult[]): any {
    console.log(`\n🔍 Finding common themes across ${results.length} analyses`);

    const allPropositions = results.flatMap(r => r.propositions);
    const themes = {
      commonWords: this.findCommonWords(allPropositions),
      structuralPatterns: this.findStructuralPatterns(results),
      silenceBoundaryFrequency: results.filter(r => r.silenceBoundaries).length,
      averageDepth: results.reduce((sum, r) => sum + r.metadata.maxDepth, 0) / results.length,
      totalPropositions: results.reduce((sum, r) => sum + r.metadata.totalPropositions, 0)
    };

    console.log(`📊 Common themes analysis:`);
    console.log(`   - Silence boundaries hit: ${themes.silenceBoundaryFrequency}/${results.length} analyses`);
    console.log(`   - Average depth: ${themes.averageDepth.toFixed(2)}`);
    console.log(`   - Total propositions: ${themes.totalPropositions}`);

    return themes;
  }

  // Helper methods
  private extractSessionId(text: string): string | null {
    const match = text.match(/\*\*Session ID:\*\* ([a-f0-9-]{36})/);
    return match?.[1] ?? null;
  }

  private parseNavigationResult(text: string): any {
    // Extract proposition info from navigation result
    const info: any = {};
    
    // Extract current position
    const positionMatch = text.match(/Current Position: (.+)/);
    if (positionMatch?.[1]) {
      info.position = positionMatch[1];
    }

    // Extract children if mentioned
    const childrenMatch = text.match(/Down to children:\*\*\s*(.*)/);
    if (childrenMatch?.[1]) {
      info.children = childrenMatch[1].split(',').map((s: string) => s.trim());
    } else {
      info.children = [];
    }

    return info;
  }

  private findCommonWords(propositions: any[]): string[] {
    const words = new Map<string, number>();
    
    propositions.forEach(prop => {
      const text = prop.content.toLowerCase();
      const propWords = text.match(/\b\w+\b/g) || [];
      
      propWords.forEach(word => {
        if (word.length > 3) { // Filter out small words
          words.set(word, (words.get(word) || 0) + 1);
        }
      });
    });

    return Array.from(words.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([word]) => word);
  }

  private findStructuralPatterns(results: AnalysisResult[]): any {
    return {
      avgPropositionsPerLevel: results.map(r => {
        const levels = new Map<number, number>();
        r.propositions.forEach(prop => {
          levels.set(prop.level, (levels.get(prop.level) || 0) + 1);
        });
        return Object.fromEntries(levels);
      }),
      maxDepths: results.map(r => r.metadata.maxDepth),
      styles: results.map(r => r.style)
    };
  }
}

async function advancedAnalysisExample() {
  const analyzer = new AdvancedWittgensteinAnalyzer();

  try {
    await analyzer.connect();
    console.log("✓ Connected to Wittgenstein MCP Server");

    // 1. Comparative analysis of consciousness
    const comparativeResults = await analyzer.comparativeAnalysis("What is consciousness?");
    
    if (comparativeResults.length > 0) {
      console.log(`\n📈 Comparative Analysis Results:`);
      console.log(`   - Analyses completed: ${comparativeResults.length}/3`);
      
      // Find common themes
      analyzer.findCommonThemes(comparativeResults);
      
      // Deep exploration of the most comprehensive analysis
      const mostComprehensive = comparativeResults.reduce((prev, current) => 
        current.propositions.length > prev.propositions.length ? current : prev
      );
      
      console.log(`\n🔬 Deep exploration of ${mostComprehensive.style} analysis...`);
      const explorationMap = await analyzer.deepExploration(mostComprehensive.sessionId);
      console.log(`   - Explored ${explorationMap.size} propositions in detail`);
    }

    // 2. Conceptual mapping of related concepts
    const relatedConcepts = ["intelligence", "awareness", "perception", "cognition"];
    const conceptMap = await analyzer.conceptualMapping(relatedConcepts);
    
    console.log(`\n🗺️ Conceptual Mapping Results:`);
    console.log(`   - Successfully mapped: ${conceptMap.size}/${relatedConcepts.length} concepts`);

    // 3. Cross-concept analysis
    if (conceptMap.size > 1) {
      const conceptResults = Array.from(conceptMap.values());
      analyzer.findCommonThemes(conceptResults);
      console.log(`   - Cross-concept themes identified`);
    }

    console.log("\n✅ Advanced analysis example completed successfully!");

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await analyzer.disconnect();
  }
}

// Run the example
if (require.main === module) {
  advancedAnalysisExample().catch(console.error);
}

export { AdvancedWittgensteinAnalyzer, advancedAnalysisExample };