import {
  MCPToolResponse,
  HypothesisTest,
  WittgensteinError,
  ErrorCode,
  PropositionStatus,
} from '../types/index.js';
import { SessionManager } from './session-manager.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Handler for hypothesis testing operations in enhanced Tractatus thinking.
 * Allows propositions to be treated as hypotheses that can be tested
 * and validated through logical analysis.
 */
export class HypothesisTestHandler {
  constructor(private sessionManager: SessionManager) {}

  /**
   * Create a hypothesis test for a proposition.
   */
  async createTest(params: {
    session_id: string;
    proposition_number: string;
    test_conditions: string[];
    validation_criteria: string[];
  }): Promise<MCPToolResponse> {
    const result = this.doCreateTest(params);
    return result;
  }

  // eslint-disable-next-line max-lines-per-function
  private doCreateTest(params: {
    session_id: string;
    proposition_number: string;
    test_conditions: string[];
    validation_criteria: string[];
  }): MCPToolResponse {
    const tree = this.sessionManager.getSession(params.session_id);
    if (!tree) {
      throw new WittgensteinError(
        `Session ${params.session_id} not found`,
        ErrorCode.INVALID_INPUT
      );
    }

    const proposition = tree.propositions.get(params.proposition_number);
    if (!proposition) {
      throw new WittgensteinError(
        `Proposition ${params.proposition_number} not found`,
        ErrorCode.PROPOSITION_NOT_FOUND
      );
    }

    // Initialize hypothesis tests map if not exists
    if (!tree.hypothesisTests) {
      tree.hypothesisTests = new Map();
    }

    // Create the test
    const test: HypothesisTest = {
      id: uuidv4(),
      propositionNumber: params.proposition_number,
      hypothesis: proposition.content,
      testConditions: params.test_conditions,
      validationCriteria: params.validation_criteria,
      status: 'pending',
      created: new Date(),
    };

    // Add to tree
    if (!tree.hypothesisTests.has(params.proposition_number)) {
      tree.hypothesisTests.set(params.proposition_number, []);
    }
    tree.hypothesisTests.get(params.proposition_number)!.push(test);

    // Update proposition status to hypothesis
    proposition.metadata.status = 'hypothesis' as PropositionStatus;

    // Store original formulation if not already stored
    if (!proposition.metadata.hypothesisData) {
      proposition.metadata.hypothesisData = {
        originalFormulation: proposition.content,
        testConditions: params.test_conditions,
        validationCriteria: params.validation_criteria,
      };
    }

    return {
      content: [
        {
          type: 'text',
          text: `## [HYPOTHESIS] Test Created

**Proposition ${params.proposition_number}**: "${proposition.content}"

### Test Configuration
**Test ID**: ${test.id}
**Status**: Pending

### Test Conditions (${params.test_conditions.length})
${params.test_conditions.map((c, i) => `${i + 1}. ${c}`).join('\n')}

### Validation Criteria (${params.validation_criteria.length})
${params.validation_criteria.map((c, i) => `${i + 1}. ${c}`).join('\n')}

### Next Steps
1. Run the test with specific evidence for each condition
2. Evaluate against validation criteria
3. Update proposition status based on results

Use the 'run_test' operation to execute this test.`,
        },
      ],
      isError: false,
    };
  }

  /**
   * Run a hypothesis test with evidence.
   */
  async runTest(params: {
    session_id: string;
    test_id: string;
    evidence: Array<{
      condition: string;
      outcome: 'passed' | 'failed' | 'inconclusive';
      evidence?: string;
    }>;
  }): Promise<MCPToolResponse> {
    const result = this.doRunTest(params);
    return result;
  }

  // eslint-disable-next-line max-lines-per-function
  private doRunTest(params: {
    session_id: string;
    test_id: string;
    evidence: Array<{
      condition: string;
      outcome: 'passed' | 'failed' | 'inconclusive';
      evidence?: string;
    }>;
  }): MCPToolResponse {
    const tree = this.sessionManager.getSession(params.session_id);
    if (!tree) {
      throw new WittgensteinError(
        `Session ${params.session_id} not found`,
        ErrorCode.INVALID_INPUT
      );
    }

    // Find the test
    let test: HypothesisTest | undefined;
    let propNumber: string | undefined;

    for (const [prop, tests] of tree.hypothesisTests ?? new Map()) {
      const found = tests.find((t: HypothesisTest) => t.id === params.test_id);
      if (found) {
        test = found;
        propNumber = prop;
        break;
      }
    }

    if (!test || !propNumber) {
      throw new WittgensteinError(`Test ${params.test_id} not found`, ErrorCode.INVALID_INPUT);
    }

    const proposition = tree.propositions.get(propNumber);
    if (!proposition) {
      throw new WittgensteinError(
        `Proposition ${propNumber} not found`,
        ErrorCode.PROPOSITION_NOT_FOUND
      );
    }

    // Update test with results
    test.status = 'testing';
    test.results = params.evidence.map(e => ({
      ...e,
      timestamp: new Date(),
    }));

    // Evaluate overall outcome
    const failedCount = params.evidence.filter(e => e.outcome === 'failed').length;
    const passedCount = params.evidence.filter(e => e.outcome === 'passed').length;
    const inconclusiveCount = params.evidence.filter(e => e.outcome === 'inconclusive').length;

    // Determine overall status
    if (failedCount > 0) {
      test.status = 'failed';
      proposition.metadata.status = 'rejected' as PropositionStatus;
    } else if (inconclusiveCount > passedCount) {
      test.status = 'inconclusive';
      proposition.metadata.status = 'exploring' as PropositionStatus;
    } else if (passedCount === test.testConditions.length) {
      test.status = 'passed';
      proposition.metadata.status = 'established' as PropositionStatus;
    } else {
      test.status = 'inconclusive';
      proposition.metadata.status = 'provisional' as PropositionStatus;
    }

    test.completed = new Date();

    // Update proposition's hypothesis data
    if (proposition.metadata.hypothesisData) {
      proposition.metadata.hypothesisData.testResults = params.evidence.map(e => {
        const result: {
          condition: string;
          result: 'passed' | 'failed' | 'inconclusive';
          evidence?: string;
        } = {
          condition: e.condition,
          result: e.outcome,
        };
        if (e.evidence !== undefined) {
          result.evidence = e.evidence;
        }
        return result;
      });
    }

    return {
      content: [
        {
          type: 'text',
          text: `## [HYPOTHESIS] Test Results

**Test ID**: ${test.id}
**Proposition ${propNumber}**: "${proposition.content}"
**Overall Status**: ${test.status.toUpperCase()} ${this.getStatusEmoji(test.status)}

### Test Results
${params.evidence
  .map(
    (e, i) =>
      `${i + 1}. **Condition**: ${e.condition}
   **Outcome**: ${e.outcome} ${this.getOutcomeEmoji(e.outcome)}
   ${e.evidence ? `**Evidence**: ${e.evidence}` : ''}
`
  )
  .join('\n')}

### Summary
- [SUCCESS] Passed: ${passedCount}/${test.testConditions.length}
- [ERROR] Failed: ${failedCount}/${test.testConditions.length}
- [WARNING] Inconclusive: ${inconclusiveCount}/${test.testConditions.length}

### Proposition Status Updated
**New Status**: ${proposition.metadata.status}
${this.getStatusGuidance(proposition.metadata.status as PropositionStatus)}`,
        },
      ],
      isError: false,
    };
  }

  /**
   * Get all hypothesis tests for a session.
   */
  async listTests(params: {
    session_id: string;
    status_filter?: 'pending' | 'testing' | 'passed' | 'failed' | 'inconclusive';
  }): Promise<MCPToolResponse> {
    const tree = this.sessionManager.getSession(params.session_id);
    if (!tree) {
      throw new WittgensteinError(
        `Session ${params.session_id} not found`,
        ErrorCode.INVALID_INPUT
      );
    }

    const allTests: Array<{ prop: string; test: HypothesisTest }> = [];

    for (const [prop, tests] of tree.hypothesisTests ?? new Map()) {
      for (const test of tests) {
        if (!params.status_filter || test.status === params.status_filter) {
          allTests.push({ prop, test });
        }
      }
    }

    if (allTests.length === 0) {
      return {
        content: [
          {
            type: 'text',
            text: params.status_filter
              ? `No ${params.status_filter} hypothesis tests found.`
              : 'No hypothesis tests defined yet.\n\nUse "create_test" to add hypothesis tests for propositions.',
          },
        ],
        isError: false,
      };
    }

    const groupedByStatus = allTests.reduce(
      (acc, { prop, test }) => {
        if (!acc[test.status]) acc[test.status] = [];
        acc[test.status]!.push({ prop, test });
        return acc;
      },
      {} as Record<string, Array<{ prop: string; test: HypothesisTest }>>
    );

    let response = '## [HYPOTHESIS] Tests\n\n';

    for (const [status, items] of Object.entries(groupedByStatus)) {
      response += `### ${status.toUpperCase()} ${this.getStatusEmoji(status)}\n\n`;

      for (const { prop, test } of items) {
        const proposition = tree.propositions.get(prop);
        response += `**Test ID**: ${test.id}\n`;
        response += `**Proposition ${prop}**: "${proposition?.content?.substring(0, 50)}..."\n`;
        response += `**Conditions**: ${test.testConditions.length} | **Criteria**: ${test.validationCriteria.length}\n`;

        if (test.completed) {
          response += `**Completed**: ${test.completed.toISOString()}\n`;
        }

        response += '\n';
      }
    }

    return {
      content: [
        {
          type: 'text',
          text: response,
        },
      ],
      isError: false,
    };
  }

  private getStatusEmoji(status: string): string {
    const emojis: Record<string, string> = {
      pending: '[PENDING]',
      testing: '[TESTING]',
      passed: '[SUCCESS]',
      failed: '[ERROR]',
      inconclusive: '[WARNING]',
    };
    return emojis[status] || '[ANALYSIS]';
  }

  private getOutcomeEmoji(outcome: string): string {
    const emojis: Record<string, string> = {
      passed: '[SUCCESS]',
      failed: '[ERROR]',
      inconclusive: '[WARNING]',
    };
    return emojis[outcome] || '[ANALYSIS]';
  }

  private getStatusGuidance(status: PropositionStatus): string {
    const guidance: Record<PropositionStatus, string> = {
      hypothesis: '[SUGGESTION] Initial proposition requiring validation',
      exploring: '[ANALYZING] Under active investigation and refinement',
      testing: '[TESTING] Currently being validated against criteria',
      provisional: 'Tentatively accepted, pending further evidence',
      established: '[SUCCESS] Fully validated and accepted as true',
      rejected: '[ERROR] Found to be invalid or false',
      revised: 'Superseded by an updated formulation',
    };
    return guidance[status] || '';
  }
}
