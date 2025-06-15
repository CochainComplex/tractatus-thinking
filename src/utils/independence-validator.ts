import { Proposition, TractusTree, WittgensteinError, ErrorCode } from '../types/index.js';

/**
 * Independence validation utilities for ensuring logical independence
 * between sibling propositions, following Wittgenstein's principle
 * that propositions at the same level must not depend on each other.
 * 
 * This tool helps LLMs validate the logical structure of their thinking
 * without generating content for them.
 */

/**
 * Represents a logical dependence issue between propositions.
 */
export interface DependenceIssue {
  type: DependenceType;
  description: string;
  severity: 'warning' | 'error';
  suggestion: string;
  relatedProposition?: string;
}

/**
 * Types of logical dependence that violate independence principles.
 */
export enum DependenceType {
  /** Direct reference to sibling proposition */
  DIRECT_REFERENCE = 'direct_reference',
  /** Logical dependency on sibling's truth value */
  LOGICAL_DEPENDENCY = 'logical_dependency',
  /** Overlapping conceptual territory */
  CONCEPTUAL_OVERLAP = 'conceptual_overlap',
  /** Sequential dependency (order matters) */
  SEQUENTIAL_DEPENDENCY = 'sequential_dependency',
  /** Circular reference between propositions */
  CIRCULAR_REFERENCE = 'circular_reference',
  /** Contradictory claims at same level */
  CONTRADICTION = 'contradiction'
}

/**
 * Validates logical independence between a new proposition and its siblings.
 * 
 * @param newContent - Content of the proposition being added
 * @param siblings - Existing sibling propositions
 * @param parentContent - Content of parent proposition for context
 * @returns Array of dependence issues found
 * 
 * @example
 * ```typescript
 * const issues = validateIndependence(
 *   "APIs must be fast for good performance",
 *   [{ content: "APIs must be reliable", ... }],
 *   "Good APIs have essential qualities"
 * );
 * // May flag logical dependency if "fast" and "reliable" overlap
 * ```
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function validateIndependence(
  newContent: string,
  siblings: Proposition[],
  _parentContent?: string
): DependenceIssue[] {
  const issues: DependenceIssue[] = [];
  
  for (const sibling of siblings) {
    // Check for direct references
    const directRefIssues = checkDirectReferences(newContent, sibling);
    issues.push(...directRefIssues);
    
    // Check for logical dependencies
    const logicalDepIssues = checkLogicalDependencies(newContent, sibling);
    issues.push(...logicalDepIssues);
    
    // Check for conceptual overlap
    const overlapIssues = checkConceptualOverlap(newContent, sibling);
    issues.push(...overlapIssues);
    
    // Check for contradictions
    const contradictionIssues = checkContradictions(newContent, sibling);
    issues.push(...contradictionIssues);
    
    // Check for sequential dependencies
    const sequentialIssues = checkSequentialDependencies(newContent, sibling);
    issues.push(...sequentialIssues);
  }
  
  // Check for circular references within the group
  if (siblings.length > 0) {
    const circularIssues = checkCircularReferences(newContent, siblings);
    issues.push(...circularIssues);
  }
  
  return issues;
}

/**
 * Checks for direct textual references to sibling propositions.
 */
function checkDirectReferences(
  newContent: string,
  sibling: Proposition
): DependenceIssue[] {
  const issues: DependenceIssue[] = [];
  const siblingContent = sibling.content.toLowerCase();
  const newContentLower = newContent.toLowerCase();
  
  // Extract key terms from sibling (nouns and important adjectives)
  const siblingTerms = extractKeyTerms(siblingContent);
  
  // Check if new content directly references sibling's key terms
  for (const term of siblingTerms) {
    if (term.length > 3 && newContentLower.includes(term)) {
      // Check if it's a meaningful reference, not just common words
      if (isSignificantReference(term, newContentLower, siblingContent)) {
        issues.push({
          type: DependenceType.DIRECT_REFERENCE,
          description: `References term "${term}" from sibling proposition`,
          severity: 'error',
          suggestion: 'Reformulate without referencing sibling concepts directly',
          relatedProposition: sibling.number
        });
      }
    }
  }
  
  return issues;
}

/**
 * Checks for logical dependencies between propositions.
 */
function checkLogicalDependencies(
  newContent: string,
  sibling: Proposition
): DependenceIssue[] {
  const issues: DependenceIssue[] = [];
  
  // Check for conditional dependencies
  const conditionalPatterns = [
    /if .+ then/gi,
    /because .+ therefore/gi,
    /since .+ thus/gi,
    /when .+ then/gi
  ];
  
  for (const pattern of conditionalPatterns) {
    if (pattern.test(newContent) && hasConceptualOverlap(newContent, sibling.content)) {
      issues.push({
        type: DependenceType.LOGICAL_DEPENDENCY,
        description: 'Contains conditional logic that may depend on sibling proposition',
        severity: 'warning',
        suggestion: 'Ensure the condition is independent of sibling propositions',
        relatedProposition: sibling.number
      });
    }
  }
  
  // Check for causal dependencies
  const causalPatterns = [
    /causes?/gi,
    /results? in/gi,
    /leads to/gi,
    /enables?/gi,
    /requires?/gi
  ];
  
  for (const pattern of causalPatterns) {
    if (pattern.test(newContent) && hasConceptualOverlap(newContent, sibling.content)) {
      issues.push({
        type: DependenceType.LOGICAL_DEPENDENCY,
        description: 'Expresses causal relationship that may depend on sibling',
        severity: 'warning',
        suggestion: 'Ensure causal claims are independent of sibling propositions',
        relatedProposition: sibling.number
      });
    }
  }
  
  return issues;
}

/**
 * Checks for conceptual overlap between propositions.
 */
function checkConceptualOverlap(
  newContent: string,
  sibling: Proposition
): DependenceIssue[] {
  const issues: DependenceIssue[] = [];
  
  const overlapScore = calculateConceptualOverlap(newContent, sibling.content);
  
  if (overlapScore > 0.7) {
    issues.push({
      type: DependenceType.CONCEPTUAL_OVERLAP,
      description: `High conceptual overlap (${Math.round(overlapScore * 100)}%) with sibling`,
      severity: 'error',
      suggestion: 'Differentiate this proposition more clearly from its sibling',
      relatedProposition: sibling.number
    });
  } else if (overlapScore > 0.4) {
    issues.push({
      type: DependenceType.CONCEPTUAL_OVERLAP,
      description: `Moderate conceptual overlap (${Math.round(overlapScore * 100)}%) with sibling`,
      severity: 'warning',
      suggestion: 'Consider clarifying the distinction between these propositions',
      relatedProposition: sibling.number
    });
  }
  
  return issues;
}

/**
 * Checks for contradictory statements at the same logical level.
 */
function checkContradictions(
  newContent: string,
  sibling: Proposition
): DependenceIssue[] {
  const issues: DependenceIssue[] = [];
  
  // Look for direct contradictions
  if (isDirectContradiction(newContent, sibling.content)) {
    issues.push({
      type: DependenceType.CONTRADICTION,
      description: 'Directly contradicts sibling proposition',
      severity: 'error',
      suggestion: 'Sibling propositions should not contradict each other at the same level',
      relatedProposition: sibling.number
    });
  }
  
  return issues;
}

/**
 * Checks for sequential dependencies where order matters.
 */
function checkSequentialDependencies(
  newContent: string,
  sibling: Proposition
): DependenceIssue[] {
  const issues: DependenceIssue[] = [];
  
  // Check for temporal or sequential indicators
  const sequentialPatterns = [
    /first|second|third|next|then|after|before/gi,
    /step \d+/gi,
    /following|subsequent|previous/gi
  ];
  
  for (const pattern of sequentialPatterns) {
    if (pattern.test(newContent)) {
      issues.push({
        type: DependenceType.SEQUENTIAL_DEPENDENCY,
        description: 'Contains sequential language that may create order dependency',
        severity: 'warning',
        suggestion: 'Logical propositions should be independent of order or sequence',
        relatedProposition: sibling.number
      });
      break; // Only flag once per proposition
    }
  }
  
  return issues;
}

/**
 * Checks for circular references within a group of propositions.
 */
function checkCircularReferences(
  newContent: string,
  siblings: Proposition[]
): DependenceIssue[] {
  const issues: DependenceIssue[] = [];
  
  // Build reference graph and check for cycles
  const references = findReferences(newContent, siblings);
  
  for (const reference of references) {
    // Check if the referenced sibling references back
    const backReferences = findReferences(reference.content, siblings);
    const hasCircle = backReferences.some(backRef => 
      hasConceptualOverlap(backRef.content, newContent)
    );
    
    if (hasCircle) {
      issues.push({
        type: DependenceType.CIRCULAR_REFERENCE,
        description: 'Forms circular reference with sibling propositions',
        severity: 'error',
        suggestion: 'Break circular dependencies by reformulating one or more propositions',
        relatedProposition: reference.number
      });
    }
  }
  
  return issues;
}

/**
 * Extracts key terms from proposition content.
 */
function extractKeyTerms(content: string): string[] {
  // Remove common words and extract meaningful terms
  const commonWords = new Set([
    'is', 'are', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'as', 'an', 'a', 'this', 'that', 'they',
    'them', 'their', 'have', 'has', 'had', 'will', 'would', 'could', 'should'
  ]);
  
  return content
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2 && !commonWords.has(word))
    .filter(word => !/^\d+$/.test(word)); // Remove pure numbers
}

/**
 * Checks if a term reference is significant enough to flag.
 */
function isSignificantReference(
  term: string,
  newContent: string,
  siblingContent: string
): boolean {
  // Term should be significant in both contexts
  const termInNew = (newContent.match(new RegExp(term, 'gi')) || []).length;
  const termInSibling = (siblingContent.match(new RegExp(term, 'gi')) || []).length;
  
  // Require the term to appear meaningfully in both
  return termInNew > 0 && termInSibling > 0;
}

/**
 * Checks if two contents have conceptual overlap.
 */
function hasConceptualOverlap(content1: string, content2: string): boolean {
  return calculateConceptualOverlap(content1, content2) > 0.3;
}

/**
 * Calculates conceptual overlap score between two texts.
 */
function calculateConceptualOverlap(content1: string, content2: string): number {
  const terms1 = new Set(extractKeyTerms(content1));
  const terms2 = new Set(extractKeyTerms(content2));
  
  if (terms1.size === 0 || terms2.size === 0) {
    return 0;
  }
  
  const intersection = new Set([...terms1].filter(x => terms2.has(x)));
  const union = new Set([...terms1, ...terms2]);
  
  return intersection.size / union.size;
}

/**
 * Checks if two contents are direct contradictions.
 */
function isDirectContradiction(content1: string, content2: string): boolean {
  // Simple contradiction detection - could be enhanced
  const hasNegation1 = /\bnot\b|\bn't\b|\bno\b|\bnever\b/.test(content1.toLowerCase());
  const hasNegation2 = /\bnot\b|\bn't\b|\bno\b|\bnever\b/.test(content2.toLowerCase());
  
  // If one has negation and they share key terms, might be contradiction
  if (hasNegation1 !== hasNegation2) {
    const overlap = calculateConceptualOverlap(content1, content2);
    return overlap > 0.6;
  }
  
  return false;
}

/**
 * Finds references from content to sibling propositions.
 */
function findReferences(content: string, siblings: Proposition[]): Proposition[] {
  return siblings.filter(sibling => 
    hasConceptualOverlap(content, sibling.content)
  );
}

/**
 * Validates independence for an entire tree branch.
 * 
 * @param tree - The complete tree to validate
 * @param propositionNumber - The proposition to validate (checks its children)
 * @returns Array of all independence issues found in the branch
 */
export function validateTreeBranchIndependence(
  tree: TractusTree,
  propositionNumber: string
): DependenceIssue[] {
  const proposition = tree.propositions.get(propositionNumber);
  if (!proposition || proposition.children.length === 0) {
    return [];
  }
  
  const issues: DependenceIssue[] = [];
  const children = proposition.children
    .map(childNum => tree.propositions.get(childNum))
    .filter(Boolean) as Proposition[];
  
  // Check independence between all pairs of children
  for (let i = 0; i < children.length; i++) {
    for (let j = i + 1; j < children.length; j++) {
      const child1 = children[i];
      const child2 = children[j];
      
      const pairIssues = validateIndependence(
        child1.content,
        [child2],
        proposition.content
      );
      
      issues.push(...pairIssues);
    }
  }
  
  return issues;
}

/**
 * Validates and throws error for severe independence violations.
 * 
 * @param newContent - Content being validated
 * @param siblings - Sibling propositions
 * @param parentContent - Parent proposition content
 * @throws WittgensteinError for severe violations
 */
export function enforceIndependence(
  newContent: string,
  siblings: Proposition[],
  parentContent?: string
): void {
  const issues = validateIndependence(newContent, siblings, parentContent);
  const errors = issues.filter(issue => issue.severity === 'error');
  
  if (errors.length > 0) {
    const primaryError = errors[0];
    throw new WittgensteinError(
      `Independence violation: ${primaryError.description}. ${primaryError.suggestion}`,
      ErrorCode.LOGICAL_DEPENDENCE,
      {
        dependenceType: primaryError.type,
        relatedProposition: primaryError.relatedProposition,
        allIssues: issues
      }
    );
  }
}