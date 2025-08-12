export declare const useExportStore: import("pinia").StoreDefinition<"export", {
    isExportLoading: boolean;
    isExportTemplate: boolean;
    isImportLoading: boolean;
}, {}, {
    exportExcel({ startDate, endDate, status, query, exportType, }: {
        startDate: string;
        endDate: string;
        status: string;
        query: string;
        exportType: string;
    }): Promise<void>;
    exportTemplate(): Promise<void>;
    importExcel(data: any): Promise<any>;
    exportCod({ startDate, endDate, status }: {
        startDate: string;
        endDate: string;
        status: string;
    }): Promise<void>;
    downloadCodPaidPdf(data: any): Promise<void>;
}>;
