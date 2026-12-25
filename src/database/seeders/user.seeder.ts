
import { hash } from 'bcryptjs';
import type { DataSource } from 'typeorm';
import { appConfig } from '../../config/app.config.js';
import { Role } from '../../modules/roles/entities/role.entity.js';
import { User } from '../../modules/users/entities/user.entity.js';

// ----- Seed Users ----- //

export async function seedUser(dataSource: DataSource): Promise<void> {
  const roleRepository = dataSource.getRepository(Role);
  const userRepository = dataSource.getRepository(User);

  // ----- Seed User Account ----- //

  async function seedUserAccount(
    roleName: string,
    firstName: string | undefined,
    lastName: string | undefined,
    email: string | undefined,
    password: string | undefined,
    mobileNumber: string | undefined,
  ): Promise<void> {

    // Validate required environment variables.
    if (!firstName || !lastName || !email || !password) {
      throw new Error(
        `${roleName} user environment variables are missing.`,
      );
    }

    if (password.length < 8) {
      throw new Error(
        `${roleName} password must contain at least 8 characters.`,
      );
    }

    // Find role.
    const role = await roleRepository.findOne({
      where: { roleName },
    });

    if (!role) {
      throw new Error(
        `${roleName} role not found. Run role seeder first.`,
      );
    }

    // Check whether account already exists.
    const existingUser = await userRepository.findOne({
      where: { email },
      withDeleted: true,
    });

    if (existingUser) {

      // Ensure email belongs to the expected role.
      if (existingUser.roleId !== role.id) {
        throw new Error(
          `Email ${email} already belongs to a different role.`,
        );
      }

      // Restore soft-deleted account.
      if (existingUser.deletedAt) {
        await userRepository.restore(existingUser.id);

        console.log(
          `Restored ${roleName} account: ${email}`,
        );
      } else {
        console.log(
          `${roleName} account already exists: ${email}`,
        );
      }

      return;
    }

    // Hash password.
    const hashedPassword = await hash(
      password,
      appConfig.bcrypt.saltRounds,
    );

    // Create account.
    const user = userRepository.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      mobileNumber: mobileNumber || null,
      isActive: true,
      roleId: role.id,
    });

    await userRepository.save(user);

    console.log(
      `${roleName} account created successfully: ${email}`,
    );
  }

  // ----- Seed Admin User ----- //

  await seedUserAccount(
    'Admin',
    process.env.ADMIN_FIRST_NAME,
    process.env.ADMIN_LAST_NAME,
    process.env.ADMIN_EMAIL,
    process.env.ADMIN_PASSWORD,
    process.env.ADMIN_MOBILE_NUMBER,
  );

  // ----- Seed Normal User ----- //

  await seedUserAccount(
    'User',
    process.env.NORMAL_USER_FIRST_NAME,
    process.env.NORMAL_USER_LAST_NAME,
    process.env.NORMAL_USER_EMAIL,
    process.env.NORMAL_USER_PASSWORD,
    process.env.NORMAL_USER_MOBILE_NUMBER,
  );
}
