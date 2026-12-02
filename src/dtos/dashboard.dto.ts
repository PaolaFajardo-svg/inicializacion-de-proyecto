import { EquipmentStatus, EquipmentType } from './equipment.dto';
import { IncidentPriority, IncidentStatus } from './incident.dto';
import { RoomStatus } from './enviorment.dto';
import { UserRole } from './user.dto';
import { LoanStatus } from '../repositories/loan.repository';
import { Room } from '../repositories/enviorment.repository';
import { Incident } from '../repositories/incident.repository';

// El panel es una consulta derivada: no tiene entidad propia ni DTO de entrada.
export interface IDashboardSummary {
  generatedAt: string;
  users: { total: number; activos: number; porRol: Record<UserRole, number> };
  rooms: { total: number; porEstado: Record<RoomStatus, number> };
  equipment: {
    total: number;
    porEstado: Record<EquipmentStatus, number>;
    porTipo: Record<EquipmentType, number>;
  };
  loans: {
    total: number;
    creadosHoy: number;
    porEstado: Record<LoanStatus, number>;
    pendientesDeAprobacion: number;
  };
  incidents: {
    total: number;
    abiertas: number;
    porEstado: Record<IncidentStatus, number>;
    porPrioridad: Record<IncidentPriority, number>;
  };
}

export interface IRoomDashboard {
  generatedAt: string;
  room: Room;
  equipo: { total: number; porEstado: Record<EquipmentStatus, number> };
  computadores: { instalados: number; capacidad: number; ocupacionPorcentaje: number | null };
  prestamos: { total: number; pendientesDeAprobacion: number };
  novedadesAbiertas: number;
}

export interface IIncidentsDashboard {
  generatedAt: string;
  porEstado: Record<IncidentStatus, number>;
  porPrioridad: Record<IncidentPriority, number>;
  abiertasOrdenadas: Incident[];
}
