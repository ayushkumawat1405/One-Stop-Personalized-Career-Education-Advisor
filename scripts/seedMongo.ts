import dotenv from 'dotenv';
import { db } from '../server/db/store';
import { sanitizeMongoUri } from '../server/db/connectionManager';

dotenv.config();

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/pathpilot';

async function seedMongoCli() {
  console.log('--------------------------------------------------');
  console.log('  🚀 PathPilot - MongoDB Safe Synchronizer & Seeder');
  console.log('--------------------------------------------------');
  console.log(`Connecting to: ${sanitizeMongoUri(MONGO_URI)}`);

  try {
    await db.init();
    await db.seedMongo();
    const info = db.getDatabaseInfo();

    console.log('✅ MongoDB database successfully synchronized & verified.');
    console.log(`   Database Name: "${info.databaseName}"`);
    console.log(`   Engine Mode:   ${info.mode.toUpperCase()}`);
    console.log('\n--------------------------------------------------');
    console.log('  🔍 How to connect with MongoDB Compass:');
    console.log('--------------------------------------------------');
    console.log('1. Open MongoDB Compass.');
    console.log('2. In the "New Connection" screen, enter the Connection String:');
    console.log(`     ${sanitizeMongoUri(MONGO_URI)}`);
    console.log('3. Click "Connect".');
    console.log(`4. Select the "${info.databaseName}" database to explore all documents!`);
    console.log('--------------------------------------------------\n');
  } catch (error: any) {
    console.error('❌ Failed to seed/synchronize MongoDB:', error.message);
    console.error('Ensure MongoDB service is running (e.g. `brew services start mongodb-community` or `sudo systemctl start mongod` or Docker).');
    process.exit(1);
  } finally {
    await db.close();
    process.exit(0);
  }
}

seedMongoCli();
