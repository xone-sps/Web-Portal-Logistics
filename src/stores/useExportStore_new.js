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
                message.error(String(error));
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
                message.error(String(error));
                throw error;
            }
            finally {
                this.isExportTemplate = false;
            }
        },
        async importExcel(data) {
            if (this.isImportLoading)
                return;
            console.log(data);
            try {
                this.isImportLoading = true;
                const res = await api.post("v1/auth/users/me/shipments/management/imports/pre-shipment", data);
                if (res) {
                    console.log(res);
                    return res.data;
                }
            }
            catch (error) {
                message.error(String(error));
                throw error;
            }
            finally {
                this.isImportLoading = false;
            }
        },
        async exportCod({ status }) {
            if (this.isExportLoading)
                return;
            try {
                this.isExportLoading = true;
                const body = {
                    download: true,
                    formData: false,
                    status,
                };
                const finename = status === "pending" ? "ລາຍການລໍຖ້າການໂອນ" : "ລາຍການຮັບເງິນແລ້ວ";
                // ✅ Fix headers and responseType to handle binary data correctly
                const res = await api.post("cod/owner/list/export/list", body, {
                    responseType: "blob", // Important for binary files
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    },
                });
                const blob = new Blob([res.data], { type: "application/pdf" });
                if (res) {
                    // Create a link element
                    const link = document.createElement("a");
                    link.href = URL.createObjectURL(blob); // Create a URL for the Blob
                    link.download = `cod-receipt-${finename}.pdf`; // Set the file name
                    document.body.appendChild(link); // Append the link to the document
                    link.click(); // Programmatically click the link to trigger the download
                    document.body.removeChild(link); // Remove the link from the document
                }
            }
            catch (error) {
                message.error(String(error));
                throw error;
            }
            finally {
                this.isExportLoading = false;
            }
        },
    },
});
