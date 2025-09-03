import { useAuth } from "@/contexts/AuthContext";
import * as roleHelpers from "@/lib/roles";
import { User } from "@/lib/types";

export const useRoles = () => {
  const { currentUser } = useAuth();

  return {
    user: currentUser,
    hasRole: (role: string) => roleHelpers.hasRole(currentUser, role),
    hasAnyRole: (roles: string[]) => roleHelpers.hasAnyRole(currentUser, roles),
    hasAllRoles: (roles: string[]) =>
      roleHelpers.hasAllRoles(currentUser, roles),
    isSuperAdmin: roleHelpers.isSuperAdmin(currentUser),
    isSeller: roleHelpers.isSeller(currentUser),
    isBuyer: roleHelpers.isBuyer(currentUser),
    isAffiliate: roleHelpers.isAffiliate(currentUser),
    isSupportFinance: roleHelpers.isSupportFinance(currentUser),
    isAdmin: roleHelpers.isAdmin(currentUser),
    canAccessAdmin: roleHelpers.canAccessAdmin(currentUser),
    canManageProducts: roleHelpers.canManageProducts(currentUser),
    canManageOrders: roleHelpers.canManageOrders(currentUser),
    canManageAffiliates: roleHelpers.canManageAffiliates(currentUser),
    canViewAnalytics: roleHelpers.canViewAnalytics(currentUser),
    canManagePayouts: roleHelpers.canManagePayouts(currentUser),
    canManageCourses: roleHelpers.canManageCourses(currentUser),
    canManageSubscriptions: roleHelpers.canManageSubscriptions(currentUser),
    canManageStorefront: roleHelpers.canManageStorefront(currentUser),
    canManageCoupons: roleHelpers.canManageCoupons(currentUser),
    canManageSupportTickets: roleHelpers.canManageSupportTickets(currentUser),
  };
};
