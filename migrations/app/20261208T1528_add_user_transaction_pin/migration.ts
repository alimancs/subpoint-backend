#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/234a8cf9c03365e7923cb8dd2c1c0b03cb62dfd17bd9d178d5a110442c1d0f91/contract';
import endContract from '../../snapshots/234a8cf9c03365e7923cb8dd2c1c0b03cb62dfd17bd9d178d5a110442c1d0f91/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/40de7789f305521434382ffc00f8ddd19e9a4ab59cfcab4a7c3384f4285c1ffd/contract';
import startContract from '../../snapshots/40de7789f305521434382ffc00f8ddd19e9a4ab59cfcab4a7c3384f4285c1ffd/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('transactionPin', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
