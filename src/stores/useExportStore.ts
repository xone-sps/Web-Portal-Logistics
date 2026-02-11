import { defineStore } from 'pinia';
import { api } from "@/plugins/axios";
import dayjs from "dayjs";
import { message } from "ant-design-vue";
import { v4 as uuidv4 } from "uuid";
import { formatDate } from "@/utils/format";

export const useExportStore = defineStore("export", {
  state: () => ({
    isExportLoading: false,
    isExportTemplate: false,
    isImportLoading: false,
    exportProgress: 0, // Progress percentage 0-100
    // Separate COD export states
    codExportLoading: {
      summary: false,
      pending: false,
      success: false,
    } as Record<string, boolean>,
    codExportProgress: {
      summary: 0,
      pending: 0,
      success: 0,
    } as Record<string, number>,
  }),

  actions: {
    async exportExcel({
      startDate,
      endDate,
      status,
      query,
      exportType,
    }: {
      startDate: string;
      endDate: string;
      status: string;
      query: string;
      exportType: string;
    }) {
      if (this.isExportLoading) return;
      try {
        this.isExportLoading = true;
        this.exportProgress = 0;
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
        const finename =
          exportType === "receive" ? "ລາຍການພັດສະດຸ" : "ລາຍການພັດສະດຸ";
        // ✅ Fix headers and responseType to handle binary data correctly
        const res = await api.post(
          "/v1/auth/users/me/shipments/exports/orders",
          body,
          {
            responseType: "blob", // Important for binary files
            timeout: 300000, // 5 minutes timeout for large exports
            headers: {
              "Content-Type": "application/json",
              Accept:
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            },
            onDownloadProgress: (progressEvent) => {
              if (progressEvent.total) {
                this.exportProgress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
              } else {
                // If total is not available, show indeterminate progress
                this.exportProgress = Math.min(this.exportProgress + 10, 90);
              }
            },
          }
        );
        if (res) {
          this.exportProgress = 100;
          const blob = new Blob([res.data], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `${finename}-(${status})-Shipment-Orders-${
            formattedStartDate || "all"
          }-${formattedEndDate || "all"}.xlsx`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);
        }
      } catch (error: any) {
        message.error(error?.message || "Export failed");
        throw error;
      } finally {
        this.isExportLoading = false;
        this.exportProgress = 0;
      }
    },

    async exportTemplate() {
      if (this.isExportTemplate) return;
      try {
        this.isExportTemplate = true;
        const body = {
          formData: false,
          download: true,
        };
        const res = await api.post("download/pre-shipment/template", body, {
          responseType: "blob", // Important for binary files
          headers: {
            "Content-Type": "application/json",
            Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          },
        });
        if (res && res.data) {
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
          message.success("ດາວໂຫຼດ template ສຳເລັດ");
        }
      } catch (error: any) {
        message.error(error?.message || "Template export failed");
        throw error;
      } finally {
        this.isExportTemplate = false;
      }
    },

    async importExcel(data: any) {
      if (this.isImportLoading) return;
      try {
        this.isImportLoading = true;
        const res = await api.post(
          "v1/auth/users/me/shipments/management/imports/pre-shipment",
          data
        );
        if (res) {
          console.log(res);
          return res.data;
        }
      } catch (error: any) {
        message.error(error?.message || "Import failed");
        throw error;
      } finally {
        this.isImportLoading = false;
      }
    },

    async exportCod({ startDate, endDate, status }: { startDate?: any; endDate?: any; status: string }) {
      // Use separate loading state for each status type
      if (this.codExportLoading[status]) return;
      try {
        this.codExportLoading[status] = true;
        this.codExportProgress[status] = 0;

        let body: Record<string, any> = {
          download: true,
          formData: false,
        };

        // Add status for non-summary requests
        if (status !== "summary") {
          body.status = status;
        }

        // Format dates - handle both Dayjs objects and strings
        const formattedStartDate = startDate ? dayjs(startDate).format("YYYY-MM-DD") : "";
        const formattedEndDate = endDate ? dayjs(endDate).format("YYYY-MM-DD") : "";

        // Add date filters if provided
        if (formattedStartDate) {
          body.start_date = formattedStartDate;
        }
        if (formattedEndDate) {
          body.end_date = formattedEndDate;
        }

        // Generate filename with current date and time
        const currentDateTime = dayjs().format("YYYY-MM-DD HH_mm_ss");
        const filename = status === "summary"
          ? `Customer COD Summarise List - ລາຍການພັດສະດຸ COD - ວັນທີ ${currentDateTime}`
          : status === "pending"
          ? `Customer COD Pending List - ລາຍການລໍຖ້າການໂອນ COD - ວັນທີ ${currentDateTime}`
          : `Customer COD Success List - ລາຍການໂອນສຳເລັດ COD - ວັນທີ ${currentDateTime}`;

        // Use different API endpoint based on status
        const apiEndpoint = status === "summary"
          ? "summarize/cod/owner/export/list"
          : "cod/owner/list/export/list";

        // ✅ Fix headers and responseType to handle Excel binary data correctly
        const res = await api.post(apiEndpoint, body, {
          responseType: "blob",
          timeout: 300000, // 5 minutes timeout for large exports
          headers: {
            "Content-Type": "application/json",
            Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          },
          onDownloadProgress: (progressEvent) => {
            if (progressEvent.total) {
              this.codExportProgress[status] = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            } else {
              // If total is not available, show indeterminate progress
              this.codExportProgress[status] = Math.min(this.codExportProgress[status] + 10, 90);
            }
          },
        });

        if (res && res.data) {
          this.codExportProgress[status] = 100;

          // Create blob with correct Excel MIME type
          const blob = new Blob([res.data], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          });

          // Create a link element
          const link = document.createElement("a");
          const url = URL.createObjectURL(blob);
          link.href = url;
          link.download = `${filename}.xlsx`;

          // Append to document temporarily and trigger download
          document.body.appendChild(link);
          link.click();

          // Clean up immediately
          document.body.removeChild(link);
          URL.revokeObjectURL(url);

          message.success("ດາວໂຫລດສຳເລັດ");
        }
      } catch (error) {
        message.error("ເກີດຂໍ້ຜິດພາດໃນການສົ່ງອອກ");
        throw error;
      } finally {
        this.codExportLoading[status] = false;
        this.codExportProgress[status] = 0;
      }
    },

    async downloadCodPaidPdf(data: any) {
      if (this.isExportLoading) return;
      try {
        this.isExportLoading = true;
        const randomId = Math.random().toString(36).substr(2, 9);
        
        // Make the API call to get the PDF file
        const response = await api.post(
          `download-cod-receipt-template/${data.id}`,
          {
            request_id: randomId,
          },
          {
            responseType: "blob", // Ensure the response is treated as binary data
            headers: {
              "Content-Type": "application/json",
              Accept: "application/pdf",
            },
          }
        );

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
      } catch (error) {
        console.error("Download COD PDF error:", error);
        message.error("ເກີດຂໍ້ຜິດພາດໃນການສົ່ງອອກ");
        throw error;
      } finally {
        this.isExportLoading = false;
      }
    },

  },
});
