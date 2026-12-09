#!/usr/bin/env node
import * as path from 'path';
import { createEngine, findProjectRoot } from '@dsa/core';
import { CampusHubServer } from './server';

interface CliArgs {
  root?: string;
  port?: number;
  name?: string;
  dataDir?: string;
  concurrency?: number;
  secret?: string;
  help?: boolean;
}

function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = {};
  for (let i = 0; i < argv.length; i++) {
    const cur = argv[i];
    if (cur === '--help' || cur === '-h') {
      args.help = true;
    } else if (cur === '--root' && argv[i + 1]) {
      args.root = argv[++i];
    } else if (cur === '--port' && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (Number.isFinite(n) && n >= 0) args.port = Math.floor(n);
    } else if (cur === '--name' && argv[i + 1]) {
      args.name = argv[++i];
    } else if (cur === '--data-dir' && argv[i + 1]) {
      args.dataDir = argv[++i];
    } else if (cur === '--concurrency' && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (Number.isFinite(n) && n >= 1) args.concurrency = Math.floor(n);
    } else if (cur === '--secret' && argv[i + 1]) {
      args.secret = argv[++i];
    }
  }
  return args;
}

function printHelp(): void {
  console.log(`DSA Campus Hub Server (standalone CLI)

Usage:
  dsa-campus-server [options]

Options:
  --root <dir>          Project root containing bank/ (default: auto-detect)
  --port <port>         HTTP/WebSocket listening port (default: 18600)
  --name <name>         Campus Hub display name
  --data-dir <dir>      Data directory for DB & releases (default: <root>/.ds-judge/campus_hub)
  --concurrency <num>   Judge worker concurrency
  --secret <secret>     Admin secret for /api/admin/* endpoints
  -h, --help            Show this help message
`);
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }

  const rootDir = args.root ? path.resolve(args.root) : findProjectRoot(process.cwd());
  const port =
    typeof args.port === 'number'
      ? args.port
      : process.env.PORT && Number.isFinite(Number(process.env.PORT))
        ? Number(process.env.PORT)
        : 18600;

  const engine = createEngine(rootDir);
  const server = new CampusHubServer(engine, {
    port,
    name: args.name,
    dataDir: args.dataDir,
    workerConcurrency: args.concurrency,
    adminSecret: args.secret || process.env.DSA_ADMIN_SECRET,
  });

  const status = await server.start();
  console.log(`[DSA Campus Hub] Started: ${status.name}`);
  console.log(`  Project Root : ${rootDir}`);
  console.log(`  Server ID    : ${status.serverId}`);
  console.log(`  Bank Version : ${status.bankVersion}`);
  console.log(`  Workers      : ${status.workerConcurrency}`);
  console.log(`  Admin Secret : ${status.adminSecret}`);
  console.log(`  LAN URLs     :`);
  for (const url of status.urls) {
    console.log(`    - ${url}`);
  }

  let shuttingDown = false;
  const shutdown = async (sig: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`\n[DSA Campus Hub] Received ${sig}, shutting down...`);
    try {
      await server.stop();
    } finally {
      process.exit(0);
    }
  };

  process.on('SIGINT', () => {
    void shutdown('SIGINT');
  });
  process.on('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
}

main().catch((err) => {
  console.error('[DSA Campus Hub] Failed to start:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
