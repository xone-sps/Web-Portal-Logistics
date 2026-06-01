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

      // Declare these outside try for access in catch/finally
      let simulateInterval: ReturnType<typeof setInterval> | null = null;
      let isDownloadComplete = false;
      let abortController: AbortController | null = null;

      try {
        this.isExportLoading = true;
        this.exportProgress = 0;
        const exportId = uuidv4();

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

        const typeLabelMap: Record<string, string> = {
          receive: "ລາຍການພັດສະດຸຂາເຂົ້າ",
          excel: "ລາຍການພັດສະດຸຕີກັບ",
          default: "ລາຍການພັດສະດຸຂາອອກ",
        };
        const statusLabelMap: Record<string, string> = {
          processing: "ກຳລັງຈັດສົ່ງ",
          arrived_status: "ມາຮອດສາຂາ",
          success: "ສົ່ງສຳເລັດ",
          returned_processing: "ກຳລັງຕີກັບ",
          returned_success: "ຕີກັບສຳເລັດ",
        };
        const typeLabel = typeLabelMap[exportType] || typeLabelMap.default;
        const statusLabel = statusLabelMap[status] || status;
        const dateRange = `ວັນທີ ${formattedStartDate || "all"} ຫາ ${
          formattedEndDate || "all"
        }`;
        const filename = `${typeLabel} Shipment-Orders ${dateRange} Status - ${statusLabel}`;

        // Get base URL from axios instance
        const baseURL = (api.defaults.baseURL || "").replace(/\/$/, ""); // Remove trailing slash
        const token = localStorage.getItem("token") || "";

        abortController = new AbortController();

        // Track last known progress (don't reset on error)
        let lastProgress = 0;

        // Simulate slow progress when real progress stops
        const startSimulatedProgress = () => {
          if (simulateInterval) return;

          simulateInterval = setInterval(() => {
            if (isDownloadComplete) {
              if (simulateInterval) clearInterval(simulateInterval);
              return;
            }
            // Slowly increment progress (max 95% to show it's still processing)
            if (this.exportProgress < 95) {
              this.exportProgress = Math.min(this.exportProgress + 1, 95);
            }
          }, 3000); // Increment every 3 seconds
        };

        // Start SSE-like fetch for progress updates
        const startProgressStream = async () => {
          try {
            // Small delay to ensure POST request has started
            await new Promise((resolve) => setTimeout(resolve, 500));

            const progressUrl = `${baseURL}/v1/auth/users/me/shipments/exports/orders/progress/${exportId}`;
            const response = await fetch(progressUrl, {
              method: "GET",
              headers: {
                Authorization: `Bearer ${token}`,
                Accept: "text/event-stream",
              },
              signal: abortController?.signal,
            });

            if (!response.ok || !response.body) {
              // If can't connect to progress stream, start simulated progress
              startSimulatedProgress();
              return;
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = "";

            while (true) {
              const { done, value } = await reader.read();
              if (done) break;

              buffer += decoder.decode(value, { stream: true });

              // Parse SSE format: "event: loading\ndata: {...}\n\n"
              const messages = buffer.split("\n\n");
              buffer = messages.pop() || ""; // Keep incomplete message in buffer

              for (const msg of messages) {
                const lines = msg.split("\n");
                for (const line of lines) {
                  if (line.startsWith("data: ")) {
                    try {
                      const data = JSON.parse(line.slice(6));
                      // Update progress - parse as number and round
                      const progress = Math.round(Number(data.progress) || 0);

                      // Only update if progress increased (don't go backwards)
                      if (progress > lastProgress) {
                        lastProgress = progress;
                        this.exportProgress = progress;
                        console.log("Export progress:", progress, "%");
                      }

                      // When progress stream fails, start simulated progress
                      if (data.status === "failed" || data.error) {
                        console.warn("Progress stream ended, continuing with simulated progress");
                        startSimulatedProgress();
                        return;
                      }
                      if (data.status === "completed" || progress >= 100) {
                        this.exportProgress = 100;
                        return;
                      }
                    } catch (e) {
                      // Ignore parse errors
                    }
                  }
                }
              }
            }
          } catch (e: any) {
            if (e.name !== "AbortError") {
              console.warn("Progress stream error, starting simulated progress");
              startSimulatedProgress();
            }
          }
        };

        // Start POST request and progress stream in parallel
        const exportPromise = api.post(
          "/v1/auth/users/me/shipments/exports/orders",
          body,
          {
            responseType: "blob",
            timeout: 1800000, // 30 minutes timeout for large exports
            headers: {
              "Content-Type": "application/json",
              Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            },
          }
        );

        // Start progress stream (don't await - run in parallel)
        startProgressStream();

        // Wait for export to complete
        const fileRes = await exportPromise;

        // Stop all progress tracking
        isDownloadComplete = true;
        if (simulateInterval) clearInterval(simulateInterval);
        abortController?.abort();
        abortController = null;
        this.exportProgress = 100;

        const blobData = new Blob([fileRes.data], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });
        const url = window.URL.createObjectURL(blobData);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${filename}.xlsx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        message.success("ດາວໂຫລດສຳເລັດ");
      } catch (error: any) {
        // Clean up
        isDownloadComplete = true;
        if (simulateInterval) clearInterval(simulateInterval);
        abortController?.abort();

        // Only show error if it's not a timeout (file may still download)
        if (error?.code !== "ECONNABORTED") {
          message.error(error?.message || "Export failed");
        }
        console.error("Export error:", error);
      } finally {
        this.isExportLoading = false;
        // Don't reset progress immediately - keep showing 100% or last known progress
        setTimeout(() => {
          this.exportProgress = 0;
        }, 2000);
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
      if (this.codExportLoading[status] || this.isExportLoading) return;
      try {
        this.codExportLoading[status] = true;
        this.codExportProgress[status] = 0;
        // Also set general loading state for backward compatibility
        this.isExportLoading = true;
        this.exportProgress = 0;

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
              const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
              this.codExportProgress[status] = progress;
              this.exportProgress = progress;
            } else {
              // If total is not available, show indeterminate progress
              const progress = Math.min(this.codExportProgress[status] + 10, 90);
              this.codExportProgress[status] = progress;
              this.exportProgress = progress;
            }
          },
        });

        if (res && res.data) {
          this.codExportProgress[status] = 100;
          this.exportProgress = 100;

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
        this.isExportLoading = false;
        setTimeout(() => {
          this.exportProgress = 0;
        }, 2000);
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
