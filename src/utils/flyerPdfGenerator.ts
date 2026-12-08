import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import type { FlyerModel, FlyerTheme } from '../components/FlyerPrintSheet';

export interface FlyerPdfOptions {
  model: FlyerModel;
  theme: FlyerTheme;
  customMessage: string;
  contactPhone: string;
  contactEmail: string;
  websiteUrl: string;
  teamPhotoUrl: string;
}

const RGB_NAVY_BG: [number, number, number] = [6, 14, 28];
const RGB_NAVY_CARD: [number, number, number] = [10, 25, 47];
const RGB_NAVY_HEADER: [number, number, number] = [15, 40, 74];
const RGB_NAVY_BORDER: [number, number, number] = [30, 58, 95];
const RGB_GOLD: [number, number, number] = [212, 175, 55];
const RGB_GOLD_LIGHT: [number, number, number] = [243, 229, 171];
const RGB_WHITE: [number, number, number] = [255, 255, 255];
const RGB_SLATE_200: [number, number, number] = [226, 232, 240];
const RGB_SLATE_300: [number, number, number] = [203, 213, 225];
const RGB_SLATE_600: [number, number, number] = [71, 85, 105];
const RGB_SLATE_800: [number, number, number] = [30, 41, 59];
const RGB_LIGHT_CARD: [number, number, number] = [248, 250, 252];
const RGB_LIGHT_BORDER: [number, number, number] = [203, 213, 225];

function loadImageAsDataUrl(url: string): Promise<{ dataUrl: string; width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const maxDim = 1200;
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve({
          dataUrl: canvas.toDataURL('image/jpeg', 0.88),
          width: w,
          height: h,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function loadLogoPngDataUrl(url: string): Promise<{ dataUrl: string; width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0);
        resolve({
          dataUrl: canvas.toDataURL('image/png'),
          width: canvas.width,
          height: canvas.height,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function extractFirstWhatsAppDigits(phoneText: string): string {
  const firstSegment = phoneText.split(/[•|/,;]/)[0] || phoneText;
  const digits = firstSegment.replace(/\D/g, '');
  if (!digits) return '5511981047553';
  return digits.startsWith('55') ? digits : `55${digits}`;
}

function normalizeWebsiteUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'https://acedep.org.br';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function drawCoverImage(
  doc: jsPDF,
  img: { dataUrl: string; width: number; height: number },
  x: number,
  y: number,
  w: number,
  h: number
) {
  const boxRatio = w / h;
  const imgRatio = img.width / img.height;
  let drawW = w;
  let drawH = h;
  if (imgRatio > boxRatio) {
    drawH = h;
    drawW = h * imgRatio;
  } else {
    drawW = w;
    drawH = w / imgRatio;
  }
  const offsetX = x + (w - drawW) / 2;
  const offsetY = y + (h - drawH) / 2;

  doc.saveGraphicsState();
  // Clip to target box
  doc.rect(x, y, w, h, null);
  (doc as unknown as { clip: () => void }).clip();
  (doc as unknown as { discardPath: () => void }).discardPath();
  doc.addImage(img.dataUrl, 'JPEG', offsetX, offsetY, drawW, drawH, undefined, 'FAST');
  doc.restoreGraphicsState();
}

export async function generateFlyerPdf(options: FlyerPdfOptions): Promise<string> {
  const {
    model,
    theme,
    customMessage,
    contactPhone,
    contactEmail,
    websiteUrl,
    teamPhotoUrl,
  } = options;

  const isNavy = theme === 'navy';
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageW = 210;
  const pageH = 297;
  const margin = 12;
  const contentW = pageW - margin * 2;

  const fullWebsiteUrl = normalizeWebsiteUrl(websiteUrl);
  const displayWebsite = websiteUrl.replace(/^https?:\/\//i, '').replace(/\/$/, '') || 'acedep.org.br';
  const whatsappUrl = `https://wa.me/${extractFirstWhatsAppDigits(contactPhone)}`;

  const [logoImg, teamImg, webQrDataUrl, waQrDataUrl] = await Promise.all([
    loadLogoPngDataUrl('/IMG_3289.png'),
    loadImageAsDataUrl(teamPhotoUrl),
    QRCode.toDataURL(fullWebsiteUrl, {
      width: 300,
      margin: 1,
      color: { dark: '#060e1c', light: '#ffffff' },
    }),
    QRCode.toDataURL(whatsappUrl, {
      width: 300,
      margin: 1,
      color: { dark: '#060e1c', light: '#ffffff' },
    }),
  ]);

  // Page Background
  const pageBg = isNavy ? RGB_NAVY_BG : RGB_WHITE;
  const cardBg = isNavy ? RGB_NAVY_CARD : RGB_LIGHT_CARD;
  const cardBorder = isNavy ? RGB_NAVY_BORDER : RGB_LIGHT_BORDER;
  const textPrimary = isNavy ? RGB_WHITE : RGB_SLATE_800;
  const textSecondary = isNavy ? RGB_SLATE_300 : RGB_SLATE_600;
  const goldAccent: [number, number, number] = isNavy ? RGB_GOLD : [168, 128, 18];

  doc.setFillColor(...pageBg);
  doc.rect(0, 0, pageW, pageH, 'F');

  const drawLogoInBox = (x: number, y: number, boxW: number, boxH: number) => {
    doc.setFillColor(...RGB_WHITE);
    doc.roundedRect(x, y, boxW, boxH, 2.5, 2.5, 'F');
    if (logoImg) {
      const pad = 1.8;
      const availW = boxW - pad * 2;
      const availH = boxH - pad * 2;
      const ratio = Math.min(availW / logoImg.width, availH / logoImg.height);
      const dw = logoImg.width * ratio;
      const dh = logoImg.height * ratio;
      doc.addImage(
        logoImg.dataUrl,
        'PNG',
        x + (boxW - dw) / 2,
        y + (boxH - dh) / 2,
        dw,
        dh
      );
    } else {
      doc.setTextColor(...RGB_NAVY_BG);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('ACEDEP', x + boxW / 2, y + boxH / 2 + 1.5, { align: 'center' });
    }
  };

  if (model === 'half_page') {
    const drawHalf = (offsetY: number) => {
      const hMargin = 12;
      const w = pageW - hMargin * 2;

      // Top Header Banner
      doc.setFillColor(...RGB_NAVY_HEADER);
      doc.setDrawColor(...RGB_GOLD);
      doc.setLineWidth(0.5);
      doc.roundedRect(hMargin, offsetY + 6, w, 24, 3, 3, 'FD');

      drawLogoInBox(hMargin + 3.5, offsetY + 9, 18, 18);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(...RGB_GOLD);
      doc.text('DESDE 1990  •  TRADIÇÃO PARADESPORTIVA', hMargin + 25, offsetY + 13.5);

      doc.setFontSize(13);
      doc.setTextColor(...RGB_WHITE);
      doc.text('ACEDEP Natação Paralímpica', hMargin + 25, offsetY + 20);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...RGB_SLATE_300);
      doc.text('Pessoas com Deficiência Intelectual (Autismo, DI e Síndrome de Down)', hMargin + 25, offsetY + 25.5);

      // Polo badge
      doc.setFillColor(45, 42, 28);
      doc.setDrawColor(...RGB_GOLD);
      doc.roundedRect(hMargin + w - 27, offsetY + 12.5, 23, 10, 2, 2, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(...RGB_GOLD_LIGHT);
      doc.text('POLO CPB', hMargin + w - 15.5, offsetY + 18.5, { align: 'center' });

      // Headline
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11.5);
      doc.setTextColor(...goldAccent);
      doc.text('VAGAS ABERTAS PARA NOVAS AVALIAÇÕES', pageW / 2, offsetY + 38, { align: 'center' });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...textPrimary);
      doc.text(
        'Treinos no Centro Paralímpico Brasileiro com Equipe Técnica Especializada!',
        pageW / 2,
        offsetY + 43.5,
        { align: 'center' }
      );

      // 2 Modalities Cards
      const colGap = 4;
      const colW = (w - colGap) / 2;
      const cardY = offsetY + 48;
      const cardH = 26;

      // Left Card
      doc.setFillColor(...cardBg);
      doc.setDrawColor(...cardBorder);
      doc.setLineWidth(0.3);
      doc.roundedRect(hMargin, cardY, colW, cardH, 2.5, 2.5, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...goldAccent);
      doc.text('1. Iniciação Esportiva', hMargin + 4, cardY + 7);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...textSecondary);
      doc.text(
        doc.splitTextToSize(
          'A partir de 12 anos com noção aquática básica. Aperfeiçoamento dos 4 estilos, postura e autonomia.',
          colW - 8
        ),
        hMargin + 4,
        cardY + 13
      );

      // Right Card
      doc.setFillColor(...cardBg);
      doc.roundedRect(hMargin + colW + colGap, cardY, colW, cardH, 2.5, 2.5, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...goldAccent);
      doc.text('2. Alto Rendimento', hMargin + colW + colGap + 4, cardY + 7);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...textSecondary);
      doc.text(
        doc.splitTextToSize(
          'Classes S14 e S21. Treinamento intensivo e participação em campeonatos estaduais e nacionais.',
          colW - 8
        ),
        hMargin + colW + colGap + 4,
        cardY + 13
      );

      // Location Strip
      const locY = cardY + cardH + 4;
      doc.setFillColor(...cardBg);
      doc.setDrawColor(...cardBorder);
      doc.roundedRect(hMargin, locY, w, 16, 2.5, 2.5, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(...textPrimary);
      doc.text('Local: Centro Paralímpico Brasileiro (CPB)', hMargin + 4, locY + 6.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(...textSecondary);
      doc.text('Rod. dos Imigrantes, km 11,5 - Vila Guarani, São Paulo - SP', hMargin + 4, locY + 12);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(...goldAccent);
      doc.text('Seg/Qua/Sex: 18h às 19h30', hMargin + w - 4, locY + 6.5, { align: 'right' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(...textSecondary);
      doc.text('Ter/Qui: 15h às 16h30 • Piscinas Aquecidas', hMargin + w - 4, locY + 12, { align: 'right' });

      // Footer Contact + QR Code
      const footY = locY + 20;
      doc.setDrawColor(...RGB_GOLD);
      doc.setLineWidth(0.5);
      doc.line(hMargin, footY, hMargin + w, footY);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...goldAccent);
      doc.text('Agende uma avaliação sem compromisso:', hMargin, footY + 6);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...textPrimary);
      doc.text(`WhatsApp / Tel: ${contactPhone}`, hMargin, footY + 12.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(...textSecondary);
      doc.text(`E-mail: ${contactEmail}`, hMargin, footY + 18.5);
      doc.text(`Site: ${displayWebsite}   •   Instagram: @acedepnatacao`, hMargin, footY + 24.5);

      // QR Code on right
      const qrSize = 23;
      doc.setFillColor(...RGB_WHITE);
      doc.roundedRect(hMargin + w - qrSize - 1, footY + 3, qrSize + 2, qrSize + 2, 1.5, 1.5, 'F');
      doc.addImage(webQrDataUrl, 'PNG', hMargin + w - qrSize, footY + 4, qrSize, qrSize);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.5);
      doc.setTextColor(...textSecondary);
      doc.text('ACESSE O SITE', hMargin + w - qrSize / 2, footY + 30.5, { align: 'center' });
    };

    drawHalf(4);

    // Cut line in exact middle
    const midY = pageH / 2;
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.35);
    doc.setLineDashPattern([2.5, 2], 0);
    doc.line(8, midY, pageW - 8, midY);
    doc.setLineDashPattern([], 0);
    doc.setFillColor(...pageBg);
    doc.rect(pageW / 2 - 42, midY - 3, 84, 6, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(...textSecondary);
    doc.text('LINHA DE CORTE  —  2 PANFLETOS EM 1 FOLHA A4', pageW / 2, midY + 1, { align: 'center' });

    drawHalf(midY + 4);

    const filename = 'Folheto-ACEDEP-Panfleto-2-Vias-A4.pdf';
    doc.save(filename);
    return filename;
  }

  if (model === 'sponsor') {
    let y = margin;

    // Header
    doc.setFillColor(...RGB_NAVY_HEADER);
    doc.setDrawColor(...RGB_GOLD);
    doc.setLineWidth(0.6);
    doc.roundedRect(margin, y, contentW, 28, 3.5, 3.5, 'FD');

    drawLogoInBox(margin + 4, y + 4, 20, 20);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...RGB_GOLD);
    doc.text('PROPOSTA DE APOIO & PARCERIA PARADESPORTIVA', margin + 28, y + 9);

    doc.setFontSize(13.5);
    doc.setTextColor(...RGB_WHITE);
    doc.text('ACEDEP — Natação Paralímpica', margin + 28, y + 16);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...RGB_SLATE_300);
    doc.text('Associação Cultural Especial Paradesportiva Paulista • Desde 1990 • CNPJ: 12.579.030/0001-83', margin + 28, y + 22.5);

    y += 35;

    // Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.setTextColor(...goldAccent);
    doc.text('INVISTA NO SONHO DE CAMPEÕES DA NATAÇÃO PARALÍMPICA', pageW / 2, y, { align: 'center' });
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...textSecondary);
    doc.text(
      doc.splitTextToSize(
        'Conecte a marca da sua empresa ao esporte de alto impacto social, transformação de vidas e superação de limites nas piscinas do Centro Paralímpico Brasileiro.',
        contentW - 16
      ),
      pageW / 2,
      y,
      { align: 'center' }
    );
    y += 15;

    // 4 Metrics
    const metrics = [
      { value: '35+', label: 'ANOS DE HISTÓRIA', sub: 'Pioneirismo em SP' },
      { value: '35', label: 'ATLETAS ATIVOS', sub: 'Iniciação & Elite' },
      { value: '100%', label: 'DEDICAÇÃO', sub: 'Deficiência Intelectual' },
      { value: 'CPB', label: 'ESTRUTURA TOP', sub: 'Piscinas Internacionais' },
    ];
    const mGap = 3.5;
    const mW = (contentW - mGap * 3) / 4;
    metrics.forEach((m, idx) => {
      const mx = margin + idx * (mW + mGap);
      doc.setFillColor(...cardBg);
      doc.setDrawColor(...cardBorder);
      doc.setLineWidth(0.35);
      doc.roundedRect(mx, y, mW, 24, 2.5, 2.5, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(...goldAccent);
      doc.text(m.value, mx + mW / 2, y + 10, { align: 'center' });

      doc.setFontSize(7.5);
      doc.setTextColor(...textPrimary);
      doc.text(m.label, mx + mW / 2, y + 16, { align: 'center' });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.8);
      doc.setTextColor(...textSecondary);
      doc.text(m.sub, mx + mW / 2, y + 20.5, { align: 'center' });
    });
    y += 31;

    // Benefits
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...goldAccent);
    doc.text('CONTRAPARTIDAS & VANTAGENS PARA SUA EMPRESA', margin, y);
    y += 4;

    const benefits = [
      {
        title: 'Visibilidade em Uniformes & Banners',
        desc: 'Logo da empresa estampado nos uniformes oficiais de treino e pódios nos Campeonatos Brasileiros e Regionais.',
      },
      {
        title: 'ESG & Responsabilidade Social Real',
        desc: 'Ações genuínas de Diversidade, Equidade e Inclusão (DEI), com relatórios e fotos para os canais institucionais.',
      },
      {
        title: 'Presença Digital & Redes Sociais',
        desc: 'Destaque no site oficial (acedep.org.br), redes sociais (@acedepnatacao) e cobertura fotográfica de eventos.',
      },
      {
        title: 'Apoio a Viagens & Equipamentos',
        desc: 'Viabilização de passagens, hospedagem e trajes de competição para atletas em torneios nacionais.',
      },
    ];
    const bGap = 4;
    const bW = (contentW - bGap) / 2;
    const bH = 26;
    benefits.forEach((b, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = margin + col * (bW + bGap);
      const by = y + row * (bH + bGap);
      doc.setFillColor(...cardBg);
      doc.setDrawColor(...cardBorder);
      doc.roundedRect(bx, by, bW, bH, 2.5, 2.5, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...goldAccent);
      doc.text(`• ${b.title}`, bx + 4, by + 7.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(...textSecondary);
      doc.text(doc.splitTextToSize(b.desc, bW - 8), bx + 4, by + 13);
    });
    y += (bH + bGap) * 2 + 4;

    // Team Photo
    const photoH = 56;
    if (teamImg) {
      drawCoverImage(doc, teamImg, margin, y, contentW, photoH);
      doc.setDrawColor(...RGB_GOLD);
      doc.setLineWidth(0.5);
      doc.rect(margin, y, contentW, photoH, 'S');
      doc.setFillColor(6, 14, 28);
      doc.rect(margin, y + photoH - 10, contentW, 10, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(...RGB_WHITE);
      doc.text(
        'Atletas da ACEDEP em treinamento nas piscinas do Centro Paralímpico Brasileiro (CPB)',
        margin + 4,
        y + photoH - 3.5
      );
    }

    // Footer Contact
    const footY = pageH - 42;
    doc.setDrawColor(...RGB_GOLD);
    doc.setLineWidth(0.7);
    doc.line(margin, footY, pageW - margin, footY);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...goldAccent);
    doc.text('Coordenação Geral & Relações Institucionais:', margin, footY + 7);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...textPrimary);
    doc.text(`WhatsApp / Telefone: ${contactPhone}`, margin, footY + 14);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...textSecondary);
    doc.text(`E-mail: ${contactEmail}`, margin, footY + 20);
    doc.text(`Site: ${displayWebsite}   •   Instagram: @acedepnatacao`, margin, footY + 26);

    const qrSize = 24;
    doc.setFillColor(...RGB_WHITE);
    doc.roundedRect(pageW - margin - qrSize - 1, footY + 3, qrSize + 2, qrSize + 2, 1.5, 1.5, 'F');
    doc.addImage(webQrDataUrl, 'PNG', pageW - margin - qrSize, footY + 4, qrSize, qrSize);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(...textSecondary);
    doc.text('ACESSE O SITE', pageW - margin - qrSize / 2, footY + 31.5, { align: 'center' });

    const filename = 'Proposta-Patrocinio-ACEDEP-A4.pdf';
    doc.save(filename);
    return filename;
  }

  // DEFAULT: Institutional Full A4 Flyer (Cartaz Oficial Completo)
  let y = 10;

  // 1. Header Banner
  doc.setFillColor(...RGB_NAVY_HEADER);
  doc.setDrawColor(...RGB_GOLD);
  doc.setLineWidth(0.6);
  doc.roundedRect(margin, y, contentW, 27, 3.5, 3.5, 'FD');

  drawLogoInBox(margin + 3.5, y + 3.5, 20, 20);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...RGB_GOLD);
  doc.text('FUNDADA EM 1990  •  TRADIÇÃO & INCLUSÃO', margin + 27.5, y + 8.5);

  doc.setFontSize(14.5);
  doc.setTextColor(...RGB_WHITE);
  doc.text('ACEDEP Natação Paralímpica', margin + 27.5, y + 15.8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...RGB_SLATE_300);
  doc.text('Associação Cultural Especial Paradesportiva Paulista', margin + 27.5, y + 21.8);

  // Polo Official Box
  doc.setFillColor(40, 38, 25);
  doc.setDrawColor(...RGB_GOLD);
  doc.setLineWidth(0.45);
  doc.roundedRect(pageW - margin - 42, y + 5.5, 38.5, 16, 2.5, 2.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(...RGB_GOLD_LIGHT);
  doc.text('POLO OFICIAL', pageW - margin - 22.75, y + 11, { align: 'center' });
  doc.setFontSize(7.8);
  doc.setTextColor(...RGB_WHITE);
  doc.text('Centro Paralímpico (CPB)', pageW - margin - 22.75, y + 16.5, { align: 'center' });

  y += 33;

  // 2. Headline
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(...goldAccent);
  doc.text('ESPORTE  •  SAÚDE  •  CIDADANIA  •  SUPERAÇÃO', pageW / 2, y, { align: 'center' });
  y += 6.5;

  doc.setFontSize(15.5);
  doc.setTextColor(...textPrimary);
  doc.text('NATAÇÃO QUE TRANSFORMA VIDAS E CONSTRÓI CAMPEÕES!', pageW / 2, y, { align: 'center' });
  y += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...textSecondary);
  doc.text(
    doc.splitTextToSize(
      'Treinamento especializado para pessoas com deficiência intelectual, unindo acolhimento pedagógico, autonomia e alto rendimento.',
      contentW - 14
    ),
    pageW / 2,
    y,
    { align: 'center' }
  );
  y += 11;

  // 3. Team Photo
  const photoH = 48;
  if (teamImg) {
    drawCoverImage(doc, teamImg, margin, y, contentW, photoH);
    doc.setDrawColor(...RGB_GOLD);
    doc.setLineWidth(0.5);
    doc.rect(margin, y, contentW, photoH, 'S');
    doc.setFillColor(6, 14, 28);
    doc.rect(margin, y + photoH - 12, contentW, 12, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(...RGB_GOLD);
    doc.text('NOSSA FAMÍLIA  •  EQUIPE DE ATLETAS', margin + 4, y + photoH - 7);
    doc.setFontSize(8.5);
    doc.setTextColor(...RGB_WHITE);
    doc.text(
      'Mais de 35 nadadores federados e em formação nas piscinas do CPB',
      margin + 4,
      y + photoH - 2.3
    );

    doc.setFillColor(...RGB_GOLD);
    doc.roundedRect(pageW - margin - 33, y + photoH - 9.5, 29, 7, 1.5, 1.5, 'F');
    doc.setTextColor(...RGB_NAVY_BG);
    doc.setFontSize(7.5);
    doc.text('CLASSES S14 & S21', pageW - margin - 18.5, y + photoH - 4.7, { align: 'center' });
  }
  y += photoH + 5;

  // 4. Público-Alvo
  doc.setFillColor(...cardBg);
  doc.setDrawColor(...cardBorder);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentW, 22, 2.5, 2.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(...goldAccent);
  doc.text('PÚBLICO-ALVO E REQUISITOS DE INGRESSO', margin + 4, y + 6.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  doc.setTextColor(...textSecondary);
  doc.text(
    doc.splitTextToSize(
      'Atendemos pessoas a partir de 12 anos com Deficiência Intelectual (incluindo Transtorno do Espectro Autista / TEA, Síndrome de Down e DI Geral), que já possuam experiência prévia básica no ambiente aquático e buscam aperfeiçoamento motor ou carreira competitiva.',
      contentW - 8
    ),
    margin + 4,
    y + 12
  );
  y += 26;

  // 5. Two Modalities
  const colGap = 4;
  const colW = (contentW - colGap) / 2;
  const modH = 34;

  // Modality 1
  doc.setFillColor(...cardBg);
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(margin, y, colW, modH, 2.5, 2.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...goldAccent);
  doc.text('1. INICIAÇÃO ESPORTIVA', margin + 4, y + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...textSecondary);
  doc.text(
    doc.splitTextToSize(
      'Aprimoramento técnico dos 4 estilos (Crawl, Costas, Peito e Borboleta), capacidade cardiorrespiratória, postura e desenvolvimento socioafetivo.',
      colW - 8
    ),
    margin + 4,
    y + 12.5
  );
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(...textPrimary);
  doc.text('✓ Turmas adaptadas e acolhedoras', margin + 4, y + 26.5);
  doc.text('✓ Ponte direta para o alto rendimento', margin + 4, y + 31);

  // Modality 2
  const col2X = margin + colW + colGap;
  doc.setFillColor(...cardBg);
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(col2X, y, colW, modH, 2.5, 2.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...goldAccent);
  doc.text('2. ALTO RENDIMENTO', col2X + 4, y + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...textSecondary);
  doc.text(
    doc.splitTextToSize(
      'Treinamento intensivo para atletas federados das classes funcionais S14 e S21, com foco em índices para competições estaduais e nacionais.',
      colW - 8
    ),
    col2X + 4,
    y + 12.5
  );
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(...textPrimary);
  doc.text('✓ Circuito Caixa & Brasileiros CBDI', col2X + 4, y + 26.5);
  doc.text('✓ Paralimpíadas Escolares e FAP', col2X + 4, y + 31);

  y += modH + 5;

  // 6. Local & Horários
  doc.setFillColor(...cardBg);
  doc.setDrawColor(...cardBorder);
  doc.roundedRect(margin, y, contentW, 20, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  doc.setTextColor(...goldAccent);
  doc.text('LOCAL DOS TREINAMENTOS (ESTRUTURA INTERNACIONAL)', margin + 4, y + 5.8);
  doc.setFontSize(9);
  doc.setTextColor(...textPrimary);
  doc.text('Centro de Treinamento Paralímpico Brasileiro (CPB)', margin + 4, y + 11.2);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...textSecondary);
  doc.text('Rodovia dos Imigrantes, km 11,5 - Vila Guarani, São Paulo - SP', margin + 4, y + 16.4);

  doc.setDrawColor(...cardBorder);
  doc.line(margin + contentW - 60, y + 3, margin + contentW - 60, y + 17);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  doc.setTextColor(...goldAccent);
  doc.text('HORÁRIOS DOS TREINOS', pageW - margin - 4, y + 5.8, { align: 'right' });
  doc.setFontSize(8.2);
  doc.setTextColor(...textPrimary);
  doc.text('Seg / Qua / Sex: 18h00 às 19h30', pageW - margin - 4, y + 11.2, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...textSecondary);
  doc.text('Ter / Qui: 15h00 às 16h30', pageW - margin - 4, y + 16.4, { align: 'right' });

  y += 25;

  // 7. Como Ingressar - 3 Passos
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...goldAccent);
  doc.text('COMO FAZER PARTE DA ACEDEP EM 3 PASSOS:', pageW / 2, y, { align: 'center' });
  y += 3.5;

  const steps = [
    { num: '1', title: 'Contato Inicial', desc: 'Envie mensagem pelo WhatsApp da coordenação' },
    { num: '2', title: 'Avaliação na Piscina', desc: 'Teste pedagógico e aquático com os técnicos' },
    { num: '3', title: 'Início dos Treinos', desc: 'Entrega do laudo médico e integração com o time' },
  ];
  const sGap = 3.5;
  const sW = (contentW - sGap * 2) / 3;
  const sH = 22;
  steps.forEach((st, i) => {
    const sx = margin + i * (sW + sGap);
    doc.setFillColor(...cardBg);
    doc.setDrawColor(...cardBorder);
    doc.roundedRect(sx, y, sW, sH, 2.5, 2.5, 'FD');

    doc.setFillColor(...RGB_GOLD);
    doc.circle(sx + sW / 2, y + 5.5, 3, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...RGB_NAVY_BG);
    doc.text(st.num, sx + sW / 2, y + 6.5, { align: 'center' });

    doc.setFontSize(8.2);
    doc.setTextColor(...textPrimary);
    doc.text(st.title, sx + sW / 2, y + 12.2, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...textSecondary);
    doc.text(doc.splitTextToSize(st.desc, sW - 6), sx + sW / 2, y + 16.2, { align: 'center' });
  });
  y += sH + 4;

  // Custom Message Highlight
  if (customMessage.trim()) {
    const cleanMsg = customMessage.replace(/[\u{1F300}-\u{1FAFF}]/gu, '').trim();
    doc.setFillColor(isNavy ? 36 : 254, isNavy ? 34 : 249, isNavy ? 22 : 225);
    doc.setDrawColor(...RGB_GOLD);
    doc.setLineWidth(0.4);
    doc.roundedRect(margin, y, contentW, 9, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...(isNavy ? RGB_GOLD_LIGHT : [133, 94, 12] as [number, number, number]));
    doc.text(cleanMsg || customMessage.trim(), pageW / 2, y + 5.8, { align: 'center' });
  }

  // 8. Footer Contact + 2 QR Codes
  const footY = pageH - 40;
  doc.setDrawColor(...RGB_GOLD);
  doc.setLineWidth(0.7);
  doc.line(margin, footY, pageW - margin, footY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...goldAccent);
  doc.text('Fale com a Coordenação e Garanta Sua Vaga:', margin, footY + 7);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...textPrimary);
  doc.text(`WhatsApp / Tel: ${contactPhone}`, margin, footY + 13.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...textSecondary);
  doc.text(`E-mail: ${contactEmail}`, margin, footY + 19.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...textPrimary);
  doc.text(`Site: ${displayWebsite}   •   Instagram: @acedepnatacao`, margin, footY + 25.5);

  // Two QR Codes on right
  const qrSize = 23;
  const qr2X = pageW - margin - qrSize;
  const qr1X = qr2X - qrSize - 5;

  // Website QR
  doc.setFillColor(...RGB_WHITE);
  doc.roundedRect(qr1X - 1, footY + 3, qrSize + 2, qrSize + 2, 1.5, 1.5, 'F');
  doc.addImage(webQrDataUrl, 'PNG', qr1X, footY + 4, qrSize, qrSize);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(...textSecondary);
  doc.text('ACESSE O SITE', qr1X + qrSize / 2, footY + 30.5, { align: 'center' });

  // WhatsApp QR
  doc.setFillColor(...RGB_WHITE);
  doc.roundedRect(qr2X - 1, footY + 3, qrSize + 2, qrSize + 2, 1.5, 1.5, 'F');
  doc.addImage(waQrDataUrl, 'PNG', qr2X, footY + 4, qrSize, qrSize);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(...goldAccent);
  doc.text('CHAMAR WHATSAPP', qr2X + qrSize / 2, footY + 30.5, { align: 'center' });

  const filename = 'Folheto-ACEDEP-Cartaz-A4.pdf';
  doc.save(filename);
  return filename;
}

/**
 * Triggers a clean browser print of ONLY the flyer sheet, avoiding modal clipping
 * and hiding the rest of the website during printing.
 */
export function printFlyerClean(): void {
  document.body.classList.add('printing-flyer');
  const cleanup = () => {
    document.body.classList.remove('printing-flyer');
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);

  // Small timeout ensures CSS class applies before print dialog captures layout
  setTimeout(() => {
    try {
      window.print();
    } finally {
      // Fallback cleanup in case afterprint does not fire in sandboxed environments
      setTimeout(cleanup, 1500);
    }
  }, 60);
}
