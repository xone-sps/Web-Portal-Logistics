import { ref } from 'vue';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import dayjs from 'dayjs';
import { notification } from 'ant-design-vue';

export function usePdfExport() {
  const isExporting = ref(false);

  const exportToPDF = async (
    element: HTMLElement | any,
    options: {
      filename?: string;
      selectedCount?: number;
      orientation?: 'portrait' | 'landscape';
      format?: string;
    } = {}
  ) => {
    if (!element) {
      notification.error({
        message: "ຜິດພາດ!",
        description: "ບໍ່ພົບອົງປະກອບທີ່ຈະສົ່ງອອກ",
        placement: "topRight",
        duration: 3,
      });
      return;
    }

    isExporting.value = true;
    let targetElement: HTMLElement;
    let wasHidden = false;

    try {
      // Wait for component to render
      await new Promise(resolve => setTimeout(resolve, 100));
      
      targetElement = element.$el || element;
      
      // Check if element or parent is hidden
      const elementStyle = window.getComputedStyle(targetElement);
      const parentElement = targetElement.parentElement;
      const parentStyle = parentElement ? window.getComputedStyle(parentElement) : null;
      
      // Temporarily show hidden elements
      if (elementStyle.display === 'none' || elementStyle.visibility === 'hidden' ||
          (parentStyle && (parentStyle.display === 'none' || parentStyle.visibility === 'hidden'))) {
        wasHidden = true;
        if (parentElement) {
          parentElement.style.display = 'block';
          parentElement.style.visibility = 'visible';
          parentElement.style.position = 'absolute';
          parentElement.style.left = '-9999px';
          parentElement.style.top = '-9999px';
        }
        targetElement.style.display = 'block';
        targetElement.style.visibility = 'visible';
        
        // Wait for re-render
        await new Promise(resolve => setTimeout(resolve, 200));
      }
      
      // Ensure element has content and dimensions
      if (targetElement.offsetWidth === 0 || targetElement.offsetHeight === 0) {
        throw new Error('Element has no visible content to export');
      }
      
      // Create canvas from element
      const canvas = await html2canvas(targetElement, {
        scale: 2, // Higher quality
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        width: targetElement.scrollWidth || targetElement.offsetWidth,
        height: targetElement.scrollHeight || targetElement.offsetHeight,
        logging: false, // Disable console logs
        onclone: (clonedDoc) => {
          // Ensure cloned document has proper styling
          const clonedElement = clonedDoc.querySelector('[data-html2canvas-clone]') || clonedDoc.body;
          if (clonedElement && clonedElement instanceof HTMLElement) {
            clonedElement.style.display = 'block';
            clonedElement.style.visibility = 'visible';
          }
        }
      });

      // Create PDF with thermal receipt dimensions (same as print layout)
      const imgData = canvas.toDataURL('image/png');
      
      // Convert 7.5cm x 13cm to mm (thermal receipt size)
      const pageWidth = 75; // 7.5cm in mm
      const pageHeight = 130; // 13cm in mm
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [pageWidth, pageHeight] // Custom size matching print layout
      });

      // Calculate image dimensions to fit the thermal receipt size
      const pdfWidth = pageWidth;

      // Handle multiple bills - each bill gets its own page (like print layout)
      const billElements = targetElement.querySelectorAll('.bill-capture');
      
      if (billElements.length > 0) {
        // Multiple bills - create separate page for each (matching print behavior)
        for (let index = 0; index < billElements.length; index++) {
          const billElement = billElements[index] as HTMLElement;
          
          if (index > 0) {
            pdf.addPage();
          }
          
          // Create canvas for individual bill with thermal receipt dimensions
          const billCanvas = await html2canvas(billElement, {
            scale: 3, // Higher scale for better quality on small thermal receipt
            useCORS: true,
            allowTaint: false,
            backgroundColor: '#ffffff',
            width: billElement.scrollWidth || billElement.clientWidth,
            height: billElement.scrollHeight || billElement.clientHeight,
            logging: false,
          });
          
          const billImgData = billCanvas.toDataURL('image/png');
          
          // Calculate dimensions to fit thermal receipt page (7.5cm x 13cm)
          // Add padding similar to print layout: padding: 6px 8px 6px 14px
          const leftPadding = 2; // 14px converted to mm (approximately 4mm)
          const rightPadding = 2; // 8px converted to mm (approximately 2mm)
          const topPadding = 2; // 6px converted to mm (approximately 2mm)
          
          const availableWidth = pdfWidth - leftPadding - rightPadding;
          const availableHeight = pageHeight - topPadding - 2; // bottom padding
          
          const aspectRatio = billCanvas.width / billCanvas.height;
          let billWidth = availableWidth;
          let billHeight = availableWidth / aspectRatio;
          
          // If bill height exceeds available height, scale down to fit
          if (billHeight > availableHeight) {
            billHeight = availableHeight;
            billWidth = billHeight * aspectRatio;
          }
          
          // Position with padding (similar to print layout)
          const xOffset = leftPadding;
          const yOffset = topPadding;
          
          // Add the bill image to PDF page
          pdf.addImage(billImgData, 'PNG', xOffset, yOffset, billWidth, billHeight);
        }
      } else {
        // Fallback: use the entire captured element with padding
        const leftPadding = 2; // 14px converted to mm (approximately 4mm)
        const rightPadding = 2; // 8px converted to mm (approximately 2mm)
        const topPadding = 2; // 6px converted to mm (approximately 2mm)
        
        const availableWidth = pdfWidth - leftPadding - rightPadding;
        const availableHeight = pageHeight - topPadding - 2; // bottom padding
        
        const aspectRatio = canvas.width / canvas.height;
        let fitWidth = availableWidth;
        let fitHeight = availableWidth / aspectRatio;
        
        // If content height exceeds available height, scale down to fit
        if (fitHeight > availableHeight) {
          fitHeight = availableHeight;
          fitWidth = fitHeight * aspectRatio;
        }
        
        // Position with padding
        const xOffset = leftPadding;
        const yOffset = topPadding;
        
        pdf.addImage(imgData, 'PNG', xOffset, yOffset, fitWidth, fitHeight);
      }

      // Generate filename
      const timestamp = dayjs().format('DD-MM-YYYY_HH-mm-ss');
      const defaultFilename = `ບິນຂົນສົ່ງ_${timestamp}.pdf`;
      const filename = options.filename || defaultFilename;

      // Save PDF
      pdf.save(filename);

      // Show success notification
      const successMessage = options.selectedCount 
        ? `ສົ່ງອອກ PDF ສຳເລັດ: ${options.selectedCount} ລາຍການ`
        : 'ສົ່ງອອກ PDF ສຳເລັດ';

      notification.success({
        message: "ສຳເລັດ!",
        description: successMessage,
        placement: "topRight",
        duration: 3,
      });

      return true;

    } catch (error) {
      console.error('PDF export error:', error);
      notification.error({
        message: "ຜິດພາດ!",
        description: "ບໍ່ສາມາດສົ່ງອອກ PDF ໄດ້",
        placement: "topRight",
        duration: 3,
      });
      return false;
    } finally {
      // Restore hidden state if it was hidden before
      if (wasHidden && targetElement) {
        const parentElement = targetElement.parentElement;
        if (parentElement) {
          parentElement.style.display = 'none';
          parentElement.style.visibility = 'hidden';
          parentElement.style.position = '';
          parentElement.style.left = '';
          parentElement.style.top = '';
        }
        targetElement.style.display = 'none';
        targetElement.style.visibility = 'hidden';
      }
      isExporting.value = false;
    }
  };

  return {
    isExporting,
    exportToPDF,
  };
}