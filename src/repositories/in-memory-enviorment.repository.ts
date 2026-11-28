import { randomUUID } from 'crypto';
import { IUpdateRoomDTO } from '../dtos/enviorment.dto';
import { NewRoom, Room, RoomFilters, RoomRepository } from './enviorment.repository';

export class InMemoryRoomRepository implements RoomRepository {
  private readonly rooms = new Map<string, Room>();

  public async create(input: NewRoom): Promise<Room> {
    const room: Room = { ...input, id: randomUUID() };
    this.rooms.set(room.id, room);
    return { ...room };
  }

  public async findAll(filters: RoomFilters = {}): Promise<Room[]> {
    return [...this.rooms.values()]
      .filter((room) => filters.estado === undefined || room.estado === filters.estado)
      .filter((room) => filters.bloque === undefined || room.bloque === filters.bloque)
      .map((room) => ({ ...room }));
  }

  public async findById(id: string): Promise<Room | null> {
    const room = this.rooms.get(id);
    return room ? { ...room } : null;
  }

  public async findByNombre(nombre: string): Promise<Room | null> {
    const wanted = nombre.toLowerCase();
    for (const room of this.rooms.values()) {
      if (room.nombre.toLowerCase() === wanted) {
        return { ...room };
      }
    }
    return null;
  }

  public async update(id: string, changes: IUpdateRoomDTO): Promise<Room | null> {
    const current = this.rooms.get(id);
    if (!current) {
      return null;
    }
    const updated: Room = { ...current, ...changes };
    this.rooms.set(id, updated);
    return { ...updated };
  }
}
