import { InMemoryUserRepository } from './repositories/in-memory-user.repository';
import { InMemoryRoomRepository } from './repositories/in-memory-enviorment.repository';
import { InMemoryEquipmentRepository } from './repositories/in-memory-equipment.repository';
import { InMemoryLoanRepository } from './repositories/in-memory-loan.repository';
import { InMemoryIncidentRepository } from './repositories/in-memory-incident.repository';
import { PrismaUserRepository } from './repositories/prisma-user.repository';
import { PrismaRoomRepository } from './repositories/prisma-enviorment.repository';
import { PrismaEquipmentRepository } from './repositories/prisma-equipment.repository';
import { PrismaLoanRepository } from './repositories/prisma-loan.repository';
import { PrismaIncidentRepository } from './repositories/prisma-incident.repository';
import { UserRepository } from './repositories/user.repository';
import { RoomRepository } from './repositories/enviorment.repository';
import { EquipmentRepository } from './repositories/equipment.repository';
import { LoanRepository } from './repositories/loan.repository';
import { IncidentRepository } from './repositories/incident.repository';
import { UserService } from './services/user.service';
import { RoomService } from './services/enviorment.service';
import { EquipmentService } from './services/equipment.service';
import { LoanService } from './services/loan.service';
import { IncidentService } from './services/incident.service';
import { DashboardService } from './services/dashboard.service';

interface Repositories {
  users: UserRepository;
  rooms: RoomRepository;
  equipment: EquipmentRepository;
  loans: LoanRepository;
  incidents: IncidentRepository;
}

// REPOSITORY_DRIVER=memory usa los repositorios en memoria (sin base de datos); cualquier otro valor usa PostgreSQL.
const usePrisma = process.env.REPOSITORY_DRIVER !== 'memory';

// El cliente de Prisma se carga solo en modo PostgreSQL: así el modo memoria y las pruebas no lo necesitan.
const loadDatabase = () => require('./db/prisma') as typeof import('./db/prisma');

const createRepositories = (): Repositories => {
  if (!usePrisma) {
    return {
      users: new InMemoryUserRepository(),
      rooms: new InMemoryRoomRepository(),
      equipment: new InMemoryEquipmentRepository(),
      loans: new InMemoryLoanRepository(),
      incidents: new InMemoryIncidentRepository()
    };
  }
  const db = loadDatabase().getPrisma();
  return {
    users: new PrismaUserRepository(db),
    rooms: new PrismaRoomRepository(db),
    equipment: new PrismaEquipmentRepository(db),
    loans: new PrismaLoanRepository(db),
    incidents: new PrismaIncidentRepository(db)
  };
};

// Los repositorios se crean una sola vez y se comparten entre servicios.
const repositories = createRepositories();

export const userService = new UserService(repositories.users);
export const roomService = new RoomService(repositories.rooms, repositories.equipment);
export const equipmentService = new EquipmentService(repositories.equipment, repositories.rooms);
export const loanService = new LoanService(repositories.loans);
export const incidentService = new IncidentService(
  repositories.incidents,
  repositories.equipment,
  repositories.users
);
export const dashboardService = new DashboardService(
  repositories.users,
  repositories.rooms,
  repositories.equipment,
  repositories.loans,
  repositories.incidents
);

export const connectDatabase = async (): Promise<void> => {
  if (usePrisma) {
    await loadDatabase().getPrisma().$connect();
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  if (usePrisma) {
    await loadDatabase().disconnectPrisma();
  }
};
