/**
 * COD Report Store
 *
 * State + actions for the COD report feature:
 * - Shipping summary dashboard (/report/cod)
 * - COD bill drill-down list (/report/cod/bills/:status)
 * - Shipment status drill-down list (/report/cod/shipments/:status)
 * - Export preview + PDF download for both drill-downs
 *
 * See docs/COD_REPORT_FEATURE.md for the feature overview.
 */

import { defineStore } from 'pinia';
import dayjs, { Dayjs } from 'dayjs';
import { notification } from 'ant-design-vue';
import { reportApi, savePdfBlob } from '@/api/modules/report.api';
import { formatDate } from '@/utils/format';
import type {
  ShippingSummaryResponse,
  ShipmentPayType,
  CodBillStatus,
  CodBillSummary,
  CodBillItem,
  ShipmentStatusBucket,
  ShipmentStatusItem,
  ShippingFeeBucket,
  CodBillExportResponse,
  ShipmentExportResponse,
  CursorPagination,
} from '@/types/report';

interface ListPaginationState {
  perPage: number;
  cursor: string;
  currentPage: number;
  nextPageUrl: string | null;
  prevPageUrl: string | null;
}

const emptyPagination = (): ListPaginationState => ({
  perPage: 20,
  cursor: '',
  currentPage: 1,
  nextPageUrl: null,
  prevPageUrl: null,
});

function applyPagination(state: ListPaginationState, pagination: CursorPagination, cursor: string) {
  state.nextPageUrl = pagination.next_page_url;
  state.prevPageUrl = pagination.prev_page_url;
  state.cursor = cursor;
}

function notifyError(error: any) {
  notification.error({
    message: 'ຜິດພາດ!',
    description: error?.response?.data?.message || error?.message || 'Request failed',
    placement: 'topRight',
    duration: 8,
  });
}

export const useCodReportStore = defineStore('codReportStore', {
  state: () => ({
    // Shared date filter (default: last 30 days)
    startDate: dayjs().subtract(30, 'day') as Dayjs | null,
    endDate: dayjs() as Dayjs | null,
    shipmentPayType: undefined as ShipmentPayType | undefined,

    // Shipping summary dashboard
    summary: null as ShippingSummaryResponse | null,
    summaryLoading: false,

    // COD bill drill-down list
    codBillSummary: null as CodBillSummary | null,
    codBills: [] as CodBillItem[],
    codBillsLoading: false,
    codBillsPagination: emptyPagination(),

    // Shipment status drill-down list
    shipmentSummary: null as ShippingFeeBucket | null,
    shipments: [] as ShipmentStatusItem[],
    shipmentsLoading: false,
    shipmentsPagination: emptyPagination(),

    // Export preview + PDF download
    exportPreview: null as CodBillExportResponse | ShipmentExportResponse | null,
    exportPreviewLoading: false,
    exportPdfLoading: false,
  }),

  getters: {
    startDateApi: (state): string => formatDate(state.startDate) || '',
    endDateApi: (state): string => formatDate(state.endDate) || '',
  },

  actions: {
    setDateRange(start: Dayjs | null, end: Dayjs | null) {
      this.startDate = start;
      this.endDate = end;
    },

    resetFilters() {
      this.startDate = dayjs().subtract(30, 'day');
      this.endDate = dayjs();
      this.shipmentPayType = undefined;
    },

    // ------------------------------------------------------------------
    // Shipping summary dashboard
    // ------------------------------------------------------------------
    async fetchShippingSummary() {
      if (!this.startDate || !this.endDate) return;
      this.summaryLoading = true;
      try {
        this.summary = await reportApi.getShippingSummary({
          start_date: this.startDateApi,
          end_date: this.endDateApi,
          shipment_pay_type: this.shipmentPayType,
        });
      } catch (error) {
        this.summary = null;
        notifyError(error);
      } finally {
        this.summaryLoading = false;
      }
    },

    // ------------------------------------------------------------------
    // COD bill drill-down list
    // ------------------------------------------------------------------
    async fetchCodBills(status: CodBillStatus, cursor = '') {
      this.codBillsLoading = true;
      if (!cursor) {
        this.codBills = [];
        this.codBillsPagination.cursor = '';
        this.codBillsPagination.currentPage = 1;
      }
      try {
        const response = await reportApi.getCodBills({
          status,
          start_date: this.startDateApi || undefined,
          end_date: this.endDateApi || undefined,
          per_page: this.codBillsPagination.perPage,
          cursor: cursor || undefined,
        });
        this.codBillSummary = response.summary;
        this.codBills = response.data;
        applyPagination(this.codBillsPagination, response.pagination, cursor);
      } catch (error) {
        this.codBills = [];
        this.codBillSummary = null;
        notifyError(error);
      } finally {
        this.codBillsLoading = false;
      }
    },

    // ------------------------------------------------------------------
    // Shipment status drill-down list
    // ------------------------------------------------------------------
    async fetchShipments(status: ShipmentStatusBucket, cursor = '') {
      if (!this.startDate || !this.endDate) return;
      this.shipmentsLoading = true;
      if (!cursor) {
        this.shipments = [];
        this.shipmentsPagination.cursor = '';
        this.shipmentsPagination.currentPage = 1;
      }
      try {
        const response = await reportApi.getShipmentStatusList({
          status,
          start_date: this.startDateApi,
          end_date: this.endDateApi,
          per_page: this.shipmentsPagination.perPage,
          cursor: cursor || undefined,
        });
        this.shipmentSummary = response.summary;
        this.shipments = response.data;
        applyPagination(this.shipmentsPagination, response.pagination, cursor);
      } catch (error) {
        this.shipments = [];
        this.shipmentSummary = null;
        notifyError(error);
      } finally {
        this.shipmentsLoading = false;
      }
    },

    // ------------------------------------------------------------------
    // Export: preview (JSON) → download (PDF)
    // ------------------------------------------------------------------
    async fetchCodBillsExportPreview(status: CodBillStatus) {
      this.exportPreviewLoading = true;
      this.exportPreview = null;
      try {
        this.exportPreview = await reportApi.getCodBillsExportPreview({
          status,
          start_date: this.startDateApi || undefined,
          end_date: this.endDateApi || undefined,
        });
      } catch (error) {
        notifyError(error);
      } finally {
        this.exportPreviewLoading = false;
      }
    },

    async downloadCodBillsPdf(status: CodBillStatus) {
      this.exportPdfLoading = true;
      try {
        const blob = await reportApi.downloadCodBillsPdf({
          status,
          start_date: this.startDateApi || undefined,
          end_date: this.endDateApi || undefined,
        });
        savePdfBlob(blob, `cod-bills-${status}-${this.startDateApi}-${this.endDateApi}.pdf`);
      } catch (error) {
        notifyError(error);
      } finally {
        this.exportPdfLoading = false;
      }
    },

    async fetchShipmentsExportPreview(status: ShipmentStatusBucket) {
      this.exportPreviewLoading = true;
      this.exportPreview = null;
      try {
        this.exportPreview = await reportApi.getShipmentsExportPreview({
          status,
          start_date: this.startDateApi,
          end_date: this.endDateApi,
          shipment_pay_type: this.shipmentPayType,
        });
      } catch (error) {
        notifyError(error);
      } finally {
        this.exportPreviewLoading = false;
      }
    },

    async downloadShipmentsPdf(status: ShipmentStatusBucket) {
      this.exportPdfLoading = true;
      try {
        const blob = await reportApi.downloadShipmentsPdf({
          status,
          start_date: this.startDateApi,
          end_date: this.endDateApi,
          shipment_pay_type: this.shipmentPayType,
        });
        savePdfBlob(blob, `shipments-${status}-${this.startDateApi}-${this.endDateApi}.pdf`);
      } catch (error) {
        notifyError(error);
      } finally {
        this.exportPdfLoading = false;
      }
    },

    clearExportPreview() {
      this.exportPreview = null;
    },
  },
});
