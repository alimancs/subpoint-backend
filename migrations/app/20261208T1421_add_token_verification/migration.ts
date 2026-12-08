#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/b1f33997968f6be212969f369392ccb438be5474dda515aa716e3ac55ef1256f/contract';
import startContract from '../../snapshots/b1f33997968f6be212969f369392ccb438be5474dda515aa716e3ac55ef1256f/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/e378e99744cf3ad75e9f207f77e76cd3ab4337bd47c329ea28668b3c257670c4/contract';
import endContract from '../../snapshots/e378e99744cf3ad75e9f207f77e76cd3ab4337bd47c329ea28668b3c257670c4/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'EmailVerification',
        column: 'token',
        type: 'text',
        temporaryDefault: sql`''`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
