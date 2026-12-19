#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/87dabdf33af1aecef318c15669f371856194f1385f03bc2ef5e96d2c18ca82cf/contract';
import endContract from '../../snapshots/87dabdf33af1aecef318c15669f371856194f1385f03bc2ef5e96d2c18ca82cf/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/98b347ff28d56c40730ad99b5d73d5ec5197636ae857e7b33828e8d26fe3ec2f/contract';
import startContract from '../../snapshots/98b347ff28d56c40730ad99b5d73d5ec5197636ae857e7b33828e8d26fe3ec2f/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'Transaction',
        constraint: 'Transaction_type_check_c2f45996',
      }),
      this.removeStoredValue({
        schema: 'public',
        table: 'Transaction',
        column: 'type',
        value: 'WALLET_FUNDING',
        codecRef: { codecId: 'pg/text@1' },
        enumValue: { namespaceId: 'public', enum: 'TransactionType', member: 'WALLET_FUNDING' },
      }),
      this.removeStoredValue({
        schema: 'public',
        table: 'Transaction',
        column: 'type',
        value: 'WALLET_WITHDRAWAL',
        codecRef: { codecId: 'pg/text@1' },
        enumValue: { namespaceId: 'public', enum: 'TransactionType', member: 'WALLET_WITHDRAWAL' },
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'Transaction',
        constraint: 'Transaction_type_check_4a39e5e5',
        expression: sql`"type" IN ('AIRTIME', 'DATA', 'CABLE_TV', 'ELECTRICITY', 'EDUCATION', 'FUNDING', 'WITHDRAWAL', 'REFERRAL_BONUS', 'CASHBACK', 'REVERSAL')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
