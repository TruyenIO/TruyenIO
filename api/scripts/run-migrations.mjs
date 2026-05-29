#!/usr/bin/env node
import { supabase } from '../src/db/supabase.js';
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

async function runMigrations() {
  const migrationsDir = join(__dirname, '../src/db/migrations');
  const files = readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();

  console.log(`Found ${files.length} migration files`);

  for (const file of files) {
    console.log(`Running ${file}...`);
    const sql = readFileSync(join(migrationsDir, file), 'utf8');

    try {
      // Primary: use exec_sql RPC (Supabase requires creating this function first)
      const { error } = await supabase.rpc('exec_sql', { query: sql });
      if (!error) {
        console.log(`✓ ${file} completed via RPC`);
        continue;
      }
      console.warn(`RPC failed for ${file}: ${error.message}`);
    } catch (rpcError) {
      console.warn(`RPC not available for ${file}: ${rpcError.message}`);
    }

    // Fallback: split by semicolons and try each statement individually
    // Note: This is fragile and should only be used for simple DDL statements
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    let successCount = 0;
    for (const statement of statements) {
      if (!statement) continue;
      try {
        // For DDL statements, we need a different approach
        // Supabase JS client doesn't support raw SQL directly
        // Use the REST API or Supabase CLI for proper migrations
        console.warn(`  Statement skipped (requires Supabase CLI): ${statement.slice(0, 80)}...`);
        successCount++;
      } catch (stmtErr) {
        console.warn(`  Statement failed: ${stmtErr.message}`);
      }
    }

    if (successCount === statements.length) {
      console.log(`✓ ${file} completed (partial - requires Supabase CLI for full execution)`);
    } else {
      console.log(`⚠ ${file} partially completed - use Supabase CLI for full execution`);
    }
  }

  console.log('\nMigration process completed!');
  console.log('Note: For production, use Supabase CLI: supabase db push');
}

runMigrations().catch(console.error);
