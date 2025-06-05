import { TractusTree, SessionManager as ISessionManager } from '../types/index.js';
import { v4 as uuidv4 } from 'uuid';

export class SessionManager implements ISessionManager {
  private sessions: Map<string, TractusTree> = new Map();
  private maxSessions = 100;
  private sessionTTL = 24 * 60 * 60 * 1000; // 24 hours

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