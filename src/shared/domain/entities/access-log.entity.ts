export class AccessLog {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly email: string,
    public readonly ip: string,
    public readonly userAgent: string | null,
    public readonly timestamp: Date,
  ) {}

  static create(
    userId: string,
    email: string,
    ip: string,
    userAgent?: string,
  ): AccessLog {
    return new AccessLog(
      '', // Will be set by repository
      userId,
      email,
      ip,
      userAgent || null,
      new Date(),
    );
  }
}
