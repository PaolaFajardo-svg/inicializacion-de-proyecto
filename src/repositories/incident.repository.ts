import {
  ICreateIncidentDTO,
  IncidentPriority,
  IncidentStatus
} from '../dtos/incident.dto';

export interface Incident extends ICreateIncidentDTO {
  id: number;
  estado: IncidentStatus;
  createdAt: string;
  resolvedAt: string | null;
  resolvedBy: string | null;
}

export interface IncidentFilters {
  estado?: IncidentStatus;
  prioridad?: IncidentPriority;
  equipmentId?: string;
}

export interface IncidentRepository {
  create(input: ICreateIncidentDTO): Promise<Incident>;
  findAll(filters?: IncidentFilters): Promise<Incident[]>;
  findById(id: number): Promise<Incident | null>;
  updateStatus(
    id: number,
    expectedStatus: IncidentStatus,
    status: IncidentStatus,
    resolvedBy?: string
  ): Promise<Incident | null>;
}
