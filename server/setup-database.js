import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Script untuk setup database secara otomatis
 * Script ini akan:
 * 1. Membuat database jika belum ada
 * 2. Membuat tabel movies dan users jika belum ada
 */

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  port: parseInt(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

const dbName = process.env.DB_NAME || 'movie_app';

async function setupDatabase() {
  let connection;
  
  try {
    console.log('🚀 Starting database setup...\n');

    // Connect to MySQL (without selecting database first)
    connection = await mysql.createConnection({
      host: dbConfig.host,
      user: dbConfig.user,
      password: dbConfig.password,
      port: dbConfig.port
    });

    console.log('✅ Connected to MySQL server');

    // Create database if not exists
    console.log(`\n📦 Creating database '${dbName}' if not exists...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    console.log(`✅ Database '${dbName}' ready`);

    // Select database
    await connection.query(`USE \`${dbName}\``);

    // Read and execute schema.sql
    console.log('\n📄 Reading schema file...');
    const schemaPath = join(__dirname, 'database', 'schema.sql');
    let schemaSQL = readFileSync(schemaPath, 'utf8');

    // Remove CREATE DATABASE and USE statements (already handled above)
    schemaSQL = schemaSQL.replace(/CREATE DATABASE IF NOT EXISTS.*?;/gi, '');
    schemaSQL = schemaSQL.replace(/USE.*?;/gi, '');

    // Remove single-line comments
    schemaSQL = schemaSQL.replace(/--.*$/gm, '');
    
    // Split by semicolon and execute each statement
    const statements = schemaSQL
      .split(';')
      .map(s => s.trim())
      .filter(s => {
        // Filter out empty strings and comments
        if (s.length === 0) return false;
        if (s.startsWith('--')) return false;
        // Only keep CREATE TABLE and INSERT statements
        const upper = s.toUpperCase().trim();
        return upper.startsWith('CREATE TABLE') || upper.startsWith('INSERT INTO');
      });

    console.log(`📝 Executing ${statements.length} SQL statements...\n`);

    for (const statement of statements) {
      if (statement.trim().length > 0) {
        try {
          await connection.query(statement);
          // Extract table name for better logging
          const tableMatch = statement.match(/CREATE TABLE.*?`?(\w+)`?/i);
          if (tableMatch) {
            console.log(`  ✅ Table '${tableMatch[1]}' created/verified`);
          }
        } catch (error) {
          // Ignore "Table already exists" errors
          if (!error.message.includes('already exists')) {
            console.warn(`  ⚠️  Warning: ${error.message}`);
          }
        }
      }
    }

    // Verify tables exist
    console.log('\n🔍 Verifying tables...');
    const [tables] = await connection.execute(
      "SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = ?",
      [dbName]
    );

    const tableNames = tables.map(t => t.TABLE_NAME);
    console.log(`  📊 Found tables: ${tableNames.join(', ')}`);

    if (tableNames.includes('users') && tableNames.includes('movies')) {
      console.log('\n✅ Database setup completed successfully!');
      console.log('\n📋 Next steps:');
      console.log('  1. Start the server: npm run dev');
      console.log('  2. Test endpoints: POST /api/auth/register');
      console.log('  3. Test login: POST /api/auth/login\n');
    } else {
      console.log('\n⚠️  Some tables might be missing. Please check manually.');
    }

    await connection.end();
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Error during database setup:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Troubleshooting:');
      console.log('  1. Make sure MySQL service is running');
      console.log('  2. Check your MySQL credentials in .env file');
      console.log('  3. Try: mysql -u root -p (to test connection manually)');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('\n💡 Troubleshooting:');
      console.log('  1. Check DB_USER and DB_PASSWORD in .env file');
      console.log('  2. Make sure the user has permission to create databases');
    }
    
    if (connection) {
      await connection.end();
    }
    process.exit(1);
  }
}

setupDatabase();

