#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/275c2dcf826ac4fedbcd88e2b4f8d5ca9f67fda7e9bd6a03c55dbb240c6da182/contract';
import endContract from '../../snapshots/275c2dcf826ac4fedbcd88e2b4f8d5ca9f67fda7e9bd6a03c55dbb240c6da182/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/cb8677f372a636fcca8a4f9bfee50477efc0a22b3b5d7996c023890aa003b27c/contract';
import startContract from '../../snapshots/cb8677f372a636fcca8a4f9bfee50477efc0a22b3b5d7996c023890aa003b27c/contract.json' with { type: 'json' };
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
        table: 'SupportTicket',
        columns: [
          col('closedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('message', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('repliedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('repliedById', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('resolutionNote', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('resolvedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('OPEN'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('ticketCode', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('topic', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('transactionReference', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'SupportTicket_status_check_934ec507',
            sql`"status" IN ('OPEN', 'REPLIED', 'RESOLVED', 'CLOSED')`,
          ),
          checkExpression(
            'SupportTicket_topic_check_7d1954ec',
            sql`"topic" IN ('WALLET_FUNDING', 'FAILED_OR_PENDING_TRANSACTION', 'ACCOUNT_OR_LOGIN', 'OTHERS')`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'SupportTicket',
        constraint: 'SupportTicket_ticketCode_key',
        columns: ['ticketCode'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SupportTicket',
        index: 'SupportTicket_repliedById_idx_59750cdd',
        columns: ['repliedById'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SupportTicket',
        index: 'SupportTicket_status_createdAt_idx_58610442',
        columns: ['status', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SupportTicket',
        index: 'SupportTicket_status_idx_e98638ab',
        columns: ['status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SupportTicket',
        index: 'SupportTicket_transactionReference_idx_19c5095b',
        columns: ['transactionReference'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SupportTicket',
        index: 'SupportTicket_userId_createdAt_idx_f726f04a',
        columns: ['userId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SupportTicket',
        index: 'SupportTicket_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'SupportTicket',
        foreignKey: {
          name: 'SupportTicket_repliedById_fkey',
          columns: ['repliedById'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'SupportTicket',
        foreignKey: {
          name: 'SupportTicket_transactionReference_fkey',
          columns: ['transactionReference'],
          references: { schema: 'public', table: 'Transaction', columns: ['reference'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'SupportTicket',
        foreignKey: {
          name: 'SupportTicket_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
