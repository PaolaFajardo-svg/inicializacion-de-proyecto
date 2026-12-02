import { EquipmentType, ICreateEquipmentDTO, IUpdateEquipmentDTO } from '../dtos/equipment.dto';
import { DomainError } from '../errors/domain.error';
import {
  Equipment,
  EquipmentFilters,
  EquipmentRepository
} from '../repositories/equipment.repository';
import { Room, RoomRepository } from '../repositories/enviorment.repository';

export class EquipmentService {
  constructor(
    private readonly equipmentRepository: EquipmentRepository,
    private readonly roomRepository: RoomRepository
  ) {}

  public async createEquipment(input: ICreateEquipmentDTO): Promise<Equipment> {
    const placaSena = this.cleanText(input.placaSena, 'La placa SENA');
    const codigoActivo = this.cleanText(input.codigoActivo, 'El código de activo');

    await this.assertUniqueCodes(placaSena, codigoActivo);

    const room = await this.getOperativeRoom(input.roomId);
    await this.assertRoomHasCapacity(room, input.tipo);

    return this.equipmentRepository.create({
      placaSena,
      codigoActivo,
      tipo: input.tipo,
      roomId: input.roomId.toLowerCase()
    });
  }

  public async getEquipments(filters: EquipmentFilters = {}): Promise<Equipment[]> {
    return this.equipmentRepository.findAll({
      ...filters,
      roomId: filters.roomId?.toLowerCase()
    });
  }

  public async getEquipmentDetail(id: string): Promise<Equipment> {
    const equipment = await this.equipmentRepository.findById(id);
    if (!equipment) {
      throw new DomainError('NOT_FOUND', `No existe un equipo con identificador ${id}.`);
    }
    return equipment;
  }

  /**
   * Un único PATCH cubre: datos del activo, cambio de estado (FUERA_DE_SERVICIO = retiro)
   * y traslado (roomId). Las reglas del traslado se evalúan con el estado actual del equipo.
   */
  public async updateEquipment(id: string, changes: IUpdateEquipmentDTO): Promise<Equipment> {
    const current = await this.getEquipmentDetail(id);

    const clean: IUpdateEquipmentDTO = {};
    if (changes.placaSena !== undefined) {
      clean.placaSena = this.cleanText(changes.placaSena, 'La placa SENA');
    }
    if (changes.codigoActivo !== undefined) {
      clean.codigoActivo = this.cleanText(changes.codigoActivo, 'El código de activo');
    }
    if (changes.tipo !== undefined) {
      clean.tipo = changes.tipo;
    }
    if (changes.estado !== undefined) {
      clean.estado = changes.estado;
    }
    if (changes.roomId !== undefined) {
      clean.roomId = changes.roomId.toLowerCase();
    }
    if (Object.keys(clean).length === 0) {
      throw new DomainError('VALIDATION_ERROR', 'No se enviaron cambios para el equipo.');
    }

    await this.assertUniqueCodes(clean.placaSena, clean.codigoActivo, id);

    const finalType = clean.tipo ?? current.tipo;
    const isMoving = clean.roomId !== undefined && clean.roomId !== current.roomId;

    if (isMoving) {
      if (current.estado === 'FUERA_DE_SERVICIO') {
        throw new DomainError(
          'CONFLICT',
          'Un equipo fuera de servicio no puede trasladarse sin una operación autorizada.'
        );
      }
      const destination = await this.getOperativeRoom(clean.roomId as string);
      await this.assertRoomHasCapacity(destination, finalType);
    } else {
      delete clean.roomId;
      if (clean.tipo === 'COMPUTADOR' && current.tipo !== 'COMPUTADOR') {
        const room = await this.getRoom(current.roomId);
        await this.assertRoomHasCapacity(room, 'COMPUTADOR');
      }
    }

    const updated = await this.equipmentRepository.update(id, clean);
    return updated ?? this.getEquipmentDetail(id);
  }

  private async getRoom(roomId: string): Promise<Room> {
    const room = await this.roomRepository.findById(roomId.toLowerCase());
    if (!room) {
      throw new DomainError('NOT_FOUND', `No existe un ambiente con identificador ${roomId}.`);
    }
    return room;
  }

  private async getOperativeRoom(roomId: string): Promise<Room> {
    const room = await this.getRoom(roomId);
    if (room.estado !== 'OPERATIVO') {
      throw new DomainError(
        'CONFLICT',
        `El ambiente "${room.nombre}" no está operativo (estado ${room.estado}).`
      );
    }
    return room;
  }

  private async assertRoomHasCapacity(room: Room, tipo: EquipmentType): Promise<void> {
    if (tipo !== 'COMPUTADOR') {
      return;
    }
    const installed = await this.equipmentRepository.countByRoom(room.id, 'COMPUTADOR');
    if (installed >= room.capacidadPcs) {
      throw new DomainError(
        'CONFLICT',
        `El ambiente "${room.nombre}" ya alcanzó su capacidad de ${room.capacidadPcs} computadores.`
      );
    }
  }

  private async assertUniqueCodes(
    placaSena?: string,
    codigoActivo?: string,
    currentId?: string
  ): Promise<void> {
    if (placaSena !== undefined) {
      const owner = await this.equipmentRepository.findByPlacaSena(placaSena);
      if (owner && owner.id !== currentId) {
        throw new DomainError('CONFLICT', `Ya existe un equipo con la placa SENA ${placaSena}.`);
      }
    }
    if (codigoActivo !== undefined) {
      const owner = await this.equipmentRepository.findByCodigoActivo(codigoActivo);
      if (owner && owner.id !== currentId) {
        throw new DomainError('CONFLICT', `Ya existe un equipo con el código de activo ${codigoActivo}.`);
      }
    }
  }

  private cleanText(value: string, label: string): string {
    const clean = value.trim();
    if (clean === '') {
      throw new DomainError('VALIDATION_ERROR', `${label} no puede estar vacío.`);
    }
    return clean;
  }
}
