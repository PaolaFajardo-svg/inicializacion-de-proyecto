import {
  IDashboardSummary,
  IIncidentsDashboard,
  IRoomDashboard
} from '../dtos/dashboard.dto';
import { ROOM_STATUSES } from '../dtos/enviorment.dto';
import { EQUIPMENT_STATUSES, EQUIPMENT_TYPES } from '../dtos/equipment.dto';
import { INCIDENT_PRIORITIES, INCIDENT_STATUSES } from '../dtos/incident.dto';
import { USER_ROLES } from '../dtos/user.dto';
import { DomainError } from '../errors/domain.error';
import { EquipmentRepository } from '../repositories/equipment.repository';
import { RoomRepository } from '../repositories/enviorment.repository';
import { Incident, IncidentRepository } from '../repositories/incident.repository';
import { LoanRepository } from '../repositories/loan.repository';
import { UserRepository } from '../repositories/user.repository';

const priorityRank: Record<Incident['prioridad'], number> = { ALTA: 3, MEDIA: 2, BAJA: 1 };

/**
 * Servicio de solo lectura: calcula los indicadores desde los repositorios actuales.
 * No duplica datos ni mantiene contadores propios.
 * Definiciones: "creadosHoy" = préstamos con createdAt en el día calendario UTC actual;
 * "abiertas" = novedades que no están RESUELTA.
 */
export class DashboardService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly roomRepository: RoomRepository,
    private readonly equipmentRepository: EquipmentRepository,
    private readonly loanRepository: LoanRepository,
    private readonly incidentRepository: IncidentRepository
  ) {}

  public async getSummary(): Promise<IDashboardSummary> {
    const [users, rooms, equipment, loans, incidents] = await Promise.all([
      this.userRepository.findAll(),
      this.roomRepository.findAll(),
      this.equipmentRepository.findAll(),
      this.loanRepository.findAll(),
      this.incidentRepository.findAll()
    ]);

    const today = new Date().toISOString().slice(0, 10);
    const loansByStatus = this.countBy(loans, (l) => l.estado, ['PENDIENTE_APROBACION', 'APROBADO_Y_FIRMADO'] as const);
    const incidentsByStatus = this.countBy(incidents, (i) => i.estado, INCIDENT_STATUSES);

    return {
      generatedAt: new Date().toISOString(),
      users: {
        total: users.length,
        activos: users.filter((u) => u.activo).length,
        porRol: this.countBy(users, (u) => u.rol, USER_ROLES)
      },
      rooms: {
        total: rooms.length,
        porEstado: this.countBy(rooms, (r) => r.estado, ROOM_STATUSES)
      },
      equipment: {
        total: equipment.length,
        porEstado: this.countBy(equipment, (e) => e.estado, EQUIPMENT_STATUSES),
        porTipo: this.countBy(equipment, (e) => e.tipo, EQUIPMENT_TYPES)
      },
      loans: {
        total: loans.length,
        creadosHoy: loans.filter((l) => l.createdAt.slice(0, 10) === today).length,
        porEstado: loansByStatus,
        pendientesDeAprobacion: loansByStatus.PENDIENTE_APROBACION
      },
      incidents: {
        total: incidents.length,
        abiertas: incidents.length - incidentsByStatus.RESUELTA,
        porEstado: incidentsByStatus,
        porPrioridad: this.countBy(incidents, (i) => i.prioridad, INCIDENT_PRIORITIES)
      }
    };
  }

  public async getRoomDashboard(roomId: string): Promise<IRoomDashboard> {
    const id = roomId.toLowerCase();
    const room = await this.roomRepository.findById(id);
    if (!room) {
      throw new DomainError('NOT_FOUND', `No existe un ambiente con identificador ${roomId}.`);
    }

    const equipment = await this.equipmentRepository.findAll({ roomId: id });
    const loans = await this.loanRepository.findAll({ roomId: id });
    const equipmentIds = new Set(equipment.map((e) => e.id));
    const incidents = await this.incidentRepository.findAll();

    const installed = equipment.filter((e) => e.tipo === 'COMPUTADOR').length;

    return {
      generatedAt: new Date().toISOString(),
      room,
      equipo: {
        total: equipment.length,
        porEstado: this.countBy(equipment, (e) => e.estado, EQUIPMENT_STATUSES)
      },
      computadores: {
        instalados: installed,
        capacidad: room.capacidadPcs,
        ocupacionPorcentaje:
          room.capacidadPcs === 0 ? null : Math.round((installed / room.capacidadPcs) * 100)
      },
      prestamos: {
        total: loans.length,
        pendientesDeAprobacion: loans.filter((l) => l.estado === 'PENDIENTE_APROBACION').length
      },
      novedadesAbiertas: incidents.filter(
        (i) => equipmentIds.has(i.equipmentId) && i.estado !== 'RESUELTA'
      ).length
    };
  }

  public async getIncidentsDashboard(): Promise<IIncidentsDashboard> {
    const incidents = await this.incidentRepository.findAll();

    return {
      generatedAt: new Date().toISOString(),
      porEstado: this.countBy(incidents, (i) => i.estado, INCIDENT_STATUSES),
      porPrioridad: this.countBy(incidents, (i) => i.prioridad, INCIDENT_PRIORITIES),
      abiertasOrdenadas: incidents
        .filter((i) => i.estado !== 'RESUELTA')
        .sort(
          (a, b) =>
            priorityRank[b.prioridad] - priorityRank[a.prioridad] ||
            a.createdAt.localeCompare(b.createdAt)
        )
    };
  }

  /** Cuenta por clave e incluye en 0 las claves del catálogo que no aparecen. */
  private countBy<T, K extends string>(
    items: T[],
    keyOf: (item: T) => K,
    catalog: readonly K[]
  ): Record<K, number> {
    const result = Object.fromEntries(catalog.map((key) => [key, 0])) as Record<K, number>;
    for (const item of items) {
      result[keyOf(item)] += 1;
    }
    return result;
  }
}
