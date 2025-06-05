import { SilenceDetectionResult } from '../types/index.js';

export class SilenceDetector {
  private ethicalTerms = [
    'moral',
    'good',
    'evil',
    'ought',
    'should',
    'ethics',
    'right',
    'wrong',
    'virtue',
    'sin',
    'duty',
    'obligation',
    'value',
    'meaning of life',
    'purpose of existence',
    'what one should do',
    'moral imperative',
  ];

  private metaphysicalTerms = [
    'god',
    'absolute',
    'infinite',
    'eternal',
    'essence',
    'being itself',
    'ultimate reality',
    'pure being',
    'substance',
    'the world as a whole',
    'why there is something rather than nothing',
    'absolute truth',
    'fundamental reality',
    'pure consciousness',
    'the absolute',
  ];

  private aestheticTerms = [
    'beautiful',
    'ugly',
    'aesthetic value',
    'pure beauty',
    'sublime',
    'artistic worth',
    'what makes art good',
    'absolute beauty',
    'aesthetic judgment',
    'artistic meaning',
  ];

  private mysticalTerms = [
    'mystical',
    'ineffable',
    'transcendent',
    'spiritual',
    'sacred',
    'divine',
    'holy',
    'supernatural',
    'beyond language',
    'unspeakable',
    'inexpressible',
    'mystery of existence',
  ];

  private circularTerms = [
    'self-reference',
    'paradox',
    'this statement',
    'recursive',
    'circular',
    'self-referential',
    'liar paradox',
    'this proposition',
  ];

  detect(content: string, level: number): SilenceDetectionResult {
    const lowerContent = content.toLowerCase();

    // Check philosophical boundaries
    const philosophicalResult = this.checkPhilosophicalBoundaries(lowerContent);
    if (philosophicalResult.triggered) {
      return philosophicalResult;
    }

    // Check technical boundaries
    return this.checkTechnicalBoundaries(lowerContent, level);
  }

  private checkPhilosophicalBoundaries(lowerContent: string): SilenceDetectionResult {
    const ethicalResult = this.checkEthicalBoundary(lowerContent);
    if (ethicalResult.triggered) return ethicalResult;

    const metaphysicalResult = this.checkMetaphysicalBoundary(lowerContent);
    if (metaphysicalResult.triggered) return metaphysicalResult;

    const aestheticResult = this.checkAestheticBoundary(lowerContent);
    if (aestheticResult.triggered) return aestheticResult;

    const mysticalResult = this.checkMysticalBoundary(lowerContent);
    if (mysticalResult.triggered) return mysticalResult;

    return { triggered: false, reason: '' };
  }

  private checkEthicalBoundary(lowerContent: string): SilenceDetectionResult {
    if (this.containsTerms(lowerContent, this.ethicalTerms)) {
      return this.createBoundaryResult(
        'ethical',
        '6.41',
        'Ethics are transcendental. (Tractatus 6.421)'
      );
    }
    return { triggered: false, reason: '' };
  }

  private checkMetaphysicalBoundary(lowerContent: string): SilenceDetectionResult {
    if (this.containsTerms(lowerContent, this.metaphysicalTerms)) {
      return this.createBoundaryResult(
        'metaphysical',
        '6.44',
        'Not how the world is, but that it is, is the mystical. (Tractatus 6.44)'
      );
    }
    return { triggered: false, reason: '' };
  }

  private checkAestheticBoundary(lowerContent: string): SilenceDetectionResult {
    if (this.containsTerms(lowerContent, this.aestheticTerms)) {
      return this.createBoundaryResult(
        'aesthetic',
        '6.421',
        'Ethics and aesthetics are one and the same. (Tractatus 6.421)'
      );
    }
    return { triggered: false, reason: '' };
  }

  private checkMysticalBoundary(lowerContent: string): SilenceDetectionResult {
    if (this.containsTerms(lowerContent, this.mysticalTerms)) {
      return this.createBoundaryResult(
        'mystical',
        '7',
        'Whereof one cannot speak, thereof one must be silent. (Tractatus 7)'
      );
    }
    return { triggered: false, reason: '' };
  }

  private checkTechnicalBoundaries(lowerContent: string, level: number): SilenceDetectionResult {
    const circularResult = this.checkCircularReference(lowerContent);
    if (circularResult.triggered) return circularResult;

    const depthResult = this.checkDepthBoundary(level);
    if (depthResult.triggered) return depthResult;

    const abstractResult = this.checkAbstractionBoundary(lowerContent);
    if (abstractResult.triggered) return abstractResult;

    return { triggered: false, reason: '' };
  }

  private checkCircularReference(lowerContent: string): SilenceDetectionResult {
    if (this.containsTerms(lowerContent, this.circularTerms)) {
      return this.createBoundaryResult(
        'circular',
        'logical',
        'Circular propositions violate logical independence.'
      );
    }
    return { triggered: false, reason: '' };
  }

  private checkDepthBoundary(level: number): SilenceDetectionResult {
    if (level >= 6) {
      return this.createBoundaryResult(
        'depth',
        '4.112',
        'Philosophy sets limits to the much disputed sphere of natural science. (Tractatus 4.112)'
      );
    }
    return { triggered: false, reason: '' };
  }

  private checkAbstractionBoundary(lowerContent: string): SilenceDetectionResult {
    const abstractScore = this.calculateAbstractness(lowerContent);
    if (abstractScore > 0.8) {
      return this.createBoundaryResult(
        'abstraction',
        '3.3',
        'Only propositions have sense; only in the nexus of a proposition does a name have meaning. (Tractatus 3.3)'
      );
    }
    return { triggered: false, reason: '' };
  }

  private createBoundaryResult(
    reason: string,
    tractatusReference: string,
    suggestion: string
  ): SilenceDetectionResult {
    return {
      triggered: true,
      reason,
      tractatusReference,
      suggestion,
    };
  }

  private containsTerms(content: string, terms: string[]): boolean {
    return terms.some(term => content.includes(term));
  }

  private calculateAbstractness(content: string): number {
    const abstractIndicators = [
      'pure',
      'absolute',
      'essence',
      'fundamental',
      'ultimate',
      'transcendent',
      'perfect',
      'ideal',
      'universal',
      'eternal',
    ];

    const matches = abstractIndicators.filter(indicator => content.includes(indicator)).length;

    return Math.min(matches / 3, 1.0); // Normalize to 0-1
  }

  getSilenceQuote(reason: string): string {
    const quotes: Record<string, string> = {
      ethical: 'Ethics are transcendental. (Tractatus 6.421)',
      metaphysical: 'Not how the world is, but that it is, is the mystical. (Tractatus 6.44)',
      aesthetic: 'Ethics and aesthetics are one and the same. (Tractatus 6.421)',
      mystical: 'Whereof one cannot speak, thereof one must be silent. (Tractatus 7)',
      circular: 'What can be said at all can be said clearly. (Tractatus 4.116)',
      depth:
        'Philosophy sets limits to the much disputed sphere of natural science. (Tractatus 4.112)',
      abstraction:
        'Only propositions have sense; only in the nexus of a proposition does a name have meaning. (Tractatus 3.3)',
    };

    return quotes[reason] ?? 'Whereof one cannot speak, thereof one must be silent. (Tractatus 7)';
  }
}
