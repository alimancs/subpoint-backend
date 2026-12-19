#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/1bb9b5f731acb338891d3ee23e8aeada28f8164dc24e2e06f10393f85c2139d9/contract';
import endContract from '../../snapshots/1bb9b5f731acb338891d3ee23e8aeada28f8164dc24e2e06f10393f85c2139d9/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/87dabdf33af1aecef318c15669f371856194f1385f03bc2ef5e96d2c18ca82cf/contract';
import startContract from '../../snapshots/87dabdf33af1aecef318c15669f371856194f1385f03bc2ef5e96d2c18ca82cf/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'VirtualAccount',
        columns: [
          col('accountName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('accountNumber', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('bankName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'VirtualAccount',
        constraint: 'VirtualAccount_accountNumber_key',
        columns: ['accountNumber'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'VirtualAccount',
        constraint: 'VirtualAccount_userId_key',
        columns: ['userId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'VirtualAccount',
        foreignKey: {
          name: 'VirtualAccount_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
