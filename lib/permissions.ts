export const SERVICE_PERMISSIONS = {
    BANKS: "banks",
    PROJECTS: "projects",
    EMPLOYEES: "employees",
    CLIENTS: "clients",
    REQUISITIONS: "requisitions",
    REVENUE: "revenue",
    REPORTS: "reports",
    VOUCHERS: "vouchers",
} as const;

export type ServicePermission = typeof SERVICE_PERMISSIONS[keyof typeof SERVICE_PERMISSIONS];

export interface UserPermissions {
    projects: string[]; // List of project IDs
    services: Record<ServicePermission, boolean>;
}

export const DEFAULT_PERMISSIONS: UserPermissions = {
    projects: [],
    services: {
        [SERVICE_PERMISSIONS.BANKS]: true,
        [SERVICE_PERMISSIONS.PROJECTS]: true,
        [SERVICE_PERMISSIONS.EMPLOYEES]: true,
        [SERVICE_PERMISSIONS.CLIENTS]: true,
        [SERVICE_PERMISSIONS.REQUISITIONS]: true,
        [SERVICE_PERMISSIONS.REVENUE]: true,
        [SERVICE_PERMISSIONS.REPORTS]: true,
        [SERVICE_PERMISSIONS.VOUCHERS]: true,
    },
};
