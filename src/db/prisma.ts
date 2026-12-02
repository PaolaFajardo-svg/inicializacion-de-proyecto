import { PrismaClient } from '@prisma/client';
import { createDatabaseUrl } from './database-url';

let client: PrismaClient | undefined;

/** Crea el cliente la primera vez que se pide (así los modos sin base de datos no lo necesitan). */
export const getPrisma = (): PrismaClient => {
  client ??= new PrismaClient({ datasources: { db: { url: createDatabaseUrl() } } });
  return client;
};

export const disconnectPrisma = async (): Promise<void> => {
  if (client) {
    await client.$disconnect();
    client = undefined;
  }
};
