#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/7e572ddd651154292928b3c31f0ab2e8583d7d99207ecf8721a6573ff0b63e45/contract';
import startContract from '../../snapshots/7e572ddd651154292928b3c31f0ab2e8583d7d99207ecf8721a6573ff0b63e45/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/89531770a772586f60cba2d46f1de61d85864894bd7afd336ae55ca7a0ab44b7/contract';
import endContract from '../../snapshots/89531770a772586f60cba2d46f1de61d85864894bd7afd336ae55ca7a0ab44b7/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'Wallet',
        columns: [
          col('balance', 'numeric', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1' },
          }),
          col('bonus', 'numeric', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1' },
          }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('referralEarnings', 'numeric', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1' },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Wallet',
        index: 'Wallet_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Wallet',
        foreignKey: {
          name: 'Wallet_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
