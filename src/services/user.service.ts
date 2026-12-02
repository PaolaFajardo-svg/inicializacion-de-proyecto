import { ICreateUserDTO, IUpdateUserDTO } from '../dtos/user.dto';
import { DomainError } from '../errors/domain.error';
import { User, UserFilters, UserRepository } from '../repositories/user.repository';

export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  public async createUser(input: ICreateUserDTO): Promise<User> {
    const nombre = this.cleanName(input.nombre);
    const email = this.normalizeEmail(input.email);

    if (await this.userRepository.findByEmail(email)) {
      throw new DomainError('CONFLICT', `Ya existe un usuario con el correo ${email}.`);
    }

    return this.userRepository.create({ email, nombre, rol: input.rol });
  }

  public async getUsers(filters: UserFilters = {}): Promise<User[]> {
    return this.userRepository.findAll(filters);
  }

  public async getUserDetail(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new DomainError('NOT_FOUND', `No existe un usuario con identificador ${id}.`);
    }
    return user;
  }

  public async updateUser(id: string, changes: IUpdateUserDTO): Promise<User> {
    await this.getUserDetail(id);

    const clean: IUpdateUserDTO = {};
    if (changes.nombre !== undefined) {
      clean.nombre = this.cleanName(changes.nombre);
    }
    if (changes.email !== undefined) {
      const email = this.normalizeEmail(changes.email);
      const owner = await this.userRepository.findByEmail(email);
      if (owner && owner.id !== id) {
        throw new DomainError('CONFLICT', `Ya existe un usuario con el correo ${email}.`);
      }
      clean.email = email;
    }
    if (changes.activo !== undefined) {
      clean.activo = changes.activo;
    }
    if (Object.keys(clean).length === 0) {
      throw new DomainError('VALIDATION_ERROR', 'No se enviaron cambios para el usuario.');
    }

    const updated = await this.userRepository.update(id, clean);
    return updated ?? this.getUserDetail(id);
  }

  /** Eliminación lógica: el usuario se desactiva, no se borra (conserva su historial). */
  public async deactivateUser(id: string): Promise<User> {
    return this.updateUser(id, { activo: false });
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  private cleanName(nombre: string): string {
    const clean = nombre.trim();
    if (clean === '') {
      throw new DomainError('VALIDATION_ERROR', 'El nombre no puede estar vacío.');
    }
    return clean;
  }
}
