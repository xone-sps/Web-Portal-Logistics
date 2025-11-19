/**
 * Download Helper Utilities
 */

import { message } from 'ant-design-vue';
import { MESSAGES } from '@/constants';

/**
 * Download blob as file
 */
export const downloadBlob = (
  blob: Blob,
  filename: string,
  showSuccess: boolean = true
): void => {
  try {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.URL.revokeObjectURL(url);

    if (showSuccess) {
      message.success(MESSAGES.SUCCESS.EXPORT);
    }
  } catch (error) {
    message.error(MESSAGES.ERROR.DOWNLOAD);
    throw error;
  }
};

/**
 * Download response data as file
 */
export const downloadResponseAsFile = (
  data: Blob | string,
  filename: string,
  mimeType: string = 'application/octet-stream'
): void => {
  const blob = data instanceof Blob ? data : new Blob([data], { type: mimeType });
  downloadBlob(blob, filename);
};

/**
 * Download Excel file
 */
export const downloadExcel = (data: Blob, filename: string): void => {
  const blob = new Blob([data], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  downloadBlob(blob, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
};

/**
 * Download PDF file
 */
export const downloadPDF = (data: Blob, filename: string): void => {
  const blob = new Blob([data], { type: 'application/pdf' });
  downloadBlob(blob, filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
};
