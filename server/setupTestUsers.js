// Quick test script to setup admin user for testing
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');

async function setupAdminUser() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');

    // Create test admin user
    const testAdminEmail = 'admin@test.com';
    const testPassword = 'Admin123!';

    let user = await User.findOne({ email: testAdminEmail });

    if (user) {
      console.log('👤 Admin user already exists. Updating role...');
      user.role = 'admin';
      await user.save();
      console.log('✅ Admin user role updated');
    } else {
      console.log('📝 Creating new admin user...');
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(testPassword, salt);

      user = await User.create({
        name: 'Admin User',
        email: testAdminEmail,
        password: hashedPassword,
        role: 'admin',
      });
      console.log('✅ Admin user created');
    }

    console.log('\n📋 Admin Test Account Details:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Email: ${testAdminEmail}`);
    console.log(`Password: ${testPassword}`);
    console.log(`Role: ${user.role}`);
    console.log(`User ID: ${user._id}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    // Also create a regular test user
    const testUserEmail = 'user@test.com';
    let regularUser = await User.findOne({ email: testUserEmail });

    if (!regularUser) {
      console.log('\n📝 Creating regular test user...');
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(testPassword, salt);

      regularUser = await User.create({
        name: 'Regular User',
        email: testUserEmail,
        password: hashedPassword,
        role: 'user',
      });
      console.log('✅ Regular user created');

      console.log('\n📋 Regular User Test Account Details:');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`Email: ${testUserEmail}`);
      console.log(`Password: ${testPassword}`);
      console.log(`Role: ${regularUser.role}`);
      console.log(`User ID: ${regularUser._id}`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    }

    console.log('\n✨ Setup complete! Ready for testing.\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
}

setupAdminUser();
