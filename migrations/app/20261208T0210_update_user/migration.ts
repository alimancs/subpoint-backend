#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/0282437be4390dde70b9b1a77ee92c637687cd4f44bf00ff8f34618a510a288b/contract';
import endContract from '../../snapshots/0282437be4390dde70b9b1a77ee92c637687cd4f44bf00ff8f34618a510a288b/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/35002c7358fa5eee4658ad74170c208949d5bb8953c8531a60a85205ada128f7/contract';
import startContract from '../../snapshots/35002c7358fa5eee4658ad74170c208949d5bb8953c8531a60a85205ada128f7/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, lit, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'User',
        constraint: 'User_status_check_6939929a',
      }),
      this.dropColumn({ schema: 'public', table: 'User', column: 'name' }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('acceptedTermsAt', 'timestamptz(3)', {
          notNull: true,
          default: fn(sql`now()`),
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'User',
        column: col('marketingOptIn', 'bool', {
          notNull: true,
          default: lit(false),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
      this.setDefault({
        schema: 'public',
        table: 'User',
        column: col('status', 'text', {
          default: lit('UNVERIFIED'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'User',
        column: 'acceptedTerms',
        type: 'bool',
        temporaryDefault: sql`false`,
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'User',
        column: 'fullName',
        type: 'text',
        temporaryDefault: sql`''`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'User',
        constraint: 'User_status_check_59aabf27',
        expression: sql`"status" IN ('ACTIVE', 'INACTIVE', 'BLOCKED', 'UNVERIFIED')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
