import {
  ICreateIncidentDTO,
  IncidentStatus,
  IUpdateIncidentStatusDTO
} from '../dtos/incident.dto';
import { DomainError } from '../errors/domain.error';
import { EquipmentRepository } from '../repositories/equipment.repository';
import {
  Incident,
  IncidentFilters,
  IncidentRepository
} from '../repositories/incident.repository';
import { UserRepository } from '../repositories/user.repository';

// Transiciones permitidas: PENDIENTE -> EN_PROCESO -> RESUELTA (reabrir requeriría otra acción explícita).
const allowedTransitions: Partial<Record<IncidentStatus, IncidentStatus>> = {
  PENDIENTE: 'EN_PROCESO',
  EN_PROCESO: 'RESUELTA'
};

export class IncidentService {
  constructor(
    private readonly incidentRepository: IncidentRepository,
    private readonly equipmentRepository: EquipmentRepository,
    private readonly userRepository: UserRepository
  ) {}

  public async createIncident(input: ICreateIncidentDTO): Promise<Incident> {
    const descripcion = input.descripcion.trim();
    if (descripcion === '') {
      throw new DomainError('VALIDATION_ERROR', 'La descripción de la novedad no puede estar vacía.');
    }

    const equipmentId = input.equipmentId.toLowerCase();
    if (!(await this.equipmentRepository.findById(equipmentId))) {
      throw new DomainError('NOT_FOUND', `No existe un equipo con identificador ${input.equipmentId}.`);
    }

    const reporterId = input.reportedBy.toLowerCase();
    await this.assertActiveUser(reporterId, 'reportante');

    return this.incidentRepository.create({
      equipmentId,
      reportedBy: reporterId,
      descripcion,
      prioridad: input.prioridad
    });
  }

  public async getIncidents(filters: IncidentFilters = {}): Promise<Incident[]> {
    return this.incidentRepository.findAll({
      ...filters,
      equipmentId: filters.equipmentId?.toLowerCase()
    });
  }

  public async getIncidentDetail(id: number): Promise<Incident> {
    this.validateId(id);
    const incident = await this.incidentRepository.findById(id);
    if (!incident) {
      throw new DomainError('NOT_FOUND', `No existe una novedad con identificador ${id}.`);
    }
    return incident;
  }

  public async updateIncidentStatus(
    id: number,
    input: IUpdateIncidentStatusDTO
  ): Promise<Incident> {
    const current = await this.getIncidentDetail(id);

    if (allowedTransitions[current.estado] !== input.estado) {
      throw new DomainError(
        'CONFLICT',
        `La transición de ${current.estado} a ${input.estado} no está permitida.`
      );
    }

    let resolvedBy: string | undefined;
    if (input.estado === 'RESUELTA') {
      if (!input.resolvedBy) {
        throw new DomainError(
          'VALIDATION_ERROR',
          'Para resolver una novedad se debe indicar resolvedBy (responsable).'
        );
      }
      resolvedBy = input.resolvedBy.toLowerCase();
      await this.assertActiveUser(resolvedBy, 'responsable');
    }

    const updated = await this.incidentRepository.updateStatus(
      id,
      current.estado,
      input.estado,
      resolvedBy
    );
    if (!updated) {
      // Otro proceso cambió el estado entre la lectura y la escritura.
      throw new DomainError('CONFLICT', 'El estado de la novedad cambió; vuelve a consultarla.');
    }
    return updated;
  }

  private async assertActiveUser(userId: string, role: string): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new DomainError('NOT_FOUND', `No existe el usuario ${role} con identificador ${userId}.`);
    }
    if (!user.activo) {
      throw new DomainError('CONFLICT', `El usuario ${role} está inactivo.`);
    }
  }

  private validateId(id: number): void {
    if (!Number.isInteger(id) || id <= 0) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador de la novedad debe ser un entero positivo.'
      );
    }
  }
}
