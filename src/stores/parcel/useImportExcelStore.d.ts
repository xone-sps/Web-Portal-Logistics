export declare const useImportExcelStore: import("pinia").StoreDefinition<"importExcelStore", {
    isLoading: boolean;
    isExportLoading: boolean;
    isExportTemplate: boolean;
    isImportLoading: boolean;
    isDirty: boolean;
    importId: File | null;
    fileExcel: File | null;
    excelFilename: string;
    groupedRows: any[];
    rowWatchers: Map<any, any>;
    current: number;
    excelErrors: {
        column_names: never[];
        rows: never[];
    };
    eventSource: EventSource | null;
    importProgress: number;
    importValidateProgress: number;
    isInitialImportProgress: boolean;
    userStore: import("pinia").Store<"user", {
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
}, {}, {
    previewExcelUpload(file: File, router: any): Promise<void>;
    onUploadValidateData(body: any): Promise<void>;
    saveUploadedData(router: any): Promise<void>;
    onSavePayloadData(body: any, router: any): Promise<void>;
    handleRemove(): void;
    cleanUp(): Promise<void>;
    showValidateDialogExcel(): Promise<void>;
    mapGroupedRows(rows: any): any[];
    isFormValid(): boolean;
    isRowValid(row: any): boolean;
    validateRow(row: any): void;
    watchRowsData(): void;
}>;
