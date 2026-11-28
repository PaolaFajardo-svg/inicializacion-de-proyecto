import { ICreateIncidentDTO, IncidentStatus } from '../dtos/incident.dto';
import { Incident, IncidentFilters, IncidentRepository } from './incident.repository';

export class InMemoryIncidentRepository implements IncidentRepository {
  private readonly incidents = new Map<number, Incident>();
  private nextId = 1;

  public async create(input: ICreateIncidentDTO): Promise<Incident> {
    const incident: Incident = {
      ...input,
      id: this.nextId++,
      estado: 'PENDIENTE',
      createdAt: new Date().toISOString(),
      resolvedAt: null,
      resolvedBy: null
    };
    this.incidents.set(incident.id, incident);
    return { ...incident };
  }

  public async findAll(filters: IncidentFilters = {}): Promise<Incident[]> {
    return [...this.incidents.values()]
      .filter((item) => filters.estado === undefined || item.estado === filters.estado)
      .filter((item) => filters.prioridad === undefined || item.prioridad === filters.prioridad)
      .filter((item) => filters.equipmentId === undefined || item.equipmentId === filters.equipmentId)
      .map((item) => ({ ...item }));
  }

  public async findById(id: number): Promise<Incident | null> {
    const incident = this.incidents.get(id);
    return incident ? { ...incident } : null;
  }

  public async updateStatus(
    id: number,
    expectedStatus: IncidentStatus,
    status: IncidentStatus,
    resolvedBy?: string
  ): Promise<Incident | null> {
    const current = this.incidents.get(id);
    if (!current || current.estado !== expectedStatus) {
      return null;
    }
    const resolved = status === 'RESUELTA';
    const updated: Incident = {
      ...current,
      estado: status,
      resolvedAt: resolved ? new Date().toISOString() : current.resolvedAt,
      resolvedBy: resolved ? resolvedBy ?? null : current.resolvedBy
    };
    this.incidents.set(id, updated);
    return { ...updated };
  }
}
