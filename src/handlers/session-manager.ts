import { TractusTree, SessionManager as ISessionManager } from '../types/index.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Manages persistent thinking sessions with lifecycle controls.
 * 
 * Provides session storage, expiration handling, and cleanup for TractusTree
 * instances. Sessions are stored in memory with configurable TTL and capacity limits.
 * 
 * @example
 * ```typescript
 * const sessionManager = new SessionManager();
 * const tree = engine.think("What is consciousness?");
 * const sessionId = sessionManager.createSession("consciousness", tree);
 * 
 * // Later access
 * const retrievedTree = sessionManager.getSession(sessionId);
 * if (retrievedTree) {
 *   console.log(retrievedTree.propositions.size);
 * }
 * ```
 */
export class SessionManager implements ISessionManager {
  private sessions: Map<string, TractusTree> = new Map();
  private maxSessions = 100;
  private sessionTTL = 24 * 60 * 60 * 1000; // 24 hours

  /**
   * Creates a new session and stores the thinking tree.
   * 
   * Generates a unique UUID for the session and stores the TractusTree.
   * Automatically cleans up old sessions if at capacity limit.
   * 
   * @param _concept - The original concept (currently unused, kept for interface compatibility)
   * @param tree - The TractusTree to store in the session
   * 
   * @returns The unique session ID (UUID) for accessing the tree
   * 
   * @example
   * ```typescript
   * const tree = engine.think("What is knowledge?");
   * const sessionId = sessionManager.createSession("knowledge", tree);
   * console.log(sessionId); // "550e8400-e29b-41d4-a716-446655440000"
   * ```
   */
  createSession(_concept: string, tree: TractusTree): string {
    const sessionId = uuidv4();
    
    // Cleanup old sessions if at limit
    if (this.sessions.size >= this.maxSessions) {
      this.cleanupSessions();
    }
    
    tree.id = sessionId;
    this.sessions.set(sessionId, tree);
    
    return sessionId;
  }

  /**
   * Retrieves a session by ID, checking for expiration.
   * 
   * Returns the TractusTree if the session exists and hasn't expired.
   * Automatically removes expired sessions from storage.
   * 
   * @param sessionId - The session UUID to retrieve
   * 
   * @returns The TractusTree if found and valid, undefined otherwise
   * 
   * @example
   * ```typescript
   * const tree = sessionManager.getSession("550e8400-e29b-41d4-a716-446655440000");
   * if (tree) {
   *   console.log(`Found session with ${tree.propositions.size} propositions`);
   * } else {
   *   console.log("Session not found or expired");
   * }
   * ```
   */
  getSession(sessionId: string): TractusTree | undefined {
    const session = this.sessions.get(sessionId);
    
    if (session) {
      // Check if session is expired
      const age = Date.now() - session.metadata.created.getTime();
      if (age > this.sessionTTL) {
        this.sessions.delete(sessionId);
        return undefined;
      }
    }
    
    return session;
  }

  listSessions(): string[] {
    // Cleanup expired sessions first
    this.cleanupSessions();
    return Array.from(this.sessions.keys());
  }

  cleanupSessions(): void {
    const now = Date.now();
    
    for (const [sessionId, tree] of this.sessions.entries()) {
      const age = now - tree.metadata.created.getTime();
      if (age > this.sessionTTL) {
        this.sessions.delete(sessionId);
      }
    }
  }

  updateSession(sessionId: string, tree: TractusTree): boolean {
    if (this.sessions.has(sessionId)) {
      tree.metadata.lastModified = new Date();
      this.sessions.set(sessionId, tree);
      return true;
    }
    return false;
  }

  deleteSession(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }

  getSessionCount(): number {
    return this.sessions.size;
  }
}