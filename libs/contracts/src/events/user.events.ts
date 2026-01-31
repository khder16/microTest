import { UserRole } from '../auth/user-role.enum';

export class UserCreatedEvent {
  constructor(
    public readonly userId: string,
    public readonly email: string,
    public readonly role: UserRole,
    public readonly createdAt: Date,
  ) {}
}

export class UserLoggedInEvent {
  constructor(
    public readonly userId: string,
    public readonly email: string,
    public readonly loggedInAt: Date,
  ) {}
}
