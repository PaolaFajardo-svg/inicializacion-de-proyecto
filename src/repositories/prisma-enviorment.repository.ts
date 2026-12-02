import type { PrismaClient, Room as RoomRow } from '@prisma/client';
import { IUpdateRoomDTO, ROOM_STATUSES } from '../dtos/enviorment.dto';
import { asCatalogValue, isRecordNotFound, rethrowWriteError } from '../db/prisma-errors';
import { NewRoom, Room, RoomFilters, RoomRepository } from './enviorment.repository';

const toRoom = (row: RoomRow): Room => ({
  id: row.id,
  nombre: row.nombre,
  bloque: row.bloque,
  capacidadPcs: row.capacidadPcs,
  estado: asCatalogValue(row.estado, ROOM_STATUSES, 'Estado de ambiente')
});

const UNIQUE_NAME = 'Ya existe un ambiente con ese nombre.';

export class PrismaRoomRepository implements RoomRepository {
  constructor(private readonly db: PrismaClient) {}

  public async create(input: NewRoom): Promise<Room> {
    try {
      const row = await this.db.room.create({
        data: {
          nombre: input.nombre,
          bloque: input.bloque,
          capacidadPcs: input.capacidadPcs,
          estado: input.estado
        }
      });
      return toRoom(row);
    } catch (error) {
      return rethrowWriteError(error, { unique: UNIQUE_NAME });
    }
  }

  public async findAll(filters: RoomFilters = {}): Promise<Room[]> {
    const rows = await this.db.room.findMany({
      where: { estado: filters.estado, bloque: filters.bloque },
      orderBy: { nombre: 'asc' }
    });
    return rows.map(toRoom);
  }

  public async findById(id: string): Promise<Room | null> {
    const row = await this.db.room.findUnique({ where: { id } });
    return row ? toRoom(row) : null;
  }

  /** El nombre se compara sin distinguir mayúsculas, igual que el repositorio en memoria. */
  public async findByNombre(nombre: string): Promise<Room | null> {
    const row = await this.db.room.findFirst({
      where: { nombre: { equals: nombre, mode: 'insensitive' } }
    });
    return row ? toRoom(row) : null;
  }

  public async update(id: string, changes: IUpdateRoomDTO): Promise<Room | null> {
    try {
      const row = await this.db.room.update({ where: { id }, data: changes });
      return toRoom(row);
    } catch (error) {
      if (isRecordNotFound(error)) {
        return null;
      }
      return rethrowWriteError(error, { unique: UNIQUE_NAME });
    }
  }
}
