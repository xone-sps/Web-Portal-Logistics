/**
 * Application Configuration
 * General app settings and constants
 */

export const APP_CONFIG = {
  name: 'HAL Express',
  version: '1.0.0',
  description: 'HAL Express, ຮຸ່ງອາລຸນ ຂົນສົ່ງດ່ວຍ',

  // Google Analytics
  analytics: {
    measurementId: 'G-ZLQJDYMTVQ',
    enabled: true
  },

  // Pagination
  pagination: {
    defaultPageSize: 20,
    pageSizeOptions: [10, 20, 50, 100]
  },

  // File Upload
  upload: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedFileTypes: [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel', // .xls
      'text/csv' // .csv
    ],
    acceptedExtensions: ['.xlsx', '.xls', '.csv']
  },

  // API
  api: {
    timeout: 30000, // 30 seconds
    retries: 3
  },

  // Date Format
  dateFormat: {
    display: 'DD/MM/YYYY',
    displayWithTime: 'DD/MM/YYYY HH:mm',
    api: 'YYYY-MM-DD',
    apiWithTime: 'YYYY-MM-DD HH:mm:ss'
  },

  // Cache
  cache: {
    ttl: 15 * 60 * 1000 // 15 minutes
  }
} as const;

// Freeze to prevent modifications
Object.freeze(APP_CONFIG);
