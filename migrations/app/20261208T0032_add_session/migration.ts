#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/35002c7358fa5eee4658ad74170c208949d5bb8953c8531a60a85205ada128f7/contract';
import endContract from '../../snapshots/35002c7358fa5eee4658ad74170c208949d5bb8953c8531a60a85205ada128f7/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/353cb62fd45fafae12d9b471333cdd6c17d996324692878a94ec264699de4c40/contract';
import startContract from '../../snapshots/353cb62fd45fafae12d9b471333cdd6c17d996324692878a94ec264699de4c40/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('status', 'text', {
          notNull: true,
          default: lit('ACTIVE'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'User',
        constraint: 'User_status_check_6939929a',
        expression: sql`"status" IN ('ACTIVE', 'INACTIVE', 'BLOCKED')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
