import type { Loan as LoanRow, PrismaClient } from '@prisma/client';
import { ICreateLoanDTO } from '../dtos/loan.dto';
import { asCatalogValue, rethrowWriteError } from '../db/prisma-errors';
import { Loan, LoanFilters, LoanRepository, LoanStatus } from './loan.repository';

const LOAN_STATUSES: readonly LoanStatus[] = ['PENDIENTE_APROBACION', 'APROBADO_Y_FIRMADO'];

const toLoan = (row: LoanRow): Loan => ({
  id: Number(row.id),
  roomId: row.roomId,
  instructorId: row.instructorId,
  guardaId: row.guardaId,
  numeroPc: row.numeroPc,
  estado: asCatalogValue(row.estado, LOAN_STATUSES, 'Estado de préstamo'),
  createdAt: row.createdAt.toISOString(),
  acceptedAt: row.acceptedAt ? row.acceptedAt.toISOString() : null
});

export class PrismaLoanRepository implements LoanRepository {
  constructor(private readonly db: PrismaClient) {}

  public async create(input: ICreateLoanDTO): Promise<Loan> {
    try {
      const row = await this.db.loan.create({
        data: {
          roomId: input.roomId,
          instructorId: input.instructorId,
          guardaId: input.guardaId,
          numeroPc: input.numeroPc
        }
      });
      return toLoan(row);
    } catch (error) {
      return rethrowWriteError(error, {
        reference: 'El ambiente, el instructor o el guarda indicados no existen.'
      });
    }
  }

  public async findAll(filters: LoanFilters = {}): Promise<Loan[]> {
    const rows = await this.db.loan.findMany({
      where: filters.roomId === undefined ? undefined : { roomId: filters.roomId },
      orderBy: { id: 'asc' }
    });
    return rows.map(toLoan);
  }

  public async findById(id: number): Promise<Loan | null> {
    const row = await this.db.loan.findUnique({ where: { id: BigInt(id) } });
    return row ? toLoan(row) : null;
  }

  /** UPDATE ... WHERE estado = esperado: atómico, evita aceptar dos veces el mismo préstamo. */
  public async updateStatus(
    id: number,
    expectedStatus: LoanStatus,
    status: LoanStatus
  ): Promise<Loan | null> {
    const result = await this.db.loan.updateMany({
      where: { id: BigInt(id), estado: expectedStatus },
      data: {
        estado: status,
        acceptedAt: status === 'APROBADO_Y_FIRMADO' ? new Date() : null
      }
    });
    return result.count === 0 ? null : this.findById(id);
  }
}
