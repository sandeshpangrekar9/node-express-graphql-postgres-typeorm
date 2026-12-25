import type { DataSource } from 'typeorm';
import { Role } from '../../modules/roles/entities/role.entity.js';

const roles = [
  {
    roleName: 'Admin',
    description: 'Administrator with full system access',
    isActive: true,
  },
  {
    roleName: 'User',
    description: 'Regular application user',
    isActive: true,
  },
] as const;

export async function seedRoles(dataSource: DataSource): Promise<void> {
  const roleRepository = dataSource.getRepository(Role);

  for (const roleData of roles) {
    const existingRole = await roleRepository.findOne({
      where: { roleName: roleData.roleName },
      withDeleted: true,
    });

    if (existingRole) {
      if (existingRole.deletedAt) {
        await roleRepository.restore(existingRole.id);

        console.log(`Restored role: ${roleData.roleName}`);
      } else {
        console.log(`Role already exists: ${roleData.roleName}`);
      }

      continue;
    }

    const newRole = roleRepository.create(roleData);

    await roleRepository.save(newRole);

    console.log(`Created role: ${roleData.roleName}`);
  }
}