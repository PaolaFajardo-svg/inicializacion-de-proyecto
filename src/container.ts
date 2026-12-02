import { InMemoryUserRepository } from './repositories/in-memory-user.repository';
import { InMemoryRoomRepository } from './repositories/in-memory-enviorment.repository';
import { InMemoryEquipmentRepository } from './repositories/in-memory-equipment.repository';
import { InMemoryLoanRepository } from './repositories/in-memory-loan.repository';
import { InMemoryIncidentRepository } from './repositories/in-memory-incident.repository';
import { UserService } from './services/user.service';
import { RoomService } from './services/enviorment.service';
import { EquipmentService } from './services/equipment.service';
import { LoanService } from './services/loan.service';
import { IncidentService } from './services/incident.service';
import { DashboardService } from './services/dashboard.service';

// Los repositorios se crean una sola vez y se comparten entre servicios.
const userRepository = new InMemoryUserRepository();
const roomRepository = new InMemoryRoomRepository();
const equipmentRepository = new InMemoryEquipmentRepository();
const loanRepository = new InMemoryLoanRepository();
const incidentRepository = new InMemoryIncidentRepository();

export const userService = new UserService(userRepository);
export const roomService = new RoomService(roomRepository, equipmentRepository);
export const equipmentService = new EquipmentService(equipmentRepository, roomRepository);
export const loanService = new LoanService(loanRepository);
export const incidentService = new IncidentService(
  incidentRepository,
  equipmentRepository,
  userRepository
);
export const dashboardService = new DashboardService(
  userRepository,
  roomRepository,
  equipmentRepository,
  loanRepository,
  incidentRepository
);
