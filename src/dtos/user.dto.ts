export const USER_ROLES = ['ADMIN', 'GUARDA', 'INSTRUCTOR'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface ICreateUserDTO {
  email: string;
  nombre: string;
  rol: UserRole;
}

// El rol no se edita por HTTP: requiere identidad autenticada (pendiente de OAuth).
export interface IUpdateUserDTO {
  email?: string;
  nombre?: string;
  activo?: boolean;
}
