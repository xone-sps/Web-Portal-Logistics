/**
 * User Role Enums
 */

export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
  STAFF = 'staff',
  MANAGER = 'manager',
  CLIENT = 'client'
}

export enum UserPermission {
  VIEW_PARCELS = 'view_parcels',
  MANAGE_PARCELS = 'manage_parcels',
  VIEW_COD = 'view_cod',
  MANAGE_COD = 'manage_cod',
  VIEW_REPORTS = 'view_reports',
  MANAGE_USERS = 'manage_users'
}
