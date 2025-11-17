import { defineStore } from 'pinia';
import {api, apiUrl} from '@/plugins/axios';
import {notification, message} from "ant-design-vue";
import {v4 as uuidv4} from 'uuid';
import {reactive, watch} from "vue";
import AuthenticationEventSource from "@/hooks/custom-eventsource";
import {useUserStore} from '@/stores/useUserStore';
import type { Router } from 'vue-router';
import type { AxiosError } from 'axios';

// Extend File interface to include uid property
interface ExtendedFile extends File {
  uid?: string;
}

// Define types for better type safety
interface UploadPayload {
  formData: boolean;
  shipment_file?: ExtendedFile;
  import_id?: string;
  shipment_filename?: string;
  shipment_payload?: any[];
}

interface ExcelError {
  column_names: string[];
  rows: any[];
}

interface EventData {
  use_validate?: boolean;
  validate_progress?: number;
  progress?: number;
  error?: string;
  status?: string;
  completed_at?: string;
  status_code?: number;
}

interface ApiErrorResponse {
  data?: {
    column_names?: string[];
    rows?: any[];
    shipment_file?: {
      invalid_file_columns?: boolean;
    };
  } | string;
  message?: string;
}

// Type declaration for custom AuthenticationEventSource
interface AuthenticationEventSourceType {
  addEventListener(type: string, listener: (event: MessageEvent) => void): void;
  close(): void;
}


export const useImportExcelStore = defineStore('importExcelStore', {
    state: () => ({
        isLoading: false,
        isExportLoading: false,
        isExportTemplate: false,
        isImportLoading: false,
        isDirty: false,
        importId: null as string | null,
        fileExcel: null as ExtendedFile | null,
        excelFilename: '',
        groupedRows: [] as any[],
        rowWatchers: new Map(),
        current: 0,
        excelErrors: {
            column_names: [],
            rows: [],
        } as ExcelError,
        eventSource: null as AuthenticationEventSourceType | null,
        importProgress: 0,
        importValidateProgress: 0,
        isInitialImportProgress: false,
        selectedRows: new Set<number>(),
        isSelectAll: false,
    }),

    getters: {
        selectedRowsCount: (state) => state.selectedRows?.size || 0,
        hasSelectedRows: (state) => (state.selectedRows?.size || 0) > 0,
    },

    actions: {
        async previewExcelUpload(file: ExtendedFile, router: Router) {
            // const router = useRouter(); // ✅ moved inside the function

            const allowedExtensions = [".xls", ".xlsx"];
            const lowerName = file.name.toLowerCase();
            const isExcelFile = allowedExtensions.some(ext => lowerName.endsWith(ext));

            if (!isExcelFile) {
                this.fileExcel = null;
                this.excelFilename = '';
                notification.warning({
                    message: "ໄຟລບໍ່ຖືກຕ້ອງ!",
                    description: "ກະລຸນາອັບໂຫລດ Excel (.xls ຫຼື .xlsx).",
                    placement: "topRight",
                    duration: 3,
                });
                return;
            }

            this.fileExcel = file;
            this.importId = file.uid || uuidv4();
            this.excelFilename = file.name;

            const payload = {
                formData: true,
                shipment_file: file,
                import_id: file.uid || uuidv4(),
            }
            try {
                this.isImportLoading = true;
                // this.current++;
                await this.onUploadValidateData(payload);
                // Ensure isLoading is reset after upload validation completes
                this.isLoading = false;
                router.push({
                    name: 'import-excel-preview',
                });
            } catch (error) {
                message.error("ຜິດພາດໃນການອັບໂຫລດ Excel");
            } finally {
                this.isImportLoading = false;
            }
        },
        async onUploadValidateData(body: UploadPayload) {
            this.importProgress = 0;
            this.importValidateProgress = 0;
            this.isInitialImportProgress = true;
            try {
                const userStore = useUserStore();
                this.eventSource = new AuthenticationEventSource(
                    `${apiUrl}/v1/auth/users/me/shipments/management/imports/pre-shipment/progress/${body.import_id}`,
                    `${userStore.token}`
                );

                this.eventSource?.addEventListener('starting', () => {
                    this.isInitialImportProgress = true;
                })

                this.eventSource?.addEventListener('progress', (event: MessageEvent) => {
                    const data: EventData = JSON.parse(event.data)
                    if (data.use_validate) {
                        console.log(data)
                        this.isInitialImportProgress = true;
                        this.importValidateProgress = data.validate_progress || 0;
                    } else {
                        this.isInitialImportProgress = false;
                        this.importProgress = data.progress || 0;
                    }

                    if (data.error) {
                        this.isLoading = false;
                        console.log('Import progress failed:', data.error)
                    }
                    if (data.status === 'completed') {
                        notification.success({
                            message: "ສຳເລັດ!",
                            description: "ການໂຫລດ Excel ສຳເລັດ.",
                            placement: "topRight",
                            duration: 3,
                        });
                        console.log('Import progress completed at:', data.completed_at)
                        this.cleanUp()
                    }
                })

                this.eventSource?.addEventListener('error', (event: MessageEvent) => {
                    const data: EventData = JSON.parse(event.data)
                    console.log('Import progress error check:', data)
                    if (data.status_code !== 404) {
                        this.cleanUp()
                    }
                })

            } catch (error) {
                console.log('Check import progress axios errors: ', error);
            }

            try {
                const res = await api.post(
                    "v1/auth/users/me/shipments/management/imports/pre-shipment",
                    body,
                    {
                        headers: {
                            "Content-Type": "multipart/form-data", // Ensure it's multipart
                        },
                    }
                );
                // const response = await dataResourcesStore.manage(body);
                const validateData = res.data;
                this.excelErrors.column_names = validateData.data.column_names || [];
                this.excelErrors.rows = validateData.data.rows || [];
                // Reset map watcher
                this.rowWatchers = new Map();
                this.showValidateDialogExcel();
                this.groupedRows = this.mapGroupedRows(this.excelErrors.rows);
                this.isLoading = false; // Reset loading after upload validation is complete
            } catch (e) {
                const error = e as AxiosError<ApiErrorResponse>;
                
                // Check if the error has a response with status code 422
                if (error.response?.status === 422 && error.response?.data?.data === "ERROR NOT REGISTER COD") {
                    notification.error({
                        message: "ຜິດພາດ!",
                        description: "ທ່ານຍັງບໍ່ໄດ້ສະໝັກ COD. ຕ້ອງສະໝັກ COD ກ່ອນຈຶ່ງນຳໃຊ້ໄດ້.",
                        placement: "topRight",
                        duration: 6,
                    });
                } else {
                    let mes = "ມີບາງຢ່າງຜິດພາດໃນການອັບໂຫລດ.";
                    const responseData = error?.response?.data;

                    if (responseData) {
                        const errorData = responseData.data;

                        if (typeof errorData === 'object' && errorData?.shipment_file?.invalid_file_columns) {
                            mes = "ໄຟລ Excel ບໍ່ຖືກຮູບແບບ: ຄໍລຳບໍ່ຖືກຕ້ອງ.";
                        }
                        // Optionally handle column_names and rows if present (only for object type)
                        if (typeof errorData === 'object' && errorData) {
                            this.excelErrors.column_names = errorData.column_names || [];
                            this.excelErrors.rows.splice(0, this.excelErrors.rows.length, ...(errorData.rows || []));
                            this.rowWatchers = new Map();
                        }
                        // Or use the main message if exists
                        mes = responseData.message || mes;
                    }
                    notification.error({
                        message: "ຜິດພາດ!",
                        description: mes,
                        placement: "topRight",
                        duration: 3,
                    });
                }
                this.cleanUp();
            }
            // this.groupedRows = this.mapGroupedRows(this.excelErrors.rows);
        },


        async saveUploadedData(router: Router) {
            if (!this.isFormValid) {
                message.warning("ຂໍ້ມູນບໍ່ຖືກຕ້ອງ ກະລຸນາກວດສອບ ກ່ອນບັນທຶກ.",);
                return;
            }

            try {
                this.isLoading = true;
                this.importProgress = 0;
                this.importValidateProgress = 0;
                this.isInitialImportProgress = true;
                
                const payload = this.groupedRows.map(row => {
                    return row.data;
                });

                // Generate unique import id
                const importId = uuidv4()
                const body = {
                    formData: false,
                    shipment_filename: this.excelFilename,
                    shipment_payload: payload,
                    import_id: importId,
                };
                await this.onSavePayloadData(body, router);
            } catch (error) {
                console.error('Error in saveUploadedData:', error);
                message.error("ຜິດພາດໃນການບັນທຶກຂໍ້ມູນ");
                this.cleanUp();
            }
        },

        async onSavePayloadData(body: UploadPayload, router: Router) {
            // const router = useRouter();
            this.importProgress = 0;
            this.importValidateProgress = 0;
            this.isInitialImportProgress = true;

            try {
                const userStore = useUserStore();
                this.eventSource = new AuthenticationEventSource(
                    `${apiUrl}/v1/auth/users/me/shipments/management/imports/pre-shipment/progress/${body.import_id}`,
                    `${userStore.token}`
                );

                this.eventSource?.addEventListener('starting', () => {
                    this.isInitialImportProgress = true;
                })

                this.eventSource?.addEventListener('progress', (event: MessageEvent) => {
                    const data: EventData = JSON.parse(event.data)
                    if (data.use_validate) {
                        this.isInitialImportProgress = true;
                        this.importValidateProgress = data.validate_progress || 0;
                    } else {
                        this.isInitialImportProgress = false;
                        this.importProgress = data.progress || 0;
                    }

                    if (data.error) {
                        this.isLoading = false;
                        console.log('Data payload progress failed:', data.error)
                    }
                    if (data.status === 'completed') {
                        notification.success({
                            message: "ສຳເລັດ!",
                            description: "ການບັນທຶກຂໍ້ມູນ ສຳເລັດ.",
                            placement: "topRight",
                            duration: 3,
                        });
                        this.excelErrors = {column_names: [], rows: []};
                        // Reset map watcher
                        this.rowWatchers = new Map();
                        this.excelFilename = '';
                        console.log('Data payload progress completed at:', data.completed_at)
                        this.cleanUp()
                        this.current++;
                        router.push({
                            name: 'import-excel-success', // force change
                        });
                    }
                })

                this.eventSource?.addEventListener('error', (event: MessageEvent) => {
                    const data: EventData = JSON.parse(event.data)
                    console.log('Data payload progress error check:', data)
                    if (data.status_code !== 404) {
                        this.cleanUp()
                    }
                })

            } catch (error) {
                console.log('Check data payload progress axios errors: ', error);
            }
            try {
                this.isLoading = true;
                const res = await api.post(
                    "v1/auth/users/me/shipments/management/imports/pre-shipment/payload",
                    body,
                );
                console.log(res)
                this.isDirty = false;
                notification.success({
                    message: "ສຳເລັດ!",
                    description: "ການບັນທຶກຂໍ້ມູນ ສຳເລັດ.",
                    placement: "topRight",
                    duration: 3,
                });
                router.push({
                    name: 'import-excel-success',
                });
                this.cleanUp();
            } catch (e) {
                const error = e as AxiosError<ApiErrorResponse>;
                
                // Check if the error has a response with status code 422
                if (error.response?.status === 422 && error.response?.data?.data === "ERROR NOT REGISTER COD") {
                    notification.error({
                        message: "ຜິດພາດ!",
                        description: "ERROR NOT REGISTER COD",
                        placement: "topRight",
                        duration: 5,
                    });
                } else {
                    let ms = "ມີບາງຢ່າງຜິດພາດໃນການບັນທຶກຂໍ້ມູນ.";
                    const errorData = error?.response?.data?.data;
                    if (errorData && typeof errorData === 'object') {
                        if (!errorData.shipment_file) {
                            this.excelErrors.column_names = errorData.column_names || [];
                            // Update rows array in-place so its reference stays the same:
                            this.excelErrors.rows.splice(0, this.excelErrors.rows.length, ...(errorData.rows || []));
                            // Reset map watcher
                            this.rowWatchers = new Map();
                        }
                    } else if (error?.response?.data) {
                        ms = error?.response?.data?.message ?? ms;
                    }
                    message.error("ມີບາງຢ່າງຜິດພາດໃນການບັນທຶກຂໍ້ມູນ");
                }
                this.cleanUp()
            }
        },

        handleRemove() {
            this.fileExcel = null;
            this.excelFilename = '';
        },

        async cleanUp() {
            if (this.eventSource) {
                this.eventSource.close()
                this.eventSource = null
            }
            this.importProgress = 0;
            this.importValidateProgress = 0;
            this.isLoading = false;
            this.isInitialImportProgress = false;
            this.fileExcel = null;
            this.excelFilename = '';
            // Reset selection state
            this.selectedRows = new Set<number>();
            this.isSelectAll = false;
        },
        async showValidateDialogExcel() {
            // this.showErrorDialog = true;
            // this.isDirty = true;
            // try {
            //     this.refModalError.maximizable = true;
            // } catch (e) {
            //     console.log('showValidateDialogExcel: ', e);
            // }
        },

        mapGroupedRows(rows: any[]) {
            const mapByRowIndex: Record<string, any> = {};
            rows.forEach((errorObj: any) => {
                const rIdx = errorObj?.row_index;
                if (rIdx === undefined || rIdx === null) return;

                if (!mapByRowIndex[rIdx]) {
                    mapByRowIndex[rIdx] = reactive({
                        data: [...(errorObj?.data || [])],
                        origin_data: [...(errorObj?.data || [])],
                        colErrors: {},
                        errorMessage: errorObj.message || "",
                        has_error: errorObj.has_error || false,
                        isValid: false,
                        rowIndex: rIdx,
                    });
                }

                if (errorObj.column_index !== undefined && errorObj.column_index !== null) {
                    mapByRowIndex[rIdx].colErrors[errorObj.column_index] = errorObj.message;
                }
            });

            const items = Object.entries(mapByRowIndex).map(([rowIndex, rowData]: [string, any]) => {
                return reactive({
                    ...rowData,
                    rowIndex: Number(rowIndex),
                });
            });

            items.sort((a, b) => b.has_error - a.has_error);
            return items;
        },
        // Computed property to check if the entire form is valid
        isFormValid() {
            const rows = this.groupedRows || [];
            if (rows.length === 0) return false;
            const validStates = rows.map(row => this.isRowValid(row));
            return validStates.every(valid => valid);
        },

        // Check if a row is valid
        isRowValid(row: any) {
            const hasErrors = row.colErrors && Object.values(row.colErrors).some((error) => {
                    return error !== null && error !== undefined && error !== ''
                }
            );

            const requiredIndices = [2, 3, 5, 6, 7, 8, 9];
            const hasAllRequiredFields = requiredIndices.every(index => row.data[index]);
            return !hasErrors && hasAllRequiredFields;
        },
        validateRow(row: any) {
            this.isDirty = true;
            // Clear errors if conditions are met
            const requiredIndices = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12];

            // Special handling for index 11 (COD related field)
            if (row.data[10] && typeof row.data[10] === 'string' && row.data[10].includes('COD')) {
                // Index 11 is required if index 10 contains "COD"
                if (!row.data[11]) {
                    row.colErrors[11] = 'ຕ້ອງການຂໍ້ມູນເມື່ອເລືອກ COD';
                    row.isValid = false;
                } else if (row.colErrors[11]) {
                    // Clear error if value exists
                    row.colErrors[11] = '';
                }
            } else {
                // If index 10 does not contain "COD", clear any errors for index 11
                row.colErrors[11] = '';
            }

            // Handle other required fields
            for (const index of requiredIndices) {
                // Skip if no data or no error for this column
                if (!row.data[index] || !row.colErrors[index]) continue;

                // Clear error if there's no original data or if data has changed
                const hasOriginalData = !!row.origin_data[index];
                const dataHasChanged = hasOriginalData && row.data[index] !== row.origin_data[index];

                if (!hasOriginalData || dataHasChanged) {
                    row.colErrors[index] = '';
                }
            }

            // After processing all validations, update the row's validity status
            row.isValid = this.isRowValid(row);
            // row.isValid = importExcelStore.isRowValid(row);
        },
        watchRowsData() {
            // Clean up old watchers
            this.rowWatchers.forEach((unwatch, rowId) => {
                if (!this.groupedRows.some(row => row.rowIndex === rowId)) {
                    unwatch();
                    this.rowWatchers.delete(rowId);
                }
            });

            // Register new watchers
            this.groupedRows.forEach(row => {
                if (!this.rowWatchers.has(row.rowIndex)) {
                    const unwatch = watch(
                        () => [...row.data],
                        () => this.validateRow(row),
                        {deep: true}
                    );
                    this.rowWatchers.set(row.rowIndex, unwatch);
                }
            });
        },

        // Selection management methods
        toggleRowSelection(rowIndex: number) {
            if (!this.selectedRows) {
                this.selectedRows = new Set<number>();
            }
            if (this.selectedRows.has(rowIndex)) {
                this.selectedRows.delete(rowIndex);
            } else {
                this.selectedRows.add(rowIndex);
            }
            this.updateSelectAllState();
        },

        toggleSelectAll() {
            if (!this.selectedRows) {
                this.selectedRows = new Set<number>();
            }
            if (this.isSelectAll) {
                this.selectedRows.clear();
                this.isSelectAll = false;
            } else {
                this.selectedRows.clear();
                this.groupedRows.forEach(row => {
                    this.selectedRows.add(row.rowIndex);
                });
                this.isSelectAll = true;
            }
        },

        updateSelectAllState() {
            if (!this.selectedRows) {
                this.selectedRows = new Set<number>();
            }
            const totalRows = this.groupedRows.length;
            const selectedCount = this.selectedRows.size;
            this.isSelectAll = selectedCount === totalRows && totalRows > 0;
        },

        deleteSelectedRows() {
            if (!this.selectedRows || this.selectedRows.size === 0) return 0;

            const rowIndicesToDelete = Array.from(this.selectedRows).sort((a, b) => b - a);
            let deletedCount = 0;

            rowIndicesToDelete.forEach(rowIndex => {
                const indexToRemove = this.groupedRows.findIndex(row => row.rowIndex === rowIndex);
                if (indexToRemove !== -1) {
                    this.groupedRows.splice(indexToRemove, 1);
                    deletedCount++;
                }
            });

            this.selectedRows.clear();
            this.isSelectAll = false;
            
            return deletedCount;
        },

        clearSelection() {
            if (!this.selectedRows) {
                this.selectedRows = new Set<number>();
            }
            this.selectedRows.clear();
            this.isSelectAll = false;
        },

    },
});
