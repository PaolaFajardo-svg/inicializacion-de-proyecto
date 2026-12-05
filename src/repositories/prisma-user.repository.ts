import type { PrismaClient, User as UserRow } from '@prisma/client';
import { ICreateUserDTO, IUpdateUserDTO, USER_ROLES } from '../dtos/user.dto';
import { asCatalogValue, isRecordNotFound, rethrowWriteError } from '../db/prisma-errors';
import { User, UserWithPassword, UserFilters, UserRepository} from './user.repository';

const toUser = (row: UserRow): User => ({
  id: row.id,
  email: row.email,
  nombre: row.nombre,
  rol: asCatalogValue(row.rol, USER_ROLES, 'Rol de usuario'),
  activo: row.activo,
  createdAt: row.createdAt.toISOString()
});

const UNIQUE_EMAIL = 'Ya existe un usuario con ese correo.';

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly db: PrismaClient) {}

  public async create(input: ICreateUserDTO): Promise<User> {
    try {
      const row = await this.db.user.create({
        data: { email: input.email, nombre: input.nombre, rol: input.rol }
      });
      return toUser(row);
    } catch (error) {
      return rethrowWriteError(error, { unique: UNIQUE_EMAIL });
    }
  }

  public async findAll(filters: UserFilters = {}): Promise<User[]> {
    const rows = await this.db.user.findMany({
      where: { rol: filters.rol, activo: filters.activo },
      orderBy: { createdAt: 'asc' }
    });
    return rows.map(toUser);
  }

  public async findById(id: string): Promise<User | null> {
    const row = await this.db.user.findUnique({ where: { id } });
    return row ? toUser(row) : null;
  }

  public async findByEmail(email: string): Promise<User | null> {
    const row = await this.db.user.findUnique({ where: { email } });
    return row ? toUser(row) : null;
  }

  public async update(id: string, changes: IUpdateUserDTO): Promise<User | null> {
    try {
      const row = await this.db.user.update({ where: { id }, data: changes });
      return toUser(row);
    } catch (error) {
      if (isRecordNotFound(error)) {
        return null;
      }
      return rethrowWriteError(error, { unique: UNIQUE_EMAIL });
    }
  }
  public async findWithPasswordByEmail(email: string): Promise<UserWithPassword | null> {
    const row = await this.db.user.findUnique({ where: { email } });
    return row ? { ...toUser(row), passwordHash: row.passwordHash } : null;
  }
}
