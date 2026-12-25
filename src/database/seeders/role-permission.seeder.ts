
import type { DataSource } from 'typeorm';
import { Role } from '../../modules/roles/entities/role.entity.js';
import { Permission } from '../../modules/permissions/entities/permission.entity.js';
import { RolePermission } from '../../modules/role-permissions/entities/role-permission.entity.js';

// ----- Seed Role Permissions ----- //

export async function seedRolePermissions(
  dataSource: DataSource,
): Promise<void> {
  const roleRepository = dataSource.getRepository(Role);
  const permissionRepository = dataSource.getRepository(Permission);
  const rolePermissionRepository = dataSource.getRepository(RolePermission);

  // Find Admin role.
  const adminRole = await roleRepository.findOne({
    where: { roleName: 'Admin' },
  });

  if (!adminRole) {
    throw new Error('Admin role not found. Run role seeder first.');
  }

  // Find User role.
  const userRole = await roleRepository.findOne({
    where: { roleName: 'User' },
  });

  if (!userRole) {
    throw new Error('User role not found. Run role seeder first.');
  }

  // Find all active permissions.
  const permissions = await permissionRepository.find();

  if (permissions.length === 0) {
    throw new Error('No permissions found. Run permission seeder first.');
  }

  // ----- Assign Permission To Role ----- //

  async function assignPermission(
    roleId: number,
    permission: Permission,
    roleName: string,
  ): Promise<void> {
    const existingRolePermission = await rolePermissionRepository.findOne({
      where: {
        roleId,
        permissionId: permission.id,
      },
      withDeleted: true,
    });

    if (existingRolePermission) {
      if (existingRolePermission.deletedAt) {
        await rolePermissionRepository.restore(existingRolePermission.id);

        console.log(
          `Restored permission ${permission.permissionName} for ${roleName}`,
        );
      } else {
        console.log(
          `Permission ${permission.permissionName} already assigned to ${roleName}`,
        );
      }

      return;
    }

    const rolePermission = rolePermissionRepository.create({
      roleId,
      permissionId: permission.id,
    });

    await rolePermissionRepository.save(rolePermission);

    console.log(`Assigned ${permission.permissionName} to ${roleName}`);
  }

  // ----- Assign All Permissions To Admin ----- //

  for (const permission of permissions) {
    await assignPermission(adminRole.id, permission, 'Admin');
  }

  // ----- Remove USER_READ From User ----- //

  const userReadPermission = permissions.find(
    (permission) => permission.permissionName === 'USER_READ',
  );

  if (userReadPermission) {
    const existingUserRead = await rolePermissionRepository.findOne({
      where: {
        roleId: userRole.id,
        permissionId: userReadPermission.id,
      },
      withDeleted: true,
    });

    if (existingUserRead && !existingUserRead.deletedAt) {
      await rolePermissionRepository.softDelete(existingUserRead.id);
      console.log('Removed USER_READ permission from User');
    } else {
      console.log('USER_READ is not assigned to User');
    }
  }
}
