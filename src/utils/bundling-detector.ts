import { WittgensteinError, ErrorCode } from '../types/index.js';

/**
 * Bundling detection utilities for helping LLMs identify compound concepts
 * in their propositions that should be decomposed further.
 * 
 * This tool helps LLMs recognize when they've bundled multiple logical
 * components into a single proposition, following Wittgenstein's principle
 * of logical independence.
 */

/**
 * Represents a detected bundling pattern in proposition content.
 */
export interface BundlingAlert {
  type: BundlingType;
  pattern: string;
  suggestion: string;
  confidence: number;
}

/**
 * Types of bundling patterns that can be detected.
 */
export enum BundlingType {
  /** Conjunctions like "and", "with", "plus" */
  CONJUNCTION = 'conjunction',
  /** Mixed abstraction levels */
  LEVEL_CONFUSION = 'level_confusion', 
  /** Circular or self-referential definitions */
  CIRCULAR = 'circular',
  /** Complex compound statements */
  COMPOUND = 'compound',
  /** Multiple claims in one proposition */
  MULTIPLE_CLAIMS = 'multiple_claims'
}

/**
 * Patterns that indicate bundled concepts requiring decomposition.
 */
const BUNDLING_PATTERNS = {
  [BundlingType.CONJUNCTION]: {
    patterns: [
      / and /gi,
      / with /gi,
      / plus /gi,
      / as well as /gi,
      / along with /gi,
      / together with /gi,
      / combined with /gi
    ],
    suggestion: 'Consider separating these components into independent propositions'
  },
  [BundlingType.LEVEL_CONFUSION]: {
    patterns: [
      /involves?.*implementation/gi,
      /includes?.*specifically/gi,
      /uses?.*such as/gi,
      /requires?.*for example/gi
    ],
    suggestion: 'Separate abstract concepts from concrete implementations'
  },
  [BundlingType.CIRCULAR]: {
    patterns: [
      /(.+) is \1/gi,
      /(.+) means \1/gi,
      /(.+) involves \1/gi
    ],
    suggestion: 'Avoid circular definitions - define in terms of other concepts'
  },
  [BundlingType.COMPOUND]: {
    patterns: [
      /because.*therefore/gi,
      /since.*thus/gi,
      /if.*then.*also/gi,
      /when.*while.*additionally/gi
    ],
    suggestion: 'Break complex logical relationships into separate propositions'
  },
  [BundlingType.MULTIPLE_CLAIMS]: {
    patterns: [
      /\.\s+[A-Z][^.]*\./g, // Multiple sentences
      /[;,:]\s+[A-Z]/g,     // Multiple clauses starting with capitals
    ],
    suggestion: 'Each proposition should contain only one logical claim'
  }
} as const;

/**
 * Analyzes proposition content for bundling patterns that suggest
 * the need for further decomposition.
 * 
 * @param content - The proposition content to analyze
 * @returns Array of bundling alerts found
 * 
 * @example
 * ```typescript
 * const alerts = detectBundling("APIs are fast and reliable");
 * // Returns: [{ type: 'conjunction', pattern: ' and ', ... }]
 * ```
 */
export function detectBundling(content: string): BundlingAlert[] {
  if (!content || typeof content !== 'string') {
    return [];
  }

  const alerts: BundlingAlert[] = [];
  const cleanContent = content.trim();

  // Check each bundling pattern type
  for (const [type, config] of Object.entries(BUNDLING_PATTERNS)) {
    const bundlingType = type as BundlingType;
    
    for (const pattern of config.patterns) {
      const matches = cleanContent.match(pattern);
      
      if (matches) {
        alerts.push({
          type: bundlingType,
          pattern: matches[0],
          suggestion: config.suggestion,
          confidence: calculateBundlingConfidence(bundlingType, matches)
        });
      }
    }
  }

  return alerts;
}

/**
 * Calculates confidence score for bundling detection based on pattern type
 * and match characteristics.
 * 
 * @param type - The type of bundling detected
 * @param matches - The pattern matches found
 * @returns Confidence score between 0 and 1
 */
function calculateBundlingConfidence(type: BundlingType, matches: RegExpMatchArray): number {
  const baseConfidence = {
    [BundlingType.CONJUNCTION]: 0.9,      // Very clear indicator
    [BundlingType.LEVEL_CONFUSION]: 0.7,  // Usually indicates mixing levels
    [BundlingType.CIRCULAR]: 0.95,        // Almost always problematic
    [BundlingType.COMPOUND]: 0.8,         // Strong indicator
    [BundlingType.MULTIPLE_CLAIMS]: 0.85  // Clear structural issue
  };

  // Adjust based on number of matches (more matches = higher confidence)
  const matchBonus = Math.min(matches.length * 0.1, 0.3);
  
  return Math.min(baseConfidence[type] + matchBonus, 1.0);
}

/**
 * Checks if proposition content has any bundling issues that require attention.
 * 
 * @param content - The proposition content to check
 * @returns True if bundling detected, false otherwise
 */
export function hasBundling(content: string): boolean {
  return detectBundling(content).length > 0;
}

/**
 * Gets the most significant bundling alert from detected patterns.
 * 
 * @param content - The proposition content to analyze
 * @returns The highest confidence bundling alert, or null if none found
 */
export function getPrimaryBundlingAlert(content: string): BundlingAlert | null {
  const alerts = detectBundling(content);
  
  if (alerts.length === 0) {
    return null;
  }

  // Return the alert with highest confidence
  return alerts.reduce((highest, current) => 
    current.confidence > highest.confidence ? current : highest
  );
}

/**
 * Validates that proposition content is appropriately atomic for its context.
 * 
 * @param content - The proposition content to validate
 * @param isIntendedAtomic - Whether the proposition is marked as atomic
 * @returns Validation result with warnings
 * 
 * @throws WittgensteinError if atomic proposition contains clear bundling
 */
export function validateAtomicity(
  content: string, 
  isIntendedAtomic: boolean
): { isValid: boolean; warnings: string[] } {
  const alerts = detectBundling(content);
  const warnings: string[] = [];

  // If marked as atomic but contains bundling patterns
  if (isIntendedAtomic && alerts.length > 0) {
    const highConfidenceAlerts = alerts.filter(alert => alert.confidence > 0.8);
    
    if (highConfidenceAlerts.length > 0) {
      const primaryAlert = highConfidenceAlerts[0];
      throw new WittgensteinError(
        `Atomic proposition contains bundling: ${primaryAlert.pattern}. ${primaryAlert.suggestion}`,
        ErrorCode.LOGICAL_DEPENDENCE,
        { content, bundlingType: primaryAlert.type, pattern: primaryAlert.pattern }
      );
    }

    // Add warnings for lower confidence alerts
    warnings.push(...alerts.map(alert => 
      `Potential bundling (${alert.type}): ${alert.suggestion}`
    ));
  }

  // If not atomic but looks very simple
  if (!isIntendedAtomic && alerts.length === 0 && content.split(' ').length < 5) {
    warnings.push('This proposition might be atomic - consider marking as atomic if no further decomposition is needed');
  }

  return {
    isValid: true,
    warnings
  };
}