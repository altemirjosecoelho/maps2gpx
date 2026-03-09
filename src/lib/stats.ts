import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

export interface Stats {
  accesses: number;
  conversions: number;
  errors: number;
}

const DATA_DIR = join(process.cwd(), 'data');
const STATS_FILE = join(DATA_DIR, 'stats.json');

function ensureDir() {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readStats(): Stats {
  ensureDir();
  try {
    const raw = readFileSync(STATS_FILE, 'utf-8');
    return JSON.parse(raw) as Stats;
  } catch {
    return { accesses: 0, conversions: 0, errors: 0 };
  }
}

function writeStats(stats: Stats): void {
  ensureDir();
  writeFileSync(STATS_FILE, JSON.stringify(stats, null, 2), 'utf-8');
}

export function increment(field: keyof Stats): Stats {
  const stats = readStats();
  stats[field]++;
  writeStats(stats);
  console.log(`[stats] ${field}: ${stats[field]}`);
  return stats;
}
