import { IUpdateRoomDTO, RoomStatus } from '../dtos/enviorment.dto';

export interface Room {
  id: string;
  nombre: string;
  bloque: string;
  capacidadPcs: number;
  estado: RoomStatus;
}

export interface NewRoom {
  nombre: string;
  bloque: string;
  capacidadPcs: number;
  estado: RoomStatus;
}

export interface RoomFilters {
  estado?: RoomStatus;
  bloque?: string;
}

export interface RoomRepository {
  create(input: NewRoom): Promise<Room>;
  findAll(filters?: RoomFilters): Promise<Room[]>;
  findById(id: string): Promise<Room | null>;
  findByNombre(nombre: string): Promise<Room | null>;
  update(id: string, changes: IUpdateRoomDTO): Promise<Room | null>;
}
