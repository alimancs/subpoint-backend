#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/275c2dcf826ac4fedbcd88e2b4f8d5ca9f67fda7e9bd6a03c55dbb240c6da182/contract';
import startContract from '../../snapshots/275c2dcf826ac4fedbcd88e2b4f8d5ca9f67fda7e9bd6a03c55dbb240c6da182/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/ad8eb6feced391952663d4e88f9a7507b5b493f9876bcf30df54f3cb113437e7/contract';
import endContract from '../../snapshots/ad8eb6feced391952663d4e88f9a7507b5b493f9876bcf30df54f3cb113437e7/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({
        schema: 'public',
        table: 'SupportTicket',
        constraint: 'SupportTicket_transactionReference_fkey',
        kind: 'foreignKey',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
