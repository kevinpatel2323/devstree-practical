import { DataSource } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import * as bcrypt from 'bcryptjs';

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5433'),
  username: process.env.DATABASE_USERNAME || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.DATABASE_NAME || 'availability_system',
  entities: [User],
  synchronize: true,
});

async function seed() {
  try {
    console.log('Connecting to PostgreSQL...');
    await dataSource.initialize();
    console.log('Connected to PostgreSQL');

    // Clear existing data
    await dataSource.query('TRUNCATE TABLE users CASCADE');
    console.log('Cleared existing data');

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    const adminUser = dataSource.getRepository(User).create({
      email: 'admin@example.com',
      password: adminPassword,
      name: 'Admin User',
      role: 'admin',
    });
    await dataSource.getRepository(User).save(adminUser);
    console.log('Created admin user:', adminUser.id);

    // Create regular users
    const userPassword = await bcrypt.hash('user123', 10);
    const users = [
      {
        email: 'user1@example.com',
        password: userPassword,
        name: 'User One',
        role: 'user',
      },
      {
        email: 'user2@example.com',
        password: userPassword,
        name: 'User Two',
        role: 'user',
      },
      {
        email: 'user3@example.com',
        password: userPassword,
        name: 'User Three',
        role: 'user',
      },
    ];

    const userEntities = users.map(userData => dataSource.getRepository(User).create(userData));
    const savedUsers = await dataSource.getRepository(User).save(userEntities);
    console.log('Created regular users:', savedUsers.map(u => u.id));

    console.log('Database seeding completed successfully!');
    console.log('\nSeeded Users:');
    console.log('Admin: admin@example.com / admin123');
    console.log('User 1: user1@example.com / user123');
    console.log('User 2: user2@example.com / user123');
    console.log('User 3: user3@example.com / user123');

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await dataSource.destroy();
    console.log('Disconnected from PostgreSQL');
  }
}

seed(); 