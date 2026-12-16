import type {
  CreateSessionInput,
  CreatedSession,
  SessionService,
} from "@/modules/identity/ports/outbound/session-service";

export class InMemorySessionService implements SessionService {
  private readonly sessionsByUser = new Map<string, Set<string>>();
  private readonly revocations: string[] = [];
  private sequence = 0;

  seedSession(userId: string, sessionId: string): void {
    let sessions = this.sessionsByUser.get(userId);
    if (sessions === undefined) {
      sessions = new Set<string>();
      this.sessionsByUser.set(userId, sessions);
    }
    sessions.add(sessionId);
  }

  activeSessionsFor(userId: string): readonly string[] {
    const sessions = this.sessionsByUser.get(userId);
    return Object.freeze(sessions === undefined ? [] : [...sessions]);
  }

  get revokedUserIds(): readonly string[] {
    return Object.freeze([...this.revocations]);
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

  async revokeAllForUser(userId: string): Promise<void> {
    this.revocations.push(userId);
    this.sessionsByUser.delete(userId);
  }
}
