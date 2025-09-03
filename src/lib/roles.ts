import { User } from "@/lib/types";

export const ROLES = {
  SUPER_ADMIN: "super-admin",
  SELLER: "seller",
  BUYER: "buyer",
  AFFILIATE: "affiliate",
  SUPPORT_FINANCE: "support-finance",
} as const;

export const hasRole = (user: User | null, role: string): boolean => {
  if (!user) return false;
  return user.roles?.includes(role) || false;
};

export const hasAnyRole = (user: User | null, roles: string[]): boolean => {
  if (!user) return false;
  return roles.some((role) => user.roles?.includes(role));
};

export const hasAllRoles = (user: User | null, roles: string[]): boolean => {
  if (!user) return false;
  return roles.every((role) => user.roles?.includes(role));
};

export const isSuperAdmin = (user: User | null): boolean => {
  return hasRole(user, ROLES.SUPER_ADMIN);
};

export const isSeller = (user: User | null): boolean => {
  return hasRole(user, ROLES.SELLER);
};

export const isBuyer = (user: User | null): boolean => {
  return hasRole(user, ROLES.BUYER);
};

export const isAffiliate = (user: User | null): boolean => {
  return hasRole(user, ROLES.AFFILIATE);
};

export const isSupportFinance = (user: User | null): boolean => {
  return hasRole(user, ROLES.SUPPORT_FINANCE);
};

export const isAdmin = (user: User | null): boolean => {
  return isSuperAdmin(user) || isSupportFinance(user);
};

// Role-based access control for components
export const canAccessAdmin = (user: User | null): boolean => {
  return isSuperAdmin(user) || isSupportFinance(user);
};

export const canManageProducts = (user: User | null): boolean => {
  return isSeller(user) || isSuperAdmin(user);
};

export const canManageOrders = (user: User | null): boolean => {
  return isSeller(user) || isSuperAdmin(user) || isSupportFinance(user);
};

export const canManageAffiliates = (user: User | null): boolean => {
  return isSeller(user) || isSuperAdmin(user);
};

export const canViewAnalytics = (user: User | null): boolean => {
  return isSeller(user) || isSuperAdmin(user);
};

export const canManagePayouts = (user: User | null): boolean => {
  return isSeller(user) || isAffiliate(user) || isSuperAdmin(user);
};

export const canManageCourses = (user: User | null): boolean => {
  return isSeller(user) || isSuperAdmin(user);
};

export const canManageSubscriptions = (user: User | null): boolean => {
  return isSeller(user) || isSuperAdmin(user);
};

export const canManageStorefront = (user: User | null): boolean => {
  return isSeller(user) || isSuperAdmin(user);
};

export const canManageCoupons = (user: User | null): boolean => {
  return isSeller(user) || isSuperAdmin(user);
};

export const canManageSupportTickets = (user: User | null): boolean => {
  return isSupportFinance(user) || isSuperAdmin(user);
};
