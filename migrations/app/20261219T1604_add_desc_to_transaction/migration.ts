#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/98b347ff28d56c40730ad99b5d73d5ec5197636ae857e7b33828e8d26fe3ec2f/contract';
import endContract from '../../snapshots/98b347ff28d56c40730ad99b5d73d5ec5197636ae857e7b33828e8d26fe3ec2f/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/ad8eb6feced391952663d4e88f9a7507b5b493f9876bcf30df54f3cb113437e7/contract';
import startContract from '../../snapshots/ad8eb6feced391952663d4e88f9a7507b5b493f9876bcf30df54f3cb113437e7/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'Transaction',
        constraint: 'Transaction_type_check_3475e24f',
      }),
      this.dropIndex({
        schema: 'public',
        table: 'Transaction',
        index: 'Transaction_status_idx_e98638ab',
      }),
      this.addColumn({
        schema: 'public',
        table: 'Transaction',
        column: col('completedAt', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Transaction',
        column: col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Transaction',
        column: col('paymentChannel', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Transaction',
        column: col('providerRef', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Transaction',
        column: col('reversalOfId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'Transaction',
        column: 'amount',
        type: 'numeric',
      }),
      this.dropNotNull({ schema: 'public', table: 'Transaction', column: 'provider' }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'Transaction',
        column: 'destination',
        type: 'text',
        temporaryDefault: sql`''`,
      }),
      this.addRequiredColumnToEmptyTable({
        schema: 'public',
        table: 'Transaction',
        column: 'direction',
        type: 'text',
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'Transaction',
        constraint: 'Transaction_direction_check_e45d5490',
        expression: sql`"direction" IN ('CREDIT', 'DEBIT')`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'Transaction',
        constraint: 'Transaction_paymentChannel_check_99f88db7',
        expression: sql`"paymentChannel" IN ('WALLET', 'BANK_TRANSFER', 'CARD', 'USSD')`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'Transaction',
        constraint: 'Transaction_type_check_c2f45996',
        expression: sql`"type" IN ('AIRTIME', 'DATA', 'CABLE_TV', 'ELECTRICITY', 'EDUCATION', 'WALLET_FUNDING', 'WALLET_WITHDRAWAL', 'REFERRAL_BONUS', 'CASHBACK', 'REVERSAL')`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'Transaction',
        constraint: 'Transaction_providerRef_key',
        columns: ['providerRef'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Transaction',
        constraint: 'Transaction_reversalOfId_key',
        columns: ['reversalOfId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Transaction',
        index: 'Transaction_provider_status_createdAt_idx_e95981d8',
        columns: ['provider', 'status', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Transaction',
        index: 'Transaction_status_createdAt_idx_58610442',
        columns: ['status', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Transaction',
        index: 'Transaction_type_createdAt_idx_00d94001',
        columns: ['type', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Transaction',
        index: 'Transaction_userId_createdAt_idx_f726f04a',
        columns: ['userId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Transaction',
        index: 'Transaction_userId_status_idx_e4a128ba',
        columns: ['userId', 'status'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Transaction',
        foreignKey: {
          name: 'Transaction_reversalOfId_fkey',
          columns: ['reversalOfId'],
          references: { schema: 'public', table: 'Transaction', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
