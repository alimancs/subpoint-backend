#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/0282437be4390dde70b9b1a77ee92c637687cd4f44bf00ff8f34618a510a288b/contract';
import startContract from '../../snapshots/0282437be4390dde70b9b1a77ee92c637687cd4f44bf00ff8f34618a510a288b/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/b1f33997968f6be212969f369392ccb438be5474dda515aa716e3ac55ef1256f/contract';
import endContract from '../../snapshots/b1f33997968f6be212969f369392ccb438be5474dda515aa716e3ac55ef1256f/contract.json' with { type: 'json' };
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
        table: 'EmailVerification',
        columns: [
          col('attempts', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('expiresAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('otpHash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('provider', 'text', {
            notNull: true,
            default: lit('EMAIL'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('purpose', 'text', {
            notNull: true,
            default: lit('SIGN_UP'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('verified', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'EmailVerification_provider_check_54adbe83',
            sql`"provider" IN ('EMAIL', 'GOOGLE', 'APPLE')`,
          ),
          checkExpression(
            'EmailVerification_purpose_check_f7a78e88',
            sql`"purpose" IN ('SIGN_UP', 'LOGIN', 'RESET_PASSWORD', 'CHANGE_EMAIL')`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'EmailVerification',
        constraint: 'EmailVerification_email_key',
        columns: ['email'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
