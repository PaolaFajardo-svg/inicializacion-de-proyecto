import { randomUUID } from 'crypto';
import {
  EquipmentType,
  ICreateEquipmentDTO,
  IUpdateEquipmentDTO
} from '../dtos/equipment.dto';
import { Equipment, EquipmentFilters, EquipmentRepository } from './equipment.repository';

export class InMemoryEquipmentRepository implements EquipmentRepository {
  private readonly equipments = new Map<string, Equipment>();

  public async create(input: ICreateEquipmentDTO): Promise<Equipment> {
    const equipment: Equipment = { ...input, id: randomUUID(), estado: 'OPERATIVO' };
    this.equipments.set(equipment.id, equipment);
    return { ...equipment };
  }

  public async findAll(filters: EquipmentFilters = {}): Promise<Equipment[]> {
    return [...this.equipments.values()]
      .filter((item) => filters.roomId === undefined || item.roomId === filters.roomId)
      .filter((item) => filters.estado === undefined || item.estado === filters.estado)
      .filter((item) => filters.tipo === undefined || item.tipo === filters.tipo)
      .map((item) => ({ ...item }));
  }

  public async findById(id: string): Promise<Equipment | null> {
    const item = this.equipments.get(id);
    return item ? { ...item } : null;
  }

  public async findByPlacaSena(placaSena: string): Promise<Equipment | null> {
    return this.findOne((item) => item.placaSena.toLowerCase() === placaSena.toLowerCase());
  }

  public async findByCodigoActivo(codigoActivo: string): Promise<Equipment | null> {
    return this.findOne((item) => item.codigoActivo.toLowerCase() === codigoActivo.toLowerCase());
  }

  public async update(id: string, changes: IUpdateEquipmentDTO): Promise<Equipment | null> {
    return this.replace(id, changes);
  }

  public async countByRoom(roomId: string, tipo?: EquipmentType): Promise<number> {
    return [...this.equipments.values()].filter(
      (item) => item.roomId === roomId && (tipo === undefined || item.tipo === tipo)
    ).length;
  }

  private findOne(predicate: (item: Equipment) => boolean): Equipment | null {
    for (const item of this.equipments.values()) {
      if (predicate(item)) {
        return { ...item };
      }
    }
    return null;
  }

  private replace(id: string, changes: Partial<Equipment>): Equipment | null {
    const current = this.equipments.get(id);
    if (!current) {
      return null;
    }
    const updated: Equipment = { ...current, ...changes };
    this.equipments.set(id, updated);
    return { ...updated };
  }
}
