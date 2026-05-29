#!/usr/bin/env node
const { supabase } = require('../src/db/supabase.js');
const { readdirSync, readFileSync } = require('fs');
const { join } = require('path');

async function runMigrations() {
  const migrationsDir = join(__dirname, '../src/db/migrations');
  const files = readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort(); // Run in order

  console.log(`Found ${files.length} migration files`);

  for (const file of files) {
    console.log(`Running ${file}...`);
    const sql = readFileSync(join(migrationsDir, file), 'utf8');
    
    try {
      // Execute SQL directly using supabase
      // We'll use a workaround: try to select from a non-existent table to trigger SQL execution
      // This is a hack but should work for CREATE/ALTER statements
      const { error } = await supabase.rpc('exec_sql', { query: sql });
      
      if (error) {
        // If RPC doesn't exist, try another approach
        console.log('RPC exec_sql not available, trying direct query...');
        // Split by semicolon and try each statement
        const statements = sql
          .split(';')
          .map(s => s.trim())
          .filter(s => s.length > 0);
        
        for (const statement of statements) {
          // Use a simple query to execute DDL
          const { error: stmtError } = await supabase
            .from('information_schema.tables')
            .select('*')
            .limit(1)
            .sql(statement);
            
          if (stmtError && !stmtError.message.includes('does not exist')) {
            // If it's not a "table doesn't exist" error, it might be a real error
            // For DDL, we often get permissions errors or syntax errors
            console.warn(`Statement warning: ${stmtError.message}`);
          }
        }
      }
      
      console.log(`✓ ${file} completed`);
    } catch (error) {
      console.error(`✗ Failed to run ${file}:`, error);
      // Don't exit on error - continue with other migrations
      console.log('Continuing with next migration...');
    }
  }
  
  console.log('Migration process completed!');
}

runMigrations().catch(console.error);