import { randomUUID } from 'crypto';
import { ICreateUserDTO, IUpdateUserDTO } from '../dtos/user.dto';
import { User, UserFilters, UserRepository } from './user.repository';

export class InMemoryUserRepository implements UserRepository {
  private readonly users = new Map<string, User>();

  public async create(input: ICreateUserDTO): Promise<User> {
    const user: User = {
      ...input,
      id: randomUUID(),
      activo: true,
      createdAt: new Date().toISOString()
    };
    this.users.set(user.id, user);
    return { ...user };
  }

  public async findAll(filters: UserFilters = {}): Promise<User[]> {
    return [...this.users.values()]
      .filter((user) => filters.rol === undefined || user.rol === filters.rol)
      .filter((user) => filters.activo === undefined || user.activo === filters.activo)
      .map((user) => ({ ...user }));
  }

  public async findById(id: string): Promise<User | null> {
    const user = this.users.get(id);
    return user ? { ...user } : null;
  }

  public async findByEmail(email: string): Promise<User | null> {
    for (const user of this.users.values()) {
      if (user.email === email) {
        return { ...user };
      }
    }
    return null;
  }

  public async update(id: string, changes: IUpdateUserDTO): Promise<User | null> {
    const current = this.users.get(id);
    if (!current) {
      return null;
    }
    const updated: User = { ...current, ...changes };
    this.users.set(id, updated);
    return { ...updated };
  }
}
