import type { Equipment as EquipmentRow, PrismaClient } from '@prisma/client';
import {
  EQUIPMENT_STATUSES,
  EQUIPMENT_TYPES,
  EquipmentType,
  ICreateEquipmentDTO,
  IUpdateEquipmentDTO
} from '../dtos/equipment.dto';
import { asCatalogValue, isRecordNotFound, rethrowWriteError } from '../db/prisma-errors';
import { Equipment, EquipmentFilters, EquipmentRepository } from './equipment.repository';

const toEquipment = (row: EquipmentRow): Equipment => ({
  id: row.id,
  placaSena: row.placaSena,
  codigoActivo: row.codigoActivo,
  tipo: asCatalogValue(row.tipo, EQUIPMENT_TYPES, 'Tipo de equipo'),
  roomId: row.roomId,
  estado: asCatalogValue(row.estado, EQUIPMENT_STATUSES, 'Estado de equipo')
});

const messages = {
  unique: 'Ya existe un equipo con esa placa SENA o código de activo.',
  reference: 'El ambiente indicado no existe.'
};

export class PrismaEquipmentRepository implements EquipmentRepository {
  constructor(private readonly db: PrismaClient) {}

  public async create(input: ICreateEquipmentDTO): Promise<Equipment> {
    try {
      const row = await this.db.equipment.create({
        data: {
          placaSena: input.placaSena,
          codigoActivo: input.codigoActivo,
          tipo: input.tipo,
          roomId: input.roomId
        }
      });
      return toEquipment(row);
    } catch (error) {
      return rethrowWriteError(error, messages);
    }
  }

  public async findAll(filters: EquipmentFilters = {}): Promise<Equipment[]> {
    const rows = await this.db.equipment.findMany({
      where: { roomId: filters.roomId, estado: filters.estado, tipo: filters.tipo },
      orderBy: { placaSena: 'asc' }
    });
    return rows.map(toEquipment);
  }

  public async findById(id: string): Promise<Equipment | null> {
    const row = await this.db.equipment.findUnique({ where: { id } });
    return row ? toEquipment(row) : null;
  }

  public async findByPlacaSena(placaSena: string): Promise<Equipment | null> {
    const row = await this.db.equipment.findFirst({
      where: { placaSena: { equals: placaSena, mode: 'insensitive' } }
    });
    return row ? toEquipment(row) : null;
  }

  public async findByCodigoActivo(codigoActivo: string): Promise<Equipment | null> {
    const row = await this.db.equipment.findFirst({
      where: { codigoActivo: { equals: codigoActivo, mode: 'insensitive' } }
    });
    return row ? toEquipment(row) : null;
  }

  public async update(id: string, changes: IUpdateEquipmentDTO): Promise<Equipment | null> {
    try {
      const row = await this.db.equipment.update({ where: { id }, data: changes });
      return toEquipment(row);
    } catch (error) {
      if (isRecordNotFound(error)) {
        return null;
      }
      return rethrowWriteError(error, messages);
    }
  }

  public async countByRoom(roomId: string, tipo?: EquipmentType): Promise<number> {
    return this.db.equipment.count({ where: { roomId, tipo } });
  }
}
