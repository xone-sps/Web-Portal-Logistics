export declare const useUserStore: import("pinia").StoreDefinition<"user", {
    user: null;
    token: string;
    refreshToken: string;
    permissions: never[];
}, {
    isAuthenticated: (state: {
        user: null;
        token: string;
        refreshToken: string;
        permissions: never[];
    } & import("pinia").PiniaCustomStateProperties<{
        user: null;
        token: string;
        refreshToken: string;
        permissions: never[];
    }>) => boolean;
    currentUser: (state: {
        user: null;
        token: string;
        refreshToken: string;
        permissions: never[];
    } & import("pinia").PiniaCustomStateProperties<{
        user: null;
        token: string;
        refreshToken: string;
        permissions: never[];
    }>) => null;
    hasPermission: (state: {
        user: null;
        token: string;
        refreshToken: string;
        permissions: never[];
    } & import("pinia").PiniaCustomStateProperties<{
        user: null;
        token: string;
        refreshToken: string;
        permissions: never[];
    }>) => (permission: string) => boolean;
}, {
    signIn(data: {
        phone: string;
        password: string;
    }): Promise<void>;
    logout(): Promise<void>;
    loadUser(): void;
    refreshTokenAction(): Promise<boolean>;
}>;
