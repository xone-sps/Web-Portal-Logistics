import { defineStore } from 'pinia';
import { api } from "@/plugins/axios.js";
import dayjs from "dayjs";
import { message } from "ant-design-vue";
import { v4 as uuidv4 } from "uuid";
export const useExportStore = defineStore("export", {
    state: () => ({
        isExportLoading: false,
        isExportTemplate: false,
        isImportLoading: false,
    }),
    actions: {
        async exportExcel({ startDate, endDate, status, query, exportType, }) {
            if (this.isExportLoading)
                return;
            try {
                this.isExportLoading = true;
                const exportId = uuidv4();
                // ✅ Format the dates to Y-m-d
                // const formattedStartDate = startDate ? dayjs(startDate).format('YYYY-MM-DD') : null;
                // const formattedEndDate = endDate ? dayjs(endDate).format('YYYY-MM-DD') : null;
                const formattedStartDate = startDate
                    ? dayjs(startDate).format("YYYY-MM-DD")
                    : null;
                const formattedEndDate = endDate
                    ? dayjs(endDate).format("YYYY-MM-DD")
                    : null;
                const body = {
                    start_date: formattedStartDate,
                    end_date: formattedEndDate,
                    export_id: exportId,
                    status,
                    type: exportType,
                    q: query,
                };
                const finename = exportType === "receive" ? "ລາຍການພັດສະດຸ" : "ລາຍການພັດສະດຸ";
                // ✅ Fix headers and responseType to handle binary data correctly
                const res = await api.post("/v1/auth/users/me/shipments/exports/orders", body, {
                    responseType: "blob", // Important for binary files
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    },
                });
                if (res) {
                    const blob = new Blob([res.data], {
                        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    });
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${finename}-(${status})-Shipment-Orders-${formattedStartDate || "all"}-${formattedEndDate || "all"}.xlsx`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    window.URL.revokeObjectURL(url);
                }
            }
            catch (error) {
                message.error(error?.message || "Export failed");
                throw error;
            }
            finally {
                this.isExportLoading = false;
            }
        },
        async exportTemplate() {
            if (this.isExportTemplate)
                return;
            try {
                this.isExportTemplate = true;
                const body = {
                    formData: false,
                    download: true,
                };
                const res = await api.post("download/pre-shipment/template", body);
                if (res) {
                    const blob = new Blob([res.data], {
                        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    });
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "pre-shipment-template.xlsx";
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    window.URL.revokeObjectURL(url);
                }
            }
            catch (error) {
                message.error(error?.message || "Template export failed");
                throw error;
            }
            finally {
                this.isExportTemplate = false;
            }
        },
        async importExcel(data) {
            if (this.isImportLoading)
                return;
            try {
                this.isImportLoading = true;
                const res = await api.post("v1/auth/users/me/shipments/management/imports/pre-shipment", data);
                if (res) {
                    console.log(res);
                    return res.data;
                }
            }
            catch (error) {
                message.error(error?.message || "Import failed");
                throw error;
            }
            finally {
                this.isImportLoading = false;
            }
        },
        async exportCod({ startDate, endDate, status }) {
            if (this.isExportLoading)
                return;
            try {
                this.isExportLoading = true;
                let body;
                if (status === "summary") {
                    body = {
                        download: true,
                        formData: false,
                    };
                }
                else {
                    body = {
                        download: true,
                        formData: false,
                        // start_date: formatDate(startDate),
                        // end_date: formatDate(endDate),
                        status: status,
                    };
                }
                const finename = status === "pending" ? "ສະຫຼຸບຍອດລໍຖ້າການໂອນ" :
                    status === "summary" ? "ສະຫຼຸບຍອດ" :
                        status === "success" ? "ສະຫຼຸບຍອດລາຍການຮັບເງິນແລ້ວ" :
                            "ສະຫຼຸບຍອດລາຍການຮັບເງິນແລ້ວ";
                // ✅ Fix headers and responseType to handle Excel binary data correctly
                const res = await api.post("cod/owner/list/export/list", body, {
                    responseType: "blob", // Important for binary files
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    },
                });
                if (res && res.data) {
                    // Create blob with correct Excel MIME type
                    const blob = new Blob([res.data], {
                        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    });
                    // Create a link element
                    const link = document.createElement("a");
                    const url = URL.createObjectURL(blob);
                    link.href = url;
                    link.download = `${finename}-cod.xlsx`;
                    // Append to document temporarily and trigger download
                    document.body.appendChild(link);
                    link.click();
                    // Clean up immediately
                    document.body.removeChild(link);
                    URL.revokeObjectURL(url);
                    message.success("ດາວໂຫລດສຳເລັດ");
                }
            }
            catch (error) {
                message.error("ເກີດຂໍ້ຜິດພາດໃນການສົ່ງອອກ");
                throw error;
            }
            finally {
                this.isExportLoading = false;
            }
        },
        async downloadCodPaidPdf(data) {
            if (this.isExportLoading)
                return;
            try {
                this.isExportLoading = true;
                const randomId = Math.random().toString(36).substr(2, 9);
                // Make the API call to get the PDF file
                const response = await api.post(`download-cod-receipt-template/${data.id}`, {
                    request_id: randomId,
                }, {
                    responseType: "blob", // Ensure the response is treated as binary data
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/pdf",
                    },
                });
                if (response && response.data) {
                    // Create a Blob from the response data
                    const blob = new Blob([response.data], { type: "application/pdf" });
                    // Create a link element
                    const link = document.createElement("a");
                    const url = URL.createObjectURL(blob);
                    link.href = url;
                    link.download = `cod-receipt-${data.id}.pdf`;
                    // Append to document temporarily and trigger download
                    document.body.appendChild(link);
                    link.click();
                    // Clean up immediately
                    document.body.removeChild(link);
                    URL.revokeObjectURL(url);
                    message.success("ດາວໂຫລດສຳເລັດ");
                }
            }
            catch (error) {
                console.error("Download COD PDF error:", error);
                message.error("ເກີດຂໍ້ຜິດພາດໃນການສົ່ງອອກ");
                throw error;
            }
            finally {
                this.isExportLoading = false;
            }
        },
    },
});
