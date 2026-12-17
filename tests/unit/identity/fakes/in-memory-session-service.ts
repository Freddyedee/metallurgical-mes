import type {
  ActiveSession,
  CreateSessionInput,
  CreatedSession,
  SessionService,
} from "@/modules/identity/ports/outbound/session-service";

export class InMemorySessionService implements SessionService {
  private readonly sessionsByUser = new Map<string, Set<string>>();
  private readonly userBySession = new Map<string, string>();
  private readonly revocations: string[] = [];
  private readonly singleRevocations: string[] = [];
  private sequence = 0;

  seedSession(userId: string, sessionId: string): void {
    const previousOwner = this.userBySession.get(sessionId);
    if (previousOwner !== undefined && previousOwner !== userId) {
      const previousSet = this.sessionsByUser.get(previousOwner);
      previousSet?.delete(sessionId);
      if (previousSet !== undefined && previousSet.size === 0) {
        this.sessionsByUser.delete(previousOwner);
      }
    }

    let sessions = this.sessionsByUser.get(userId);
    if (sessions === undefined) {
      sessions = new Set<string>();
      this.sessionsByUser.set(userId, sessions);
    }
    sessions.add(sessionId);
    this.userBySession.set(sessionId, userId);
  }

  activeSessionsFor(userId: string): readonly string[] {
    const sessions = this.sessionsByUser.get(userId);
    return Object.freeze(sessions === undefined ? [] : [...sessions]);
  }

  get revokedUserIds(): readonly string[] {
    return Object.freeze([...this.revocations]);
  }

  get revokedSessionIds(): readonly string[] {
    return Object.freeze([...this.singleRevocations]);
  }

  async createSession(input: CreateSessionInput): Promise<CreatedSession> {
    if (Number.isNaN(input.issuedAt.getTime())) {
      throw new Error("issuedAt inválido al crear sesión");
    }
    this.sequence += 1;
    const sessionId = `sess-issued-${this.sequence}`;
    this.seedSession(input.userId, sessionId);
    return Object.freeze({ sessionId });
  }

  async resolveSession(sessionId: string): Promise<ActiveSession | null> {
    const userId = this.userBySession.get(sessionId);
    return userId === undefined ? null : Object.freeze({ userId });
  }

  async revokeSession(sessionId: string): Promise<void> {
    this.singleRevocations.push(sessionId);
    const userId = this.userBySession.get(sessionId);
    if (userId === undefined) {
      return;
    }
    this.userBySession.delete(sessionId);
    const sessions = this.sessionsByUser.get(userId);
    if (sessions !== undefined) {
      sessions.delete(sessionId);
      if (sessions.size === 0) {
        this.sessionsByUser.delete(userId);
      }
    }
  }

  async revokeAllForUser(userId: string): Promise<void> {
    this.revocations.push(userId);
    const sessions = this.sessionsByUser.get(userId);
    if (sessions !== undefined) {
      for (const sessionId of sessions) {
        this.userBySession.delete(sessionId);
      }
      this.sessionsByUser.delete(userId);
    }
  }
}
