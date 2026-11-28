import {
  EquipmentStatus,
  EquipmentType,
  ICreateEquipmentDTO,
  IUpdateEquipmentDTO
} from '../dtos/equipment.dto';

export interface Equipment {
  id: string;
  placaSena: string;
  codigoActivo: string;
  tipo: EquipmentType;
  roomId: string;
  estado: EquipmentStatus;
}

export interface EquipmentFilters {
  roomId?: string;
  estado?: EquipmentStatus;
  tipo?: EquipmentType;
}

export interface EquipmentRepository {
  create(input: ICreateEquipmentDTO): Promise<Equipment>;
  findAll(filters?: EquipmentFilters): Promise<Equipment[]>;
  findById(id: string): Promise<Equipment | null>;
  findByPlacaSena(placaSena: string): Promise<Equipment | null>;
  findByCodigoActivo(codigoActivo: string): Promise<Equipment | null>;
  update(id: string, changes: IUpdateEquipmentDTO): Promise<Equipment | null>;
  countByRoom(roomId: string, tipo?: EquipmentType): Promise<number>;
}
