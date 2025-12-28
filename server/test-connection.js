import { testConnection } from './config/database.js';

// Test koneksi database
console.log('🔍 Testing database connection...\n');

testConnection()
  .then((connected) => {
    if (connected) {
      console.log('\n✅ Database connection successful!');
      console.log('🚀 You can now start the server with: npm run dev');
      process.exit(0);
    } else {
      console.log('\n❌ Database connection failed!');
      console.log('📝 Please check your .env file configuration.');
      process.exit(1);
    }
  })
  .catch((error) => {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  });

