// composables/usePdfExport.ts (or src/utils/usePdfExport.ts)

import { ref } from 'vue';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import dayjs from 'dayjs';
import { notification } from 'ant-design-vue';

type ExportOptions = {
  filename?: string;
  selectedCount?: number;
  orientation?: 'portrait' | 'landscape';
  format?: string;
};

/* ============================
   OKLCH -> RGB CONVERTER
   ============================ */

function clamp01(x: number) { return Math.min(1, Math.max(0, x)); }

// Parse: oklch(L C H [/ A])
function parseOklch(input: string) {
  const m = input
    .replace(/\s+/g, ' ')
    .match(/oklch\(\s*([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)(?:\s*\/\s*([0-9.]+))?\s*\)/i);
  if (!m) return null;
  return {
    L: parseFloat(m[1]),
    C: parseFloat(m[2]),
    H: parseFloat(m[3]) * Math.PI / 180,
    A: m[4] ? parseFloat(m[4]) : 1
  };
}

// OKLCH -> OKLab
function oklchToOklab(L: number, C: number, Hrad: number) {
  const a = C * Math.cos(Hrad);
  const b = C * Math.sin(Hrad);
  return { L, a, b };
}

// OKLab -> linear sRGB
function oklabToLinearRgb(L: number, a: number, b: number) {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;

  const r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const b2 = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
  return { r, g, b: b2 };
}

// linear -> encoded sRGB
function linearToSrgb(u: number) {
  const x = clamp01(u);
  return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
}

// Main converter: "oklch(...)" -> "rgb(...)" or "rgba(...)"
function oklchToRgb(css: string) {
  const p = parseOklch(css);
  if (!p) return css;
  const { L, C, H, A } = p;
  const { a, b } = oklchToOklab(L, C, H);
  let { r, g, b: bb } = oklabToLinearRgb(L, a, b);

  // Hard clip to [0,1]
  r = clamp01(r); g = clamp01(g); bb = clamp01(bb);

  const R = Math.round(linearToSrgb(r) * 255);
  const G = Math.round(linearToSrgb(g) * 255);
  const B = Math.round(linearToSrgb(bb) * 255);

  return (A !== undefined && A < 1)
    ? `rgba(${R}, ${G}, ${B}, ${A})`
    : `rgb(${R}, ${G}, ${B})`;
}

/* ============================
   onclone NORMALIZER
   ============================ */

function makeOnCloneHandler(rootSelector = '[data-h2c-target="1"]') {
  return (doc: Document) => {
    const root = (doc.querySelector(rootSelector) as HTMLElement) || (doc.body as HTMLElement);
    if (!root) return;

    const props = [
      'color',
      'backgroundColor',
      'borderColor',
      'borderTopColor',
      'borderRightColor',
      'borderBottomColor',
      'borderLeftColor',
      'outlineColor'
    ];

    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
    const nodes: HTMLElement[] = [root];
    while (walker.nextNode()) nodes.push(walker.currentNode as HTMLElement);

    for (const el of nodes) {
      const cs = doc.defaultView!.getComputedStyle(el);
      for (const prop of props) {
        let v = cs.getPropertyValue(prop);
        if (!v) continue;

        // Convert if it contains OKLCH/OKLAB/HSL
        if (/oklch|oklab/i.test(v)) {
          try {
            const converted = oklchToRgb(v);
            if (converted !== v) el.style.setProperty(prop, converted, 'important');
          } catch { /* ignore */ }
        } else if (/hsl/i.test(v)) {
          // Let browser resolve HSL to RGB via temp element
          try {
            const tmp = doc.createElement('div');
            tmp.style.setProperty(prop, v);
            const rgb = doc.defaultView!.getComputedStyle(tmp).getPropertyValue(prop);
            if (rgb && (rgb.startsWith('rgb(') || rgb.startsWith('rgba('))) {
              el.style.setProperty(prop, rgb, 'important');
            }
            tmp.remove();
          } catch { /* ignore */ }
        }
      }
    }
  };
}

/* ============================
   EXPORT HOOK
   ============================ */

export function usePdfExport() {
  const isExporting = ref(false);

  const exportToPDF = async (element: HTMLElement | any, options: ExportOptions = {}) => {
    if (!element) {
      notification.error({
        message: 'ຜິດພາດ!',
        description: 'ບໍ່ພົບອົງປະກອບທີ່ຈະສົ່ງອອກ',
        placement: 'topRight',
        duration: 3,
      });
      return false;
    }

    isExporting.value = true;

    let targetElement: HTMLElement;
    let parentPrev: Partial<CSSStyleDeclaration> = {};
    let tweakedParent = false;

    try {
      await new Promise(r => setTimeout(r, 30));
      targetElement = element.$el ? (element.$el as HTMLElement) : (element as HTMLElement);

      // Ensure a stable root marker for onclone
      if (!targetElement.hasAttribute('data-h2c-target')) {
        targetElement.setAttribute('data-h2c-target', '1');
      }

      // If parent is hidden, temporarily make it visible off-screen
      const parent = targetElement.parentElement;
      if (parent) {
        const cs = getComputedStyle(parent);
        if (cs.display === 'none' || cs.visibility === 'hidden') {
          tweakedParent = true;
          parentPrev = {
            display: parent.style.display,
            visibility: parent.style.visibility,
            position: parent.style.position,
            left: parent.style.left,
            top: parent.style.top,
          };
          parent.style.display = 'block';
          parent.style.visibility = 'visible';
          parent.style.position = 'absolute';
          parent.style.left = '-99999px';
          parent.style.top = '0';
        }
      }

      await new Promise(r => setTimeout(r, 30));
      const width = targetElement.scrollWidth || targetElement.offsetWidth;
      const height = targetElement.scrollHeight || targetElement.offsetHeight;
      if (!width || !height) throw new Error('Element has no visible size (width/height = 0).');

      // Main capture
      const canvas = await html2canvas(targetElement, {
        scale: Math.min(window.devicePixelRatio || 2, 3),
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        scrollX: 0,
        scrollY: 0,
        windowWidth: document.documentElement.clientWidth,
        windowHeight: document.documentElement.clientHeight,
        logging: false,
        onclone: makeOnCloneHandler('[data-h2c-target="1"]'), // ✅ normalize colors
      });

      // PDF size: 75mm × 130mm (thermal)
      const pageWidth = 75;
      const pageHeight = 130;
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [pageWidth, pageHeight],
      });

      const addCanvasToPdf = (c: HTMLCanvasElement) => {
        const img = c.toDataURL('image/png');
        const aspect = c.width / c.height;

        const paddingL = 2;
        const paddingR = 2;
        const paddingT = 2;
        const paddingB = 2;

        const availW = pageWidth - paddingL - paddingR;
        const availH = pageHeight - paddingT - paddingB;

        let w = availW;
        let h = w / aspect;
        if (h > availH) {
          h = availH;
          w = h * aspect;
        }

        pdf.addImage(img, 'PNG', paddingL, paddingT, w, h);
      };

      // Multi-bill support
      const bills = targetElement.querySelectorAll('.bill-capture');
      if (bills.length) {
        for (let i = 0; i < bills.length; i++) {
          if (i > 0) pdf.addPage();

          const b = bills[i] as HTMLElement;
          // Ensure marker on each bill for onclone
          if (!b.hasAttribute('data-h2c-target')) b.setAttribute('data-h2c-target', '1');

          const bw = b.scrollWidth || b.clientWidth;
          const bh = b.scrollHeight || b.clientHeight;
          if (!bw || !bh) continue;

          const billCanvas = await html2canvas(b, {
            scale: Math.min(window.devicePixelRatio || 3, 3),
            useCORS: true,
            allowTaint: false,
            backgroundColor: '#ffffff',
            logging: false,
            onclone: makeOnCloneHandler('[data-h2c-target="1"]'), // ✅ normalize per-bill
          });

          addCanvasToPdf(billCanvas);
        }
      } else {
        addCanvasToPdf(canvas);
      }

      const timestamp = dayjs().format('DD-MM-YYYY_HH-mm-ss');
      const filename = options.filename || `ບິນຂົນສົ່ງ_${timestamp}.pdf`;
      pdf.save(filename);

      notification.success({
        message: 'ສຳເລັດ!',
        description: options.selectedCount
          ? `ສົ່ງອອກ PDF ສຳເລັດ: ${options.selectedCount} ລາຍການ`
          : 'ສົ່ງອອກ PDF ສຳເລັດ',
        placement: 'topRight',
        duration: 3,
      });

      return true;
    } catch (err: any) {
      console.error('PDF export error:', err);
      notification.error({
        message: 'ຜິດພາດ!',
        description: err?.message
          ? `ບໍ່ສາມາດສົ່ງອອກ PDF: ${err.message}`
          : 'ບໍ່ສາມາດສົ່ງອອກ PDF ໄດ້',
        placement: 'topRight',
        duration: 5,
      });
      return false;
    } finally {
      const parent = (element?.$el ? element.$el : element)?.parentElement as HTMLElement | null;
      if (parent && tweakedParent) {
        parent.style.display = parentPrev.display ?? '';
        parent.style.visibility = parentPrev.visibility ?? '';
        parent.style.position = parentPrev.position ?? '';
        parent.style.left = parentPrev.left ?? '';
        parent.style.top = parentPrev.top ?? '';
      }
      isExporting.value = false;
    }
  };

  return { isExporting, exportToPDF };
}
