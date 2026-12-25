import type { DataSource } from 'typeorm';
import { Permission } from '../../modules/permissions/entities/permission.entity.js';

const permissions = [
  // Users
  {
    permissionName: 'USER_CREATE',
    description: 'Create users',
  },
  {
    permissionName: 'USER_READ',
    description: 'View users',
  },
  {
    permissionName: 'USER_UPDATE',
    description: 'Update users',
  },
  {
    permissionName: 'USER_DELETE',
    description: 'Delete users',
  },

  // Roles
  {
    permissionName: 'ROLE_CREATE',
    description: 'Create roles',
  },
  {
    permissionName: 'ROLE_READ',
    description: 'View roles',
  },
  {
    permissionName: 'ROLE_UPDATE',
    description: 'Update roles',
  },
  {
    permissionName: 'ROLE_DELETE',
    description: 'Delete roles',
  },

  // Permissions
  {
    permissionName: 'PERMISSION_CREATE',
    description: 'Create permissions',
  },
  {
    permissionName: 'PERMISSION_READ',
    description: 'View permissions',
  },
  {
    permissionName: 'PERMISSION_UPDATE',
    description: 'Update permissions',
  },
  {
    permissionName: 'PERMISSION_DELETE',
    description: 'Delete permissions',
  },

  // Role Permissions
  {
    permissionName: 'ROLE_PERMISSION_CREATE',
    description: 'Assign permissions to roles',
  },
  {
    permissionName: 'ROLE_PERMISSION_READ',
    description: 'View role permissions',
  },
  {
    permissionName: 'ROLE_PERMISSION_UPDATE',
    description: 'Update role permissions',
  },
  {
    permissionName: 'ROLE_PERMISSION_DELETE',
    description: 'Remove permissions from roles',
  },

  // Addresses
  {
    permissionName: 'ADDRESS_CREATE',
    description: 'Create addresses',
  },
  {
    permissionName: 'ADDRESS_READ',
    description: 'View addresses',
  },
  {
    permissionName: 'ADDRESS_UPDATE',
    description: 'Update addresses',
  },
  {
    permissionName: 'ADDRESS_DELETE',
    description: 'Delete addresses',
  },

  // Family Details
  {
    permissionName: 'FAMILY_DETAIL_CREATE',
    description: 'Create family details',
  },
  {
    permissionName: 'FAMILY_DETAIL_READ',
    description: 'View family details',
  },
  {
    permissionName: 'FAMILY_DETAIL_UPDATE',
    description: 'Update family details',
  },
  {
    permissionName: 'FAMILY_DETAIL_DELETE',
    description: 'Delete family details',
  },
] as const;

export async function seedPermissions(dataSource: DataSource): Promise<void> {
  const permissionRepository = dataSource.getRepository(Permission);

  for (const permissionData of permissions) {
    const existingPermission = await permissionRepository.findOne({
      where: {
        permissionName: permissionData.permissionName,
      },
      withDeleted: true,
    });

    if (existingPermission) {
      if (existingPermission.deletedAt) {
        await permissionRepository.restore(existingPermission.id);
        console.log(`Restored permission: ${permissionData.permissionName}`);
      } else {
        console.log(`Permission already exists: ${permissionData.permissionName}`);
      }

      continue;
    }

    const newPermission = permissionRepository.create(permissionData);
    await permissionRepository.save(newPermission);
    console.log(`Created permission: ${permissionData.permissionName}`);
  }
}