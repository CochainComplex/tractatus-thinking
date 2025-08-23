import { TractusTree, Proposition } from '../types/index.js';

/**
 * Structure visualization utilities for helping LLMs understand the logical
 * hierarchy they've built through ASCII tree representations.
 *
 * This tool provides visual feedback on the structure without generating
 * content - it shows the LLM the logical relationships they've created.
 */

/**
 * Configuration options for tree visualization.
 */
export interface VisualizationOptions {
  /** Include proposition content in the tree */
  showContent: boolean;
  /** Maximum content length to display */
  maxContentLength: number;
  /** Show confidence scores */
  showConfidence: boolean;
  /** Show decomposition types */
  showTypes: boolean;
  /** Maximum depth to visualize */
  maxDepth?: number;
  /** Highlight specific propositions */
  highlightNumbers?: string[];
  /** Use Unicode box-drawing characters */
  useUnicode: boolean;
}

/**
 * Default visualization options.
 */
const DEFAULT_OPTIONS: VisualizationOptions = {
  showContent: true,
  maxContentLength: 50,
  showConfidence: false,
  showTypes: false,
  useUnicode: true,
  highlightNumbers: [],
};

/**
 * Character sets for tree drawing.
 */
const TREE_CHARS = {
  unicode: {
    vertical: '│',
    horizontal: '─',
    branch: '├',
    corner: '└',
    tee: '┬',
    cross: '┼',
  },
  ascii: {
    vertical: '|',
    horizontal: '-',
    branch: '+',
    corner: '+',
    tee: '+',
    cross: '+',
  },
};

/**
 * Generates an ASCII tree visualization of the logical structure.
 *
 * @param tree - The TractusTree to visualize
 * @param options - Visualization options
 * @returns ASCII tree representation
 *
 * @example
 * ```typescript
 * const treeVis = visualizeTree(tree, { showContent: true });
 * console.log(treeVis);
 * // 1 ─ Machine learning creates predictive models
 * // ├── 1.1 ─ Models are mathematical functions
 * // │   ├── 1.11 ─ Functions map inputs to outputs
 * // │   └── 1.12 ─ Mathematical functions are deterministic
 * // └── 1.2 ─ Creation requires training process
 * ```
 */
export function visualizeTree(
  tree: TractusTree,
  options: Partial<VisualizationOptions> = {}
): string {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const chars = opts.useUnicode ? TREE_CHARS.unicode : TREE_CHARS.ascii;

  if (tree.propositions.size === 0) {
    return 'Empty tree - no propositions yet';
  }

  const lines: string[] = [];
  const rootNumbers = Array.from(tree.propositions.keys())
    .filter(num => {
      const prop = tree.propositions.get(num);
      return Boolean(prop) && prop?.parent === null;
    })
    .sort((a, b) => parseFloat(a) - parseFloat(b));

  // Add header with tree metadata
  lines.push(`[ANALYSIS] Logical Structure Analysis`);
  lines.push(`Topic: ${tree.topic}`);
  lines.push(
    `Propositions: ${tree.metadata.totalPropositions}, Max Depth: ${tree.metadata.maxDepth}`
  );
  lines.push('');

  // Render each root proposition and its subtree
  for (let i = 0; i < rootNumbers.length; i++) {
    const rootNumber = rootNumbers[i]!;
    const isLast = i === rootNumbers.length - 1;

    renderProposition(tree, rootNumber, '', isLast, opts, chars, lines, 0);
  }

  // Add structural insights
  const insights = generateStructuralInsights(tree);
  if (insights.length > 0) {
    lines.push('');
    lines.push('[ANALYZING] Structural Insights:');
    insights.forEach(insight => lines.push(`   ${insight}`));
  }

  return lines.join('\n');
}

/**
 * Renders a single proposition and its children recursively.
 */
// eslint-disable-next-line max-lines-per-function, complexity
function renderProposition(
  tree: TractusTree,
  propNumber: string,
  prefix: string,
  isLast: boolean,
  options: VisualizationOptions,
  chars: typeof TREE_CHARS.unicode,
  lines: string[],
  depth: number
): void {
  const proposition = tree.propositions.get(propNumber);
  if (!proposition) return;

  // Check depth limit
  if (options.maxDepth !== undefined && depth >= options.maxDepth) {
    lines.push(
      `${prefix}${isLast ? chars.corner : chars.branch}${chars.horizontal} [depth limit reached]`
    );
    return;
  }

  // Build the line for this proposition
  let line = prefix;

  // Add tree structure characters
  if (depth > 0) {
    line += isLast ? chars.corner : chars.branch;
    line += chars.horizontal;
    line += ' ';
  }

  // Add proposition number (with highlighting if specified)
  const isHighlighted = options.highlightNumbers?.includes(propNumber) ?? false;
  const numberStr = isHighlighted ? `*${propNumber}*` : propNumber;
  line += numberStr;

  // Add content if requested
  if (options.showContent) {
    let content = proposition.content;
    if (content.length > options.maxContentLength) {
      content = content.substring(0, options.maxContentLength - 3) + '...';
    }
    line += ` ${chars.horizontal} ${content}`;
  }

  // Add metadata if requested
  const metadata: string[] = [];
  if (options.showConfidence) {
    const confidenceValue =
      typeof proposition.metadata.confidence === 'number'
        ? proposition.metadata.confidence
        : proposition.metadata.confidence.value;
    metadata.push(`conf: ${confidenceValue.toFixed(2)}`);
  }
  if (options.showTypes) {
    metadata.push(`type: ${proposition.metadata.decompositionType}`);
  }
  if (proposition.metadata.isAtomic) {
    metadata.push('atomic');
  }
  if (proposition.metadata.approachesSilence) {
    metadata.push('[WARNING] silence');
  }

  if (metadata.length > 0) {
    line += ` [${metadata.join(', ')}]`;
  }

  lines.push(line);

  // Render children
  const children = proposition.children
    .map(childNum => tree.propositions.get(childNum))
    .filter(Boolean)
    .sort((a, b) => a!.number.localeCompare(b!.number, undefined, { numeric: true }));

  for (let i = 0; i < children.length; i++) {
    const child = children[i]!;
    const isLastChild = i === children.length - 1;

    // Calculate new prefix for children
    let newPrefix = prefix;
    if (depth > 0) {
      newPrefix += isLast ? '    ' : `${chars.vertical}   `;
    }

    renderProposition(tree, child.number, newPrefix, isLastChild, options, chars, lines, depth + 1);
  }
}

/**
 * Generates a compact tree view showing just the structure.
 *
 * @param tree - The TractusTree to visualize
 * @param maxWidth - Maximum width of the output
 * @returns Compact tree representation
 */
export function visualizeCompactTree(tree: TractusTree, maxWidth: number = 80): string {
  const lines: string[] = [];
  const rootNumbers = Array.from(tree.propositions.keys())
    .filter(num => {
      const prop = tree.propositions.get(num);
      return Boolean(prop) && prop?.parent === null;
    })
    .sort((a, b) => parseFloat(a) - parseFloat(b));

  for (const rootNumber of rootNumbers) {
    const line = buildCompactLine(tree, rootNumber, maxWidth);
    lines.push(line);
  }

  return lines.join('\n');
}

/**
 * Builds a compact representation of a proposition branch.
 */
function buildCompactLine(tree: TractusTree, propNumber: string, maxWidth: number): string {
  const proposition = tree.propositions.get(propNumber);
  if (!proposition) return '';

  let result = propNumber;

  // Add immediate children in parentheses
  if (proposition.children.length > 0) {
    const childNumbers = proposition.children.sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true })
    );
    result += `(${childNumbers.join(', ')})`;
  }

  // Add content if space allows
  const remainingSpace = maxWidth - result.length - 3;
  if (remainingSpace > 10) {
    let content = proposition.content;
    if (content.length > remainingSpace) {
      content = content.substring(0, remainingSpace - 3) + '...';
    }
    result += ` - ${content}`;
  }

  return result;
}

/**
 * Generates insights about the tree structure.
 */
function generateStructuralInsights(tree: TractusTree): string[] {
  const insights: string[] = [];

  // Analyze branching patterns
  const branchingFactors = getBranchingFactors(tree);
  const avgBranching = branchingFactors.reduce((a, b) => a + b, 0) / branchingFactors.length;

  if (avgBranching < 1.5) {
    insights.push('Linear structure - consider if some propositions could be decomposed further');
  } else if (avgBranching > 3.5) {
    insights.push('High branching factor - ensure sibling independence is maintained');
  }

  // Analyze depth distribution
  const depths = Array.from(tree.propositions.values()).map(p => p.level);
  const maxDepth = Math.max(...depths);
  const avgDepth = depths.reduce((a, b) => a + b, 0) / depths.length;

  if (maxDepth >= 5) {
    insights.push('Deep analysis achieved - consider if atomic propositions are identified');
  }

  if (avgDepth < 2) {
    insights.push('Shallow structure - most concepts could likely be analyzed deeper');
  }

  // Check for unbalanced trees
  const depthVariance = calculateVariance(depths);
  if (depthVariance > 2) {
    insights.push('Unbalanced structure - some branches much deeper than others');
  }

  // Check for atomic proposition distribution
  const atomicCount = Array.from(tree.propositions.values()).filter(
    p => p.metadata.isAtomic
  ).length;
  const atomicRatio = atomicCount / tree.propositions.size;

  if (atomicRatio < 0.2 && tree.propositions.size > 5) {
    insights.push('Few atomic propositions - consider marking some leaf propositions as atomic');
  } else if (atomicRatio > 0.6) {
    insights.push('Many atomic propositions - ensure they truly cannot be decomposed further');
  }

  // Check for silence boundaries
  if (tree.metadata.silenceBoundariesHit.length > 0) {
    insights.push(
      `Respect for silence boundaries: ${tree.metadata.silenceBoundariesHit.join(', ')}`
    );
  }

  return insights;
}

/**
 * Calculates branching factors for all propositions with children.
 */
function getBranchingFactors(tree: TractusTree): number[] {
  return Array.from(tree.propositions.values())
    .filter(p => p.children.length > 0)
    .map(p => p.children.length);
}

/**
 * Calculates variance of an array of numbers.
 */
function calculateVariance(numbers: number[]): number {
  const mean = numbers.reduce((a, b) => a + b, 0) / numbers.length;
  const squaredDiffs = numbers.map(n => Math.pow(n - mean, 2));
  return squaredDiffs.reduce((a, b) => a + b, 0) / numbers.length;
}

/**
 * Creates a navigation map showing current position and available moves.
 *
 * @param tree - The TractusTree
 * @param currentPosition - Current proposition number
 * @returns Navigation visualization
 */
export function visualizeNavigation(tree: TractusTree, currentPosition: string): string {
  const current = tree.propositions.get(currentPosition);
  if (!current) {
    return 'Invalid position';
  }

  const lines: string[] = [];
  lines.push(`📍 Current Position: ${currentPosition}`);
  lines.push(`Content: ${current.content}`);
  lines.push('');

  // Show parent
  if (current.parent !== null) {
    const parent = tree.propositions.get(current.parent);
    if (parent) {
      lines.push(`Parent: ${parent.number} - ${truncateContent(parent.content, 40)}`);
    }
  } else {
    lines.push(`Parent: [Root level]`);
  }

  // Show siblings
  const siblings = getSiblings(current, tree);
  if (siblings.length > 0) {
    lines.push('Siblings:');
    siblings.forEach(sibling => {
      lines.push(`     ${sibling.number} - ${truncateContent(sibling.content, 35)}`);
    });
  } else {
    lines.push('Siblings: None');
  }

  // Show children
  if (current.children.length > 0) {
    lines.push('Children:');
    current.children.forEach(childNum => {
      const child = tree.propositions.get(childNum);
      if (child) {
        lines.push(`     ${child.number} - ${truncateContent(child.content, 35)}`);
      }
    });
  } else {
    lines.push('Children: None');
  }

  return lines.join('\n');
}

/**
 * Gets sibling propositions for the current proposition.
 */
function getSiblings(proposition: Proposition, tree: TractusTree): Proposition[] {
  if (proposition.parent === null) {
    // Root propositions - get other roots
    return Array.from(tree.propositions.values())
      .filter(p => p.parent === null && p.number !== proposition.number)
      .sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }));
  }

  const parent = tree.propositions.get(proposition.parent);
  if (!parent) {
    return [];
  }

  return parent.children
    .map(childNum => tree.propositions.get(childNum))
    .filter(Boolean)
    .filter(p => p!.number !== proposition.number)
    .sort((a, b) =>
      a!.number.localeCompare(b!.number, undefined, { numeric: true })
    ) as Proposition[];
}

/**
 * Truncates content to specified length with ellipsis.
 */
function truncateContent(content: string, maxLength: number): string {
  if (content.length <= maxLength) {
    return content;
  }
  return content.substring(0, maxLength - 3) + '...';
}

/**
 * Creates a summary visualization of the entire tree structure.
 *
 * @param tree - The TractusTree to summarize
 * @returns Structural summary
 */
export function visualizeTreeSummary(tree: TractusTree): string {
  const lines: string[] = [];

  lines.push(`Structure Summary: ${tree.topic}`);
  lines.push(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

  // Basic metrics
  lines.push(`[ANALYSIS] Metrics:`);
  lines.push(`   Total Propositions: ${tree.metadata.totalPropositions}`);
  lines.push(`   Maximum Depth: ${tree.metadata.maxDepth}`);
  lines.push(
    `   Root Propositions: ${Array.from(tree.propositions.values()).filter(p => p.parent === null).length}`
  );

  // Branching analysis
  const branchingFactors = getBranchingFactors(tree);
  if (branchingFactors.length > 0) {
    const avgBranching = branchingFactors.reduce((a, b) => a + b, 0) / branchingFactors.length;
    lines.push(`   Average Branching: ${avgBranching.toFixed(2)}`);
  }

  // Atomic propositions
  const atomicCount = Array.from(tree.propositions.values()).filter(
    p => p.metadata.isAtomic
  ).length;
  lines.push(
    `   Atomic Propositions: ${atomicCount} (${((atomicCount / tree.metadata.totalPropositions) * 100).toFixed(1)}%)`
  );

  // Silence boundaries
  if (tree.metadata.silenceBoundariesHit.length > 0) {
    lines.push(`   Silence Boundaries: ${tree.metadata.silenceBoundariesHit.length}`);
  }

  lines.push('');

  // Proposition overview by level
  const byLevel = new Map<number, Proposition[]>();
  Array.from(tree.propositions.values()).forEach(p => {
    if (!byLevel.has(p.level)) {
      byLevel.set(p.level, []);
    }
    byLevel.get(p.level)!.push(p);
  });

  lines.push(`By Level:`);
  Array.from(byLevel.keys())
    .sort()
    .forEach(level => {
      const props = byLevel.get(level)!;
      lines.push(`   Level ${level}: ${props.length} propositions`);
    });

  return lines.join('\n');
}
