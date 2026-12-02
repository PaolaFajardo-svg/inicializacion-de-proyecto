import type { Incident as IncidentRow, PrismaClient } from '@prisma/client';
import {
  ICreateIncidentDTO,
  INCIDENT_PRIORITIES,
  INCIDENT_STATUSES,
  IncidentStatus
} from '../dtos/incident.dto';
import { asCatalogValue, rethrowWriteError } from '../db/prisma-errors';
import { Incident, IncidentFilters, IncidentRepository } from './incident.repository';

const toIncident = (row: IncidentRow): Incident => ({
  id: Number(row.id),
  equipmentId: row.equipmentId,
  reportedBy: row.reportedBy,
  descripcion: row.descripcion,
  prioridad: asCatalogValue(row.prioridad, INCIDENT_PRIORITIES, 'Prioridad de novedad'),
  estado: asCatalogValue(row.estado, INCIDENT_STATUSES, 'Estado de novedad'),
  createdAt: row.createdAt.toISOString(),
  resolvedAt: row.resolvedAt ? row.resolvedAt.toISOString() : null,
  resolvedBy: row.resolvedBy
});

export class PrismaIncidentRepository implements IncidentRepository {
  constructor(private readonly db: PrismaClient) {}

  public async create(input: ICreateIncidentDTO): Promise<Incident> {
    try {
      const row = await this.db.incident.create({
        data: {
          equipmentId: input.equipmentId,
          reportedBy: input.reportedBy,
          descripcion: input.descripcion,
          prioridad: input.prioridad
        }
      });
      return toIncident(row);
    } catch (error) {
      return rethrowWriteError(error, { reference: 'El equipo o el reportante indicados no existen.' });
    }
  }

  public async findAll(filters: IncidentFilters = {}): Promise<Incident[]> {
    const rows = await this.db.incident.findMany({
      where: {
        estado: filters.estado,
        prioridad: filters.prioridad,
        equipmentId: filters.equipmentId
      },
      orderBy: { id: 'asc' }
    });
    return rows.map(toIncident);
  }

  public async findById(id: number): Promise<Incident | null> {
    const row = await this.db.incident.findUnique({ where: { id: BigInt(id) } });
    return row ? toIncident(row) : null;
  }

  /** Cambio de estado condicional (UPDATE ... WHERE estado = esperado); al resolver guarda fecha y responsable. */
  public async updateStatus(
    id: number,
    expectedStatus: IncidentStatus,
    status: IncidentStatus,
    resolvedBy?: string
  ): Promise<Incident | null> {
    try {
      const resolved = status === 'RESUELTA';
      const result = await this.db.incident.updateMany({
        where: { id: BigInt(id), estado: expectedStatus },
        data: {
          estado: status,
          ...(resolved ? { resolvedAt: new Date(), resolvedBy: resolvedBy ?? null } : {})
        }
      });
      return result.count === 0 ? null : this.findById(id);
    } catch (error) {
      return rethrowWriteError(error, { reference: 'El responsable indicado no existe.' });
    }
  }
}
