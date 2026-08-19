import type { UserRole } from "@prisma/client";

import type { CurrentUser } from "@/lib/auth/session";

/** Super Admin: users, settings, audit logs, full system access. */
export function canManageSystem(user: CurrentUser): boolean {
  return user.role === "SUPER_ADMIN";
}

/** Any active staff account may use the register within its scope. */
export function canUseRegister(user: CurrentUser): boolean {
  return user.status === "ACTIVE";
}

/** Provost office and admin may create new correspondence. */
export function canCreateCorrespondence(user: CurrentUser): boolean {
  return (
    user.status === "ACTIVE" &&
    (user.role === "SUPER_ADMIN" || user.role === "PROVOST_STAFF")
  );
}

/** Provost office and admin see every letter; departments see only their own. */
export function canAccessAllCorrespondence(user: CurrentUser): boolean {
  return user.role === "SUPER_ADMIN" || user.role === "PROVOST_STAFF";
}

export function isDepartmentStaff(user: CurrentUser): boolean {
  return user.role === "DEPARTMENT_STAFF";
}

export function canManageRemarks(user: CurrentUser): boolean {
  return user.status === "ACTIVE";
}

/**
 * Scope filter for list/search/dashboard queries.
 *
 * Department staff must never fall open to the Provost-wide register. If their
 * account has no office assignment, we scope to an impossible id so every query
 * returns empty rather than everything.
 */
export function scopeForUser(user: CurrentUser): {
  destinationOfficeId?: string;
} {
  if (!isDepartmentStaff(user)) return {};
  return {
    destinationOfficeId:
      user.destinationOfficeId ?? "__no_department_assigned__",
  };
}

/** Office id used for dashboard/shell counts; undefined means Provost-wide. */
export function dashboardOfficeId(user: CurrentUser): string | undefined {
  return scopeForUser(user).destinationOfficeId;
}

export function roleLabel(role: UserRole): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "Super Administrator";
    case "PROVOST_STAFF":
      return "Provost Staff";
    case "DEPARTMENT_STAFF":
      return "Unit Staff";
    default:
      return role;
  }
}
