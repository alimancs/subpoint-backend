#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/234a8cf9c03365e7923cb8dd2c1c0b03cb62dfd17bd9d178d5a110442c1d0f91/contract';
import startContract from '../../snapshots/234a8cf9c03365e7923cb8dd2c1c0b03cb62dfd17bd9d178d5a110442c1d0f91/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/7e572ddd651154292928b3c31f0ab2e8583d7d99207ecf8721a6573ff0b63e45/contract';
import endContract from '../../snapshots/7e572ddd651154292928b3c31f0ab2e8583d7d99207ecf8721a6573ff0b63e45/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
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
        table: 'Referral',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('refereeId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('referrerId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('rewardKobo', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('rewardedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('PENDING'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Referral_status_check_8e8ee652',
            sql`"status" IN ('PENDING', 'COMPLETED', 'REWARDED', 'CANCELLED')`,
          ),
        ],
      }),
      this.addRequiredColumnToEmptyTable({
        schema: 'public',
        table: 'User',
        column: 'referralCode',
        type: 'text',
      }),
      this.addUnique({
        schema: 'public',
        table: 'Referral',
        constraint: 'Referral_refereeId_key',
        columns: ['refereeId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'User',
        constraint: 'User_referralCode_key',
        columns: ['referralCode'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Referral',
        index: 'Referral_createdAt_idx_9575dbd7',
        columns: ['createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Referral',
        index: 'Referral_referrerId_idx_cac6d89f',
        columns: ['referrerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Referral',
        index: 'Referral_referrerId_status_idx_ef77a1e1',
        columns: ['referrerId', 'status'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Referral',
        foreignKey: {
          name: 'Referral_referrerId_fkey',
          columns: ['referrerId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Referral',
        foreignKey: {
          name: 'Referral_refereeId_fkey',
          columns: ['refereeId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
