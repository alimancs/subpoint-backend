#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/92a2a3eb97692364c6c89b8188de59760f8dabeab07baa8a81b41bc6cc8dd7b8/contract';
import startContract from '../../snapshots/92a2a3eb97692364c6c89b8188de59760f8dabeab07baa8a81b41bc6cc8dd7b8/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/cb8677f372a636fcca8a4f9bfee50477efc0a22b3b5d7996c023890aa003b27c/contract';
import endContract from '../../snapshots/cb8677f372a636fcca8a4f9bfee50477efc0a22b3b5d7996c023890aa003b27c/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'User',
        constraint: 'User_status_check_59aabf27',
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'User',
        constraint: 'User_status_check_7dd294cb',
        expression: sql`"status" IN ('ACTIVE', 'INACTIVE', 'BLOCKED', 'DELETED', 'UNVERIFIED')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
