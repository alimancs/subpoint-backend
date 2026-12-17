#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/89531770a772586f60cba2d46f1de61d85864894bd7afd336ae55ca7a0ab44b7/contract';
import startContract from '../../snapshots/89531770a772586f60cba2d46f1de61d85864894bd7afd336ae55ca7a0ab44b7/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/92a2a3eb97692364c6c89b8188de59760f8dabeab07baa8a81b41bc6cc8dd7b8/contract';
import endContract from '../../snapshots/92a2a3eb97692364c6c89b8188de59760f8dabeab07baa8a81b41bc6cc8dd7b8/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropIndex({ schema: 'public', table: 'Wallet', index: 'Wallet_userId_idx_a489d58a' }),
      this.addUnique({
        schema: 'public',
        table: 'Wallet',
        constraint: 'Wallet_userId_key',
        columns: ['userId'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
