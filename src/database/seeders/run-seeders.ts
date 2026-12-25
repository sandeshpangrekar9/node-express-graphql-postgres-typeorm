
import { AppDataSource } from '../data-source.js';
import { seedPermissions } from './permission.seeder.js';
import { seedRoles } from './role.seeder.js';
import { seedRolePermissions } from './role-permission.seeder.js';
import { seedUser } from './user.seeder.js';

// ----- Run Seeders ----- //

async function runSeeders(): Promise<void> {
  try {
    await AppDataSource.initialize();

    console.log('Database connected successfully.');

    // Seed permissions.
    await seedPermissions(AppDataSource);
    // Seed roles.
    await seedRoles(AppDataSource);
    // Assign permissions to roles.
    await seedRolePermissions(AppDataSource);
    // Seed Admin and normal User accounts.
    await seedUser(AppDataSource);
    console.log('All seeders executed successfully.');

  } catch (error) {
    console.error('Seeder execution failed:', error);
    process.exitCode = 1;
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      console.log('Database connection closed.');
    }
  }
}

void runSeeders();
