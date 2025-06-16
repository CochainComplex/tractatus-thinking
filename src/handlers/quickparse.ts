import {
  MCPToolResponse,
  QuickParseParams,
  WittgensteinError,
  ErrorCode,
  ParsedStructure,
} from '../types/index.js';
import { TractusEngine } from '../tractatus/engine.js';
import { SessionManager } from './session-manager.js';
import { getPrimaryBundlingAlert } from '../utils/bundling-detector.js';

/**
 * Handler for parsing natural language into atomic propositions.
 *
 * Reduces mechanical friction in proposition entry while maintaining
 * the philosophical requirement for atomic, well-structured thoughts.
 */
export class QuickParseHandler {
  private engine: TractusEngine;
  private sessionManager: SessionManager;

  constructor(sessionManager: SessionManager) {
    this.engine = new TractusEngine();
    this.sessionManager = sessionManager;
  }

  async handle(params: QuickParseParams): Promise<MCPToolResponse> {
    try {
      // 1. Validate parameters
      this.validateParameters(params);

      // 2. Parse natural language
      const contextObject = params.session_id
        ? {
            ...(this.sessionManager.getSession(params.session_id) && {
              existingTree: this.sessionManager.getSession(params.session_id)!,
            }),
            ...(params.parent_number && { parentNumber: params.parent_number }),
          }
        : undefined;

      const parseResult = this.engine.parseNaturalLanguage(
        params.natural_text,
        contextObject,
        params.parsing_strategy || 'auto'
      );

      // 3. If preview only, return parsed structure
      if (params.preview_only !== false) {
        const response = this.buildPreviewResponse(parseResult, params);
        return {
          content: [{ type: 'text', text: response }],
          isError: false,
        };
      }

      // 4. If auto_add and session provided, add to tree
      if (params.auto_add && params.session_id) {
        const addResult = await this.addParsedPropositions(
          params.session_id,
          parseResult,
          params.parent_number
        );
        const response = this.buildAddResponse(parseResult, addResult);
        return {
          content: [{ type: 'text', text: response }],
          isError: false,
        };
      }

      // 5. Default to preview
      const response = this.buildPreviewResponse(parseResult, params);
      return {
        content: [{ type: 'text', text: response }],
        isError: false,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  private validateParameters(params: QuickParseParams): void {
    if (!params.natural_text?.trim()) {
      throw new WittgensteinError(
        'natural_text is required and cannot be empty',
        ErrorCode.INVALID_INPUT
      );
    }

    if (params.auto_add && !params.session_id) {
      throw new WittgensteinError(
        'session_id is required when auto_add is true',
        ErrorCode.INVALID_INPUT
      );
    }
  }

  private buildPreviewResponse(parseResult: ParsedStructure, params: QuickParseParams): string {
    let response = `🔍 **Natural Language Parse Preview**

**Original Text**: "${parseResult.originalText}"
**Parse Method**: ${this.getMethodDescription(parseResult.parseMethod)}
**Atomicity Score**: ${(parseResult.atomicityScore * 100).toFixed(0)}%

## 📋 Parsed Propositions:

`;

    parseResult.propositions.forEach((prop, index) => {
      const indent = '  '.repeat(prop.level - 1);
      const confidence = `(${(prop.confidence * 100).toFixed(0)}%)`;

      response += `${indent}${prop.level}.${index + 1} "${prop.content}" ${confidence}\n`;

      if (prop.reasonsForSplit && prop.reasonsForSplit.length > 0) {
        response += `${indent}    💡 ${prop.reasonsForSplit[0]}\n`;
      }
    });

    // Add bundling analysis
    response += '\n## 🎯 Bundling Analysis:\n';
    let bundlingFound = false;
    parseResult.propositions.forEach((prop, index) => {
      const bundlingAlert = getPrimaryBundlingAlert(prop.content);
      if (bundlingAlert) {
        bundlingFound = true;
        response += `   ${prop.level}.${index + 1} ⚠️ ${bundlingAlert.suggestion}\n`;
      }
    });

    if (!bundlingFound) {
      response += '   ✅ No bundling patterns detected in parsed propositions\n';
    }

    // Add ambiguity warnings
    if (parseResult.ambiguityWarnings.length > 0) {
      response += '\n⚠️ **Ambiguity Warnings**:\n';
      parseResult.ambiguityWarnings.forEach(warning => {
        response += `- ${warning}\n`;
      });
    }

    // Add action guidance
    response += '\n## 🎯 Next Steps:\n';
    if (params.session_id) {
      response += '- Set `auto_add: true` to add these propositions to your session\n';
      response += '- Use `add` operation to add them individually with more control\n';
    } else {
      response += '- Start a session first, then use quickparse with `auto_add: true`\n';
    }

    if (parseResult.atomicityScore < 0.7) {
      response += '- Consider further manual decomposition for better atomicity\n';
    }

    return response;
  }

  private async addParsedPropositions(
    sessionId: string,
    parseResult: ParsedStructure,
    parentNumber?: string | null
  ): Promise<{
    addedCount: number;
    addedNumbers: string[];
    warnings: string[];
  }> {
    const tree = this.sessionManager.getSession(sessionId);
    if (!tree) {
      throw new WittgensteinError(`Session ${sessionId} not found`, ErrorCode.INVALID_INPUT);
    }

    const addedNumbers: string[] = [];
    const warnings: string[] = [];
    let addedCount = 0;

    // Add propositions in order, handling hierarchy
    for (const prop of parseResult.propositions) {
      try {
        // Determine parent for hierarchical propositions
        let actualParent = parentNumber;
        if (prop.level > 1 && addedNumbers.length > 0) {
          // Find appropriate parent based on level
          const parentIndex = addedNumbers.length - 1;
          if (parentIndex >= 0) {
            actualParent = addedNumbers[parentIndex];
          }
        }

        // Use existing engine method to add proposition
        const result = this.engine.addProposition(tree, prop.content, actualParent, {
          confidence: prop.confidence,
          isAtomic: false, // Let the engine determine atomicity
        });

        addedNumbers.push(result.number);
        addedCount++;

        // Collect any warnings
        if (result.warnings) {
          warnings.push(...result.warnings);
        }
      } catch (error) {
        warnings.push(
          `Failed to add proposition "${prop.content}": ${error instanceof Error ? error.message : String(error)}`
        );
      }
    }

    // Update session
    this.sessionManager.updateSession(sessionId, tree);

    return {
      addedCount,
      addedNumbers,
      warnings,
    };
  }

  private buildAddResponse(parseResult: ParsedStructure, addResult: any): string {
    let response = `✅ **QuickParse: Added ${addResult.addedCount} Propositions**

**Original Text**: "${parseResult.originalText}"
**Parse Method**: ${this.getMethodDescription(parseResult.parseMethod)}

## 📋 Added Propositions:

`;

    addResult.addedNumbers.forEach((number: string, index: number) => {
      const prop = parseResult.propositions[index];
      if (prop) {
        response += `${number}: "${prop.content}"\n`;
      }
    });

    if (addResult.warnings.length > 0) {
      response += '\n⚠️ **Warnings**:\n';
      addResult.warnings.forEach((warning: string) => {
        response += `- ${warning}\n`;
      });
    }

    response += '\n**Next**: Continue adding propositions or use `analyze` to review structure.';

    return response;
  }

  private getMethodDescription(method: ParsedStructure['parseMethod']): string {
    switch (method) {
      case 'conjunction_split':
        return 'Conjunction Splitting (identified "and" patterns)';
      case 'causal_hierarchy':
        return 'Causal Hierarchy (identified cause-effect relationships)';
      case 'definition_expansion':
        return 'Definition Expansion (identified definitional patterns)';
      case 'list_enumeration':
        return 'List Enumeration (identified enumeration patterns)';
      default:
        return 'Unknown method';
    }
  }

  private handleError(error: unknown): MCPToolResponse {
    const errorMessage =
      error instanceof WittgensteinError
        ? `${error.message} (Code: ${error.code})`
        : `QuickParse error: ${error instanceof Error ? error.message : String(error)}`;

    return {
      content: [{ type: 'text', text: `Error: ${errorMessage}` }],
      isError: true,
    };
  }
}
