import { ICreateRoomDTO, IUpdateRoomDTO } from '../dtos/enviorment.dto';
import { DomainError } from '../errors/domain.error';
import { EquipmentRepository } from '../repositories/equipment.repository';
import { Room, RoomFilters, RoomRepository } from '../repositories/enviorment.repository';

export class RoomService {
  constructor(
    private readonly roomRepository: RoomRepository,
    private readonly equipmentRepository: EquipmentRepository
  ) {}

  public async createRoom(input: ICreateRoomDTO): Promise<Room> {
    const nombre = this.cleanText(input.nombre, 'El nombre del ambiente');
    const bloque = this.cleanText(input.bloque, 'El bloque');
    this.assertCapacity(input.capacidadPcs);

    await this.assertUniqueName(nombre);

    return this.roomRepository.create({
      nombre,
      bloque,
      capacidadPcs: input.capacidadPcs,
      estado: input.estado ?? 'OPERATIVO'
    });
  }

  public async getRooms(filters: RoomFilters = {}): Promise<Room[]> {
    return this.roomRepository.findAll(filters);
  }

  public async getRoomDetail(id: string): Promise<Room> {
    const room = await this.roomRepository.findById(id);
    if (!room) {
      throw new DomainError('NOT_FOUND', `No existe un ambiente con identificador ${id}.`);
    }
    return room;
  }

  public async updateRoom(id: string, changes: IUpdateRoomDTO): Promise<Room> {
    await this.getRoomDetail(id);

    const clean: IUpdateRoomDTO = {};
    if (changes.nombre !== undefined) {
      clean.nombre = this.cleanText(changes.nombre, 'El nombre del ambiente');
      await this.assertUniqueName(clean.nombre, id);
    }
    if (changes.bloque !== undefined) {
      clean.bloque = this.cleanText(changes.bloque, 'El bloque');
    }
    if (changes.capacidadPcs !== undefined) {
      this.assertCapacity(changes.capacidadPcs);
      const installed = await this.equipmentRepository.countByRoom(id, 'COMPUTADOR');
      if (changes.capacidadPcs < installed) {
        throw new DomainError(
          'CONFLICT',
          `No se puede reducir la capacidad a ${changes.capacidadPcs}: hay ${installed} computadores instalados.`
        );
      }
      clean.capacidadPcs = changes.capacidadPcs;
    }
    if (changes.estado !== undefined) {
      clean.estado = changes.estado;
    }
    if (Object.keys(clean).length === 0) {
      throw new DomainError('VALIDATION_ERROR', 'No se enviaron cambios para el ambiente.');
    }

    const updated = await this.roomRepository.update(id, clean);
    return updated ?? this.getRoomDetail(id);
  }

  private async assertUniqueName(nombre: string, currentId?: string): Promise<void> {
    const owner = await this.roomRepository.findByNombre(nombre);
    if (owner && owner.id !== currentId) {
      throw new DomainError('CONFLICT', `Ya existe un ambiente llamado "${nombre}".`);
    }
  }

  private assertCapacity(capacidadPcs: number): void {
    if (!Number.isInteger(capacidadPcs) || capacidadPcs < 0) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'La capacidad de PCs debe ser un entero mayor o igual a cero.'
      );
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
