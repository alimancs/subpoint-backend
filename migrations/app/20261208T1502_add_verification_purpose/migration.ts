#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/40de7789f305521434382ffc00f8ddd19e9a4ab59cfcab4a7c3384f4285c1ffd/contract';
import endContract from '../../snapshots/40de7789f305521434382ffc00f8ddd19e9a4ab59cfcab4a7c3384f4285c1ffd/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/e378e99744cf3ad75e9f207f77e76cd3ab4337bd47c329ea28668b3c257670c4/contract';
import startContract from '../../snapshots/e378e99744cf3ad75e9f207f77e76cd3ab4337bd47c329ea28668b3c257670c4/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'EmailVerification',
        constraint: 'EmailVerification_purpose_check_f7a78e88',
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'EmailVerification',
        constraint: 'EmailVerification_purpose_check_80a5dfa4',
        expression: sql`"purpose" IN ('SIGN_UP', 'LOGIN', 'RESET_PASSWORD', 'CHANGE_EMAIL', 'DELETE_ACCOUNT')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
