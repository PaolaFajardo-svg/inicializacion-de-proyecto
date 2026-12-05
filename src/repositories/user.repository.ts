import { ICreateUserDTO, IUpdateUserDTO, UserRole } from '../dtos/user.dto';


export interface User {
  id: string;
  email: string;
  nombre: string;
  rol: UserRole;
  activo: boolean;
  createdAt: string;
}
export interface UserWithPassword extends User {
  passwordHash: string | null;
}

export interface UserFilters {
  rol?: UserRole;
  activo?: boolean;
}

export interface UserRepository {
  create(input: ICreateUserDTO): Promise<User>;
  findAll(filters?: UserFilters): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  update(id: string, changes: IUpdateUserDTO): Promise<User | null>;
  findWithPasswordByEmail(email: string): Promise<UserWithPassword | null>;
}
