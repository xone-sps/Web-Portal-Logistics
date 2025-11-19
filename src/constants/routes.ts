/**
 * Application Route Constants
 */

export const ROUTES = {
  // Auth Routes
  LOGIN: '/login',
  REGISTER: '/register',
  CHANGE_PASSWORD: '/change-password',

  // Dashboard
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',

  // Parcel Routes
  PARCEL: {
    INBOUND: {
      INDEX: '/inbound',
      PROCESSING: '/inbound/processing',
      ARRIVED: '/inbound/arrived',
      DELIVERED: '/inbound/delivered'
    },
    OUTBOUND: {
      INDEX: '/outbound',
      PROCESSING: '/outbound/processing',
      ARRIVED: '/outbound/arrived',
      DELIVERED: '/outbound/delivered'
    },
    RETURN: {
      INDEX: '/return',
      PENDING: '/return/pending',
      RETURNING: '/return/returning',
      ARRIVED: '/return/arrived-origin',
      RETURNED: '/return/returned'
    },
    DETAIL: '/parcel/:id',
    REPORT: '/report-parcel'
  },

  // COD Routes
  COD: {
    ALL: '/cod',
    PENDING: '/cod/pending',
    COMPLETE: '/cod/complete',
    SUMMARY: '/cod/summary',
    DETAIL: '/cod/:id'
  },

  // Address Routes
  ADDRESS: {
    ALL: '/address',
    SENDER: '/address/sender',
    RECEIVER: '/address/receiver'
  },

  // Self Delivery Routes
  SELF_DELIVERY: {
    INDEX: '/self-delivery',
    MY_PARCEL: '/self-delivery/my-parcel',
    IMPORT_EXCEL: '/self-delivery/import-excel',
    UPLOAD_EXCEL: '/self-delivery/upload-excel',
    UPLOAD_PREVIEW: '/self-delivery/upload-preview',
    SUCCESS: '/self-delivery/success',
    DELIVERY_MORE: '/self-delivery/delivery-more',
    SEARCH: '/self-delivery/search'
  },

  // Client Routes
  CLIENT: {
    HOME: '/',
    ABOUT: '/about-us',
    SERVICES: '/services',
    BRANCH: '/branch',
    TRACKING: '/tracking',
    TRACKING_DETAIL: '/tracking/:id',
    CALCULATE_FREIGHT: '/calculate-freight',
    DOWNLOAD_APP: '/download-app',
    NEWS: '/news',
    NEWS_DETAIL: '/news/:id',
    PROMOTION: '/promotion',
    PARCEL: '/parcel'
  }
} as const;
