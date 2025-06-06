/**
 * Advanced Analysis Example - Collaborative Thinking Assistant Pattern
 * 
 * This example demonstrates sophisticated collaborative philosophical analysis:
 * 1. Comparative analysis across multiple styles (built collaboratively)
 * 2. Deep exploration and iterative proposition building
 * 3. Systematic multi-concept analysis workflows
 * 4. Advanced navigation patterns
 * 5. Handling silence boundaries and logical constraints
 * 
 * IMPORTANT: This demonstrates the thinking assistant pattern where you and the
 * system work together - you provide philosophical insights, the system provides
 * structure, validation, and Tractatus numbering.
 */

import { WittgensteinClient, isTextContent } from './basic-usage.js';

interface CollaborativeAnalysis {
  sessionId: string;
  topic: string;
  style: string;
  propositionCount: number;
  maxDepth: number;
  silenceBoundaries: string[];
  buildingSteps: string[];
}

class AdvancedCollaborativeAnalyzer {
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
   * Builds multiple collaborative analyses with different philosophical approaches
   */
  async comparativeCollaborativeAnalysis(concept: string): Promise<CollaborativeAnalysis[]> {
    const approaches = [
      { 
        style: 'analytical' as const, 
        propositions: [
          `${concept} has essential definitional components`,
          `${concept} can be distinguished from related concepts`,
          `${concept} exists within logical relationships`
        ]
      },
      { 
        style: 'exhaustive' as const, 
        propositions: [
          `${concept} manifests in multiple contexts`,
          `${concept} has historical development`,
          `${concept} relates to empirical phenomena`,
          `${concept} has practical implications`,
          `${concept} raises metaphysical questions`
        ]
      },
      { 
        style: 'creative' as const, 
        propositions: [
          `${concept} reveals unexpected connections`,
          `${concept} challenges conventional understanding`
        ]
      }
    ];

    const results: CollaborativeAnalysis[] = [];

    console.log(`\n🔍 Starting comparative collaborative analysis of: "${concept}"`);

    for (const approach of approaches) {
      console.log(`\n📊 Building ${approach.style} analysis collaboratively...`);
      
      try {
        // Initialize session
        const thinkResult = await this.client.think({
          initial_proposition: `What is ${concept}?`,
          style: approach.style,
          depth_limit: 6
        });

        if (thinkResult.isError) {
          console.log(`❌ Failed to initialize ${approach.style} session`);
          continue;
        }

        const sessionId = this.extractSessionId(thinkResult);
        if (!sessionId) {
          console.log(`❌ Could not extract session ID for ${approach.style}`);
          continue;
        }

        // Build analysis collaboratively
        const buildingSteps: string[] = [];
        const analysis = await this.buildCollaborativeAnalysis(
          sessionId, 
          approach.propositions, 
          buildingSteps
        );

        if (analysis) {
          results.push({
            sessionId,
            topic: concept,
            style: approach.style,
            propositionCount: analysis.propositionCount,
            maxDepth: analysis.maxDepth,
            silenceBoundaries: analysis.silenceBoundaries,
            buildingSteps
          });

          console.log(`✅ ${approach.style} analysis complete: ${analysis.propositionCount} propositions, depth ${analysis.maxDepth}`);
        }

      } catch (error) {
        console.log(`❌ Error in ${approach.style} analysis:`, error);
      }
    }

    return results;
  }

  /**
   * Collaboratively builds a philosophical analysis step by step
   */
  private async buildCollaborativeAnalysis(
    sessionId: string, 
    propositions: string[], 
    buildingSteps: string[]
  ): Promise<{ propositionCount: number; maxDepth: number; silenceBoundaries: string[] } | null> {
    const silenceBoundaries: string[] = [];
    let propositionCount = 0;

    try {
      // Add root proposition
      console.log("   ➕ Adding root proposition...");
      const rootResult = await this.client.addProposition({
        session_id: sessionId,
        content: propositions[0]
      });

      if (rootResult.isError) {
        console.log("   ❌ Failed to add root proposition");
        return null;
      }

      propositionCount++;
      buildingSteps.push(`Root: ${propositions[0]}`);
      
      // Check for silence boundary warnings
      const rootContent = Array.isArray(rootResult.content) && isTextContent(rootResult.content[0]) ? 
        rootResult.content[0].text : '';
      if (rootContent.includes('silence boundary')) {
        const boundaryMatch = rootContent.match(/silence boundary: (.+)/);
        if (boundaryMatch) {
          silenceBoundaries.push(boundaryMatch[1]);
        }
      }

      // Add child propositions
      for (let i = 1; i < propositions.length; i++) {
        console.log(`   ➕ Adding child proposition 1.${i}...`);
        const childResult = await this.client.addProposition({
          session_id: sessionId,
          content: propositions[i],
          parent_number: "1"
        });

        if (!childResult.isError) {
          propositionCount++;
          buildingSteps.push(`1.${i}: ${propositions[i]}`);
          
          // Check for silence boundaries
          const childContent = Array.isArray(childResult.content) && isTextContent(childResult.content[0]) ? 
            childResult.content[0].text : '';
          if (childContent.includes('silence boundary')) {
            const boundaryMatch = childContent.match(/silence boundary: (.+)/);
            if (boundaryMatch) {
              silenceBoundaries.push(boundaryMatch[1]);
            }
          }
        }
      }

      // Add some deeper propositions for first few children
      const maxDeeper = Math.min(2, propositions.length - 1);
      for (let i = 1; i <= maxDeeper; i++) {
        console.log(`   ➕ Adding deeper proposition 1.${i}.1...`);
        const deeperContent = this.generateDeeperProposition(propositions[i]);
        
        const deeperResult = await this.client.addProposition({
          session_id: sessionId,
          content: deeperContent,
          parent_number: `1.${i}`
        });

        if (!deeperResult.isError) {
          propositionCount++;
          buildingSteps.push(`1.${i}.1: ${deeperContent}`);
        }
      }

      // Export to get final depth
      const exportResult = await this.client.export({
        session_id: sessionId,
        format: "json"
      });

      let maxDepth = 1;
      if (!exportResult.isError) {
        const exportContent = Array.isArray(exportResult.content) && isTextContent(exportResult.content[0]) ? 
          exportResult.content[0].text : '';
        const jsonMatch = exportContent.match(/```json\n([\s\S]*?)\n```/);
        if (jsonMatch) {
          const analysisData = JSON.parse(jsonMatch[1]);
          maxDepth = analysisData.metadata?.maxDepth || 1;
        }
      }

      return { propositionCount, maxDepth, silenceBoundaries };

    } catch (error) {
      console.log("   ❌ Error during collaborative building:", error);
      return null;
    }
  }

  /**
   * Performs systematic exploration of a collaborative analysis
   */
  async systematicExploration(sessionId: string): Promise<Map<string, any>> {
    const explorationMap = new Map<string, any>();
    
    console.log(`\n🗺️ Systematic exploration of collaborative analysis`);

    try {
      // Start at root and systematically explore
      const rootResult = await this.client.navigate({
        session_id: sessionId,
        target: "root"
      });

      if (rootResult.isError) {
        throw new Error("Failed to navigate to root");
      }

      // Parse root information
      const rootContent = Array.isArray(rootResult.content) && isTextContent(rootResult.content[0]) ? 
        rootResult.content[0].text : '';
      const rootInfo = this.parseNavigationInfo(rootContent);
      explorationMap.set("1", rootInfo);

      console.log(`   📍 Root (1): ${rootInfo.content?.substring(0, 50)}...`);

      // Explore children systematically
      if (rootInfo.children && rootInfo.children.length > 0) {
        for (let i = 0; i < rootInfo.children.length; i++) {
          const childNumber = rootInfo.children[i];
          console.log(`   📍 Exploring ${childNumber}...`);
          
          const childResult = await this.client.navigate({
            session_id: sessionId,
            target: childNumber
          });

          if (!childResult.isError) {
            const childContent = Array.isArray(childResult.content) && isTextContent(childResult.content[0]) ? 
              childResult.content[0].text : '';
            const childInfo = this.parseNavigationInfo(childContent);
            explorationMap.set(childNumber, childInfo);

            // Explore grandchildren if any
            if (childInfo.children && childInfo.children.length > 0) {
              for (const grandchildNumber of childInfo.children) {
                console.log(`     📍 Exploring ${grandchildNumber}...`);
                
                const grandchildResult = await this.client.navigate({
                  session_id: sessionId,
                  target: grandchildNumber
                });

                if (!grandchildResult.isError) {
                  const grandchildContent = Array.isArray(grandchildResult.content) && isTextContent(grandchildResult.content[0]) ? 
                    grandchildResult.content[0].text : '';
                  const grandchildInfo = this.parseNavigationInfo(grandchildContent);
                  explorationMap.set(grandchildNumber, grandchildInfo);
                }
              }
            }
          }
        }
      }

      console.log(`✅ Systematic exploration complete: ${explorationMap.size} propositions explored`);

    } catch (error) {
      console.log(`❌ Error during systematic exploration:`, error);
    }

    return explorationMap;
  }

  /**
   * Analyzes the collaborative building patterns
   */
  analyzeCollaborativePatterns(analyses: CollaborativeAnalysis[]): any {
    console.log(`\n📊 Analyzing collaborative patterns across ${analyses.length} analyses`);

    const patterns = {
      styleComparison: analyses.map(a => ({
        style: a.style,
        propositionCount: a.propositionCount,
        maxDepth: a.maxDepth,
        buildingSteps: a.buildingSteps.length,
        silenceBoundaries: a.silenceBoundaries.length
      })),
      totalPropositions: analyses.reduce((sum, a) => sum + a.propositionCount, 0),
      averageDepth: analyses.reduce((sum, a) => sum + a.maxDepth, 0) / analyses.length,
      silenceBoundaryFrequency: analyses.filter(a => a.silenceBoundaries.length > 0).length,
      mostDetailed: analyses.reduce((prev, current) => 
        current.propositionCount > prev.propositionCount ? current : prev
      ),
      buildingEfficiency: analyses.map(a => ({
        style: a.style,
        propositionsPerStep: a.propositionCount / a.buildingSteps.length
      }))
    };

    console.log(`   📈 Pattern Analysis Results:`);
    console.log(`      • Total propositions across analyses: ${patterns.totalPropositions}`);
    console.log(`      • Average depth: ${patterns.averageDepth.toFixed(2)}`);
    console.log(`      • Silence boundaries encountered: ${patterns.silenceBoundaryFrequency}/${analyses.length} analyses`);
    console.log(`      • Most detailed approach: ${patterns.mostDetailed.style} (${patterns.mostDetailed.propositionCount} propositions)`);

    return patterns;
  }

  /**
   * Demonstrates advanced collaborative workflow with iterative refinement
   */
  async iterativeRefinementWorkflow(concept: string): Promise<string> {
    console.log(`\n🔄 Starting iterative refinement workflow for: ${concept}`);

    // Phase 1: Initial exploration
    const initialResult = await this.client.think({
      initial_proposition: `What is ${concept}?`,
      style: "analytical"
    });

    const sessionId = this.extractSessionId(initialResult);
    if (!sessionId) {
      throw new Error("Could not initialize session");
    }

    // Phase 2: Build initial structure
    console.log("   📚 Phase 1: Building initial structure...");
    await this.client.addProposition({
      session_id: sessionId,
      content: `${concept} requires careful philosophical analysis`
    });

    // Phase 3: Add multiple perspectives
    console.log("   🔍 Phase 2: Adding multiple perspectives...");
    const perspectives = [
      `${concept} from an ontological perspective`,
      `${concept} from an epistemological perspective`,
      `${concept} from a phenomenological perspective`
    ];

    for (let i = 0; i < perspectives.length; i++) {
      await this.client.addProposition({
        session_id: sessionId,
        content: perspectives[i],
        parent_number: "1"
      });
    }

    // Phase 4: Deepen each perspective
    console.log("   🌊 Phase 3: Deepening each perspective...");
    for (let i = 1; i <= perspectives.length; i++) {
      const deeperContent = `${perspectives[i-1]} reveals specific characteristics`;
      await this.client.addProposition({
        session_id: sessionId,
        content: deeperContent,
        parent_number: `1.${i}`
      });
    }

    // Phase 5: Export final result
    console.log("   📤 Phase 4: Exporting refined analysis...");
    const exportResult = await this.client.export({
      session_id: sessionId,
      format: "markdown",
      include_metadata: true
    });

    if (exportResult.isError) {
      throw new Error("Failed to export refined analysis");
    }

    const exportContent = Array.isArray(exportResult.content) && isTextContent(exportResult.content[0]) ? 
      exportResult.content[0].text : '';

    console.log("   ✅ Iterative refinement complete");
    return exportContent;
  }

  // Helper methods
  private extractSessionId(result: any): string | null {
    if (result.isError) return null;
    const content = Array.isArray(result.content) && isTextContent(result.content[0]) ? 
      result.content[0].text : '';
    const match = content.match(/\*\*Session ID:\*\* ([a-f0-9-]{36})/);
    return match?.[1] ?? null;
  }

  private parseNavigationInfo(content: string): any {
    const info: any = {};
    
    // Extract current position
    const positionMatch = content.match(/Current Position: (.+)/);
    if (positionMatch) {
      info.position = positionMatch[1];
    }

    // Extract proposition content
    const contentMatch = content.match(/\*\*Proposition:\*\* (.+)/);
    if (contentMatch) {
      info.content = contentMatch[1];
    }

    // Extract children
    const childrenMatch = content.match(/Down to children:\*\*\s*(.+)/);
    if (childrenMatch) {
      info.children = childrenMatch[1].split(',').map(s => s.trim()).filter(s => s);
    } else {
      info.children = [];
    }

    return info;
  }

  private generateDeeperProposition(parentContent: string): string {
    // Generate contextual deeper propositions
    if (parentContent.includes('definitional')) {
      return 'Definitions must capture essential rather than accidental properties';
    } else if (parentContent.includes('historical')) {
      return 'Historical development reveals conceptual evolution';
    } else if (parentContent.includes('empirical')) {
      return 'Empirical phenomena require theoretical interpretation';
    } else if (parentContent.includes('practical')) {
      return 'Practical implications affect conceptual understanding';
    } else if (parentContent.includes('unexpected')) {
      return 'Unexpected connections reveal hidden logical structures';
    } else {
      return 'This aspect requires further philosophical investigation';
    }
  }
}

async function advancedAnalysisExample() {
  const analyzer = new AdvancedCollaborativeAnalyzer();

  try {
    await analyzer.connect();
    console.log("✓ Connected to Wittgenstein MCP Server");

    // 1. Comparative collaborative analysis
    const comparativeResults = await analyzer.comparativeCollaborativeAnalysis("consciousness");
    
    if (comparativeResults.length > 0) {
      console.log(`\n📈 Comparative Collaborative Analysis Results:`);
      console.log(`   - Analyses completed: ${comparativeResults.length}/3`);
      
      // Analyze collaborative patterns
      const patterns = analyzer.analyzeCollaborativePatterns(comparativeResults);
      
      // Systematic exploration of the most detailed analysis
      const mostDetailed = patterns.mostDetailed;
      console.log(`\n🔬 Systematic exploration of ${mostDetailed.style} analysis...`);
      const explorationMap = await analyzer.systematicExploration(mostDetailed.sessionId);
      console.log(`   - Systematically explored ${explorationMap.size} propositions`);
    }

    // 2. Iterative refinement workflow
    const refinedAnalysis = await analyzer.iterativeRefinementWorkflow("artificial intelligence");
    console.log(`\n🔄 Iterative Refinement Complete:`);
    console.log(`   - Analysis length: ${refinedAnalysis.length} characters`);
    console.log(`   - Demonstrates collaborative building across multiple phases`);

    console.log("\n✅ Advanced collaborative analysis completed successfully!");
    console.log("\n🎯 Advanced Patterns Demonstrated:");
    console.log("   • Comparative analysis with different philosophical styles");
    console.log("   • Systematic exploration of collaborative structures");
    console.log("   • Iterative refinement through multiple phases");
    console.log("   • Pattern analysis across multiple approaches");
    console.log("   • You provide insights, system provides logical structure");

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

export { AdvancedCollaborativeAnalyzer, advancedAnalysisExample };