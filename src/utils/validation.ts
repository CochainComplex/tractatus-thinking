import { DecompositionType, WittgensteinError, ErrorCode, TractusTree } from '../types/index.js';

/**
 * Validation utilities for the Clear Thinking tool.
 * Ensures all inputs meet the philosophical and technical constraints
 * of the Wittgenstein Thinking system.
 */

/**
 * Validates confidence values are within acceptable range [0, 1].
 *
 * @param value - The confidence value to validate
 * @returns The validated confidence value
 * @throws WittgensteinError if value is invalid
 */
export function validateConfidence(value: number | undefined): number {
  // Default to 0.5 if undefined
  if (value === undefined) {
    return 0.5;
  }

  // Type check
  if (typeof value !== 'number') {
    throw new WittgensteinError('Confidence must be a number', ErrorCode.INVALID_INPUT, {
      value,
      type: typeof value,
    });
  }

  // Range check
  if (value < 0 || value > 1) {
    throw new WittgensteinError(
      `Confidence must be between 0 and 1, got ${value}`,
      ErrorCode.INVALID_INPUT,
      { value, min: 0, max: 1 }
    );
  }

  return value;
}

/**
 * Validates decomposition type against allowed enum values.
 *
 * @param type - The decomposition type to validate
 * @returns The validated decomposition type
 * @throws WittgensteinError if type is invalid
 */
export function validateDecompositionType(type: string | undefined): DecompositionType {
  // Default to 'analysis' if undefined
  if (type === undefined) {
    return DecompositionType.ANALYSIS;
  }

  // Check against valid enum values
  const validTypes = Object.values(DecompositionType);
  if (!validTypes.includes(type as DecompositionType)) {
    throw new WittgensteinError(
      `Invalid decomposition type: ${type}. Must be one of: ${validTypes.join(', ')}`,
      ErrorCode.INVALID_INPUT,
      { providedType: type, validTypes }
    );
  }

  return type as DecompositionType;
}

/**
 * Validates that adding a proposition won't exceed depth limit.
 *
 * @param parentNumber - The parent proposition number (null for root)
 * @param maxDepth - The maximum allowed depth
 * @param tree - The current TractusTree
 * @returns true if depth is valid, throws otherwise
 * @throws WittgensteinError if depth limit would be exceeded
 */
export function validateDepthLimit(parentNumber: string | null, maxDepth: number): boolean {
  if (parentNumber === null || parentNumber === undefined) {
    // Root proposition is always valid
    return true;
  }

  // Calculate parent depth using proper Tractatus numbering
  const parentDepth = getPropositionDepth(parentNumber);

  // New proposition would be one level deeper
  const newDepth = parentDepth + 1;

  if (newDepth > maxDepth) {
    throw new WittgensteinError(
      `Depth limit (${maxDepth}) exceeded. Parent ${parentNumber} is at depth ${parentDepth}`,
      ErrorCode.DEPTH_LIMIT_EXCEEDED,
      { parentNumber, parentDepth, maxDepth, attemptedDepth: newDepth }
    );
  }

  return true;
}

/**
 * Validates that confidence meets the minimum threshold.
 *
 * @param confidence - The proposition confidence value
 * @param threshold - The minimum confidence threshold
 * @returns true if confidence meets threshold, throws otherwise
 * @throws WittgensteinError if confidence is below threshold
 */
export function validateConfidenceThreshold(confidence: number, threshold: number): boolean {
  if (confidence < threshold) {
    throw new WittgensteinError(
      `Confidence ${confidence} is below threshold ${threshold}`,
      ErrorCode.CONFIDENCE_BELOW_THRESHOLD,
      { confidence, threshold }
    );
  }

  return true;
}

/**
 * Validates that a parent proposition exists and can have children.
 *
 * @param parentNumber - The parent proposition number
 * @param tree - The TractusTree to check
 * @returns true if parent is valid, throws otherwise
 * @throws WittgensteinError if parent doesn't exist or is atomic
 */
export function validateParent(parentNumber: string, tree: TractusTree): boolean {
  // Ensure parentNumber is converted to string for consistent Map lookup
  const parentKey = String(parentNumber);
  const parent = tree.propositions.get(parentKey);

  if (!parent) {
    throw new WittgensteinError(
      `Parent proposition ${parentNumber} not found`,
      ErrorCode.PROPOSITION_NOT_FOUND,
      { parentNumber, availablePropositions: Array.from(tree.propositions.keys()) }
    );
  }

  // Check if parent is atomic (cannot have children)
  if (parent.metadata.isAtomic) {
    throw new WittgensteinError(
      `Cannot add child to atomic proposition ${parentNumber}`,
      ErrorCode.ATOMIC_PROPOSITION,
      { parentNumber, parentContent: parent.content }
    );
  }

  // Check if parent approaches silence boundary
  if (parent.metadata.approachesSilence) {
    throw new WittgensteinError(
      `Cannot decompose proposition ${parentNumber} that approaches silence boundary`,
      ErrorCode.SILENCE_BOUNDARY,
      { parentNumber, parentContent: parent.content }
    );
  }

  return true;
}

/**
 * Calculates the depth of a proposition using correct Tractatus numbering.
 *
 * Examples:
 * - "1" → depth 1
 * - "1.1" → depth 2
 * - "1.11" → depth 3 (NOT 2!)
 * - "1.111" → depth 4
 *
 * @param number - The proposition number
 * @returns The depth level
 */
export function getPropositionDepth(number: string): number {
  if (/^\d$/.test(number)) {
    return 1; // Root level (1, 2, 3...)
  }

  if (!number.includes('.')) {
    return 1; // Also root level for multi-digit roots
  }

  // Count the logical nesting depth by examining the structure
  // 1.1 → level 2 (child of 1)
  // 1.11 → level 3 (child of 1.1)
  // 1.111 → level 4 (child of 1.11)

  // Each additional digit after the first decimal represents one more level
  const dotIndex = number.indexOf('.');
  if (dotIndex === -1) return 1;

  const afterDot = number.substring(dotIndex + 1);
  return 1 + afterDot.length; // 1 (root) + depth from decimal part
}

/**
 * Validates all parameters for adding a proposition.
 *
 * @param params - Parameters to validate
 * @param tree - The current TractusTree
 * @param options - Engine options
 * @returns Validated parameters
 * @throws WittgensteinError if any validation fails
 */
export interface ValidatedPropositionParams {
  content: string;
  parentNumber: string | null;
  confidence: number;
  decompositionType: DecompositionType;
  isAtomic: boolean;
}

export function validatePropositionParams(
  content: string,
  parentNumber: string | null,
  options: {
    confidence?: number;
    decompositionType?: string;
    isAtomic?: boolean;
  },
  tree: TractusTree,
  engineOptions: {
    maxDepth: number;
    confidenceThreshold: number;
  }
): ValidatedPropositionParams {
  // Validate content
  if (!content || content.trim().length === 0) {
    throw new WittgensteinError('Proposition content cannot be empty', ErrorCode.INVALID_INPUT, {
      content,
    });
  }

  // Validate and set defaults
  const confidence = validateConfidence(options.confidence);
  const decompositionType = validateDecompositionType(options.decompositionType);
  const isAtomic = options.isAtomic ?? false;

  // Validate parent if provided
  if (parentNumber !== null && parentNumber !== undefined) {
    validateParent(parentNumber, tree);
  }

  // Validate depth limit
  validateDepthLimit(parentNumber, engineOptions.maxDepth);

  // Validate confidence threshold
  validateConfidenceThreshold(confidence, engineOptions.confidenceThreshold);

  return {
    content: content.trim(),
    parentNumber,
    confidence,
    decompositionType,
    isAtomic,
  };
}
