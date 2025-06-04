export interface Proposition {
  number: string;
  text: string;
  children: Proposition[];
  parent?: Proposition;
  level: number;
}

export interface TractSession {
  id: string;
  concept: string;
  propositions: Proposition[];
  rootProposition: Proposition;
  timestamp: Date;
  finished: boolean;
}

export interface NavigationResult {
  proposition: Proposition;
  path: string[];
  siblings: Proposition[];
}

export type ThinkingStatus = 'active' | 'complete' | 'limited';
