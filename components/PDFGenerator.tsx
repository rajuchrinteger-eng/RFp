import React from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Download } from 'lucide-react';
import { CartItem, ClientInfo, ProposalTemplate } from '../types';

interface PDFGeneratorProps {
  cart: CartItem[];
  clientInfo: ClientInfo;
  executiveSummary?: string;
  config?: ProposalTemplate;
  onDownload?: () => void;
}

const PDFGenerator: React.FC<PDFGeneratorProps> = ({ cart, clientInfo, executiveSummary, config, onDownload }) => {
  
  const generatePDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    
    // Colors
    const hexToRgb = (hex: string): [number, number, number] => {
      try {
        const cleanHex = hex.startsWith('#') ? hex.slice(1) : hex;
        if (cleanHex.length !== 6 && cleanHex.length !== 3) return [59, 130, 246];
        
        const r = parseInt(cleanHex.length === 6 ? cleanHex.slice(0, 2) : cleanHex[0] + cleanHex[0], 16);
        const g = parseInt(cleanHex.length === 6 ? cleanHex.slice(2, 4) : cleanHex[1] + cleanHex[1], 16);
        const b = parseInt(cleanHex.length === 6 ? cleanHex.slice(4, 6) : cleanHex[2] + cleanHex[2], 16);
        
        return [isNaN(r) ? 59 : r, isNaN(g) ? 130 : g, isNaN(b) ? 246 : b];
      } catch (e) {
        return [59, 130, 246];
      }
    };

    const accentColor: [number, number, number] = config?.accentColor ? hexToRgb(config.accentColor) : [59, 130, 246];
    const darkNavy: [number, number, number] = [15, 23, 42]; // Slate 900
    const textGray: [number, number, number] = [51, 65, 85]; // Slate 700
    const lightGray: [number, number, number] = [100, 116, 139]; // Slate 500

    // --- 1. Header Row ---
    const headerY = 20;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(24);
    doc.setTextColor(...darkNavy);
    const headerTitle = config?.headerTitle || "PROJECT PROPOSAL";
    doc.text(headerTitle.toUpperCase(), margin, headerY);

    // Logo setup
    const logoRightEdge = pageWidth - margin; 
    const logoY = headerY - 5; 
    let logoActualHeight = 0;

    if (config?.logoUrl && (config.logoUrl.startsWith('data:') || config.logoUrl.startsWith('http') || config.logoUrl.startsWith('/'))) {
      try {
        const props = doc.getImageProperties(config.logoUrl);
        const ratio = props.width / props.height;
        const maxWidth = 80;
        const maxHeight = 35;
        
        let logoWidth = maxWidth;
        let logoHeight = logoWidth / ratio;
        
        if (logoHeight > maxHeight) {
          logoHeight = maxHeight;
          logoWidth = logoHeight * ratio;
        }

        doc.addImage(config.logoUrl, 'PNG', logoRightEdge - logoWidth, logoY, logoWidth, logoHeight, undefined, 'FAST');
        logoActualHeight = logoHeight;
      } catch (e) {
        console.error("Error adding logo to PDF", e);
        // Fallback to text if image fails
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.setTextColor(...darkNavy);
        doc.text("FORWARDWORKX", logoRightEdge, logoY + 10, { align: 'right' });
        logoActualHeight = 15;
      }
    } else if (!config?.logoUrl) {
      const s = 0.5;
      const logoX = logoRightEdge - 70; 
      
      const drawChevron = (offsetX: number, fillColor: [number, number, number]) => {
        doc.setFillColor(...fillColor);
        doc.lines([[15*s, 15*s], [-15*s, 15*s], [12*s, 0], [15*s, -15*s], [-15*s, -15*s], [-12*s, 0]], logoX + (offsetX*s), logoY + (5*s), [1, 1], 'F', true);
      };

      drawChevron(0, [15, 23, 42]); 
      drawChevron(15, accentColor); 
      drawChevron(30, [accentColor[0], accentColor[1], accentColor[2]].map(c => Math.min(255, c + 100)) as [number, number, number]); 

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(...darkNavy);
      doc.text("FORWARDWORKX", logoX + (45 * s) + 6, logoY + 12);
      logoActualHeight = 20;
    }

    // --- 2. Sender Address ---
    // Start sender address below the logo if it's large
    let yPos = Math.max(headerY + 10, logoY + logoActualHeight + 5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...textGray);

    const senderAddress = [
      ...(config?.senderAddress || []),
      `Email: ${config?.contactEmail || "marketing@forwardworkx.com"}`,
      `Phone: ${config?.contactPhone || "+91 8147272953"}`
    ];

    senderAddress.forEach(line => {
      doc.text(line, margin, yPos);
      yPos += 5;
    });

    // --- 3. Client Info ---
    yPos += 10; 
    const sectionTopY = yPos;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...darkNavy);
    doc.text("PREPARED FOR:", margin, yPos);
    yPos += 6;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(...textGray);
    const clientBlock = [
      clientInfo.companyName ? `Client: ${clientInfo.companyName}` : null,
      clientInfo.contactPerson ? `Contact: ${clientInfo.contactPerson}` : null,
      clientInfo.email ? `Email: ${clientInfo.email}` : null,
      clientInfo.phone ? `Phone: ${clientInfo.phone}` : null,
    ].filter(Boolean) as string[];
    clientBlock.forEach(line => { doc.text(line, margin, yPos); yPos += 5; });

    let rightColY = sectionTopY; 
    const rightColX = pageWidth - margin - 40; 
    doc.setFont('helvetica', 'bold'); doc.text("DATE:", rightColX, rightColY);
    rightColY += 6; doc.setFont('helvetica', 'normal'); doc.text(clientInfo.date, rightColX, rightColY);

    // --- 4. Executive Summary & Introduction ---
    yPos = Math.max(yPos, rightColY + 10) + 10;
    
    // 4a. Template Introduction
    if (config?.introduction) {
        doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...darkNavy);
        doc.text("1. INTRODUCTION", margin, yPos);
        yPos += 7; doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...textGray);
        const introLines = doc.splitTextToSize(config.introduction, pageWidth - (margin * 2));
        doc.text(introLines, margin, yPos);
        yPos += (introLines.length * 5) + 10;
    }

    // 4b. AI Executive Summary (if exists)
    if (executiveSummary) {
        doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...darkNavy);
        doc.text("EXECUTIVE SUMMARY (AI PERSONALIZED)", margin, yPos);
        yPos += 7; doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...textGray);
        const splitText = doc.splitTextToSize(executiveSummary, pageWidth - (margin * 2));
        doc.text(splitText, margin, yPos);
        yPos += (splitText.length * 5) + 10;
    }

    // 4c. Custom Template Sections
    if (config?.sections && config.sections.length > 0) {
      config.sections.forEach((section) => {
        // Check for page overflow
        if (yPos > pageHeight - 40) { doc.addPage(); yPos = 20; }
        
        doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...darkNavy);
        doc.text(section.title.toUpperCase(), margin, yPos);
        yPos += 7; doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...textGray);
        const sectionLines = doc.splitTextToSize(section.content, pageWidth - (margin * 2));
        doc.text(sectionLines, margin, yPos);
        yPos += (sectionLines.length * 5) + 10;
      });
    }

    // --- 5. Services Table ---
    // Check for page overflow before table
    if (yPos > pageHeight - 60) { doc.addPage(); yPos = 20; }
    
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...darkNavy);
    doc.text("SERVICE COST SUMMARY", margin, yPos);
    yPos += 7;
    // Simplified headers to ensure single row fit
    const tableRows = cart.map(item => [
      item.name + (item.description ? `\n${item.description}` : ''),
      item.quantity,
      item.price > 0 ? `INR ${item.price.toLocaleString()}` : '-',
      item.monthlyPrice ? `INR ${item.monthlyPrice.toLocaleString()}` : '-',
      `INR ${(item.price * item.quantity).toLocaleString()}`
    ]);

    autoTable(doc, {
      startY: yPos,
      head: [['Service Description', 'Qty', 'One-time', 'Monthly', 'Total (One-time)']],
      body: tableRows,
      theme: 'grid', 
      headStyles: { 
        fillColor: darkNavy, 
        textColor: 255, 
        fontStyle: 'bold', 
        halign: 'left', 
        cellPadding: 2, // Minimal padding
        minCellHeight: 6, // Minimal height
        fontSize: 9
      },
      styles: { 
        fontSize: 8.5, 
        cellPadding: 3, 
        textColor: textGray, 
        valign: 'middle', 
        lineWidth: 0.1, 
        lineColor: [230, 230, 230],
        overflow: 'linebreak'
      },
      columnStyles: {
        0: { cellWidth: 'auto', halign: 'left' }, 
        1: { cellWidth: 10, halign: 'center' },
        2: { cellWidth: 30, halign: 'right' },
        3: { cellWidth: 30, halign: 'right' },
        4: { cellWidth: 35, halign: 'right' }
      },
      margin: { left: margin, right: margin },
      didParseCell: (data) => {
        // Force header alignment to match content for price columns
        if (data.section === 'head') {
          if (data.column.index === 1) data.cell.styles.halign = 'center';
          if (data.column.index >= 2) data.cell.styles.halign = 'right';
        }
      }
    });

    const finalY = (doc as any).lastAutoTable.finalY + 15;

    // --- 6. Footer Totals ---
    const totalsX = (pageWidth / 2) + 15;
    let totalsY = finalY;

    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const monthlyTotal = cart.reduce((acc, item) => acc + ((item.monthlyPrice || 0) * item.quantity), 0);
    const taxRate = 0.18; 
    const taxAmount = subtotal * taxRate;
    const totalOneTime = subtotal + taxAmount;

    const drawTotalRow = (label: string, value: string, isBold: boolean = false, isAccent: boolean = false) => {
        doc.setFont('helvetica', isBold ? 'bold' : 'normal');
        doc.setFontSize(isBold ? 10 : 9);
        doc.setTextColor(...(isBold ? darkNavy : textGray));
        if (isAccent) doc.setTextColor(59, 130, 246); // Blue for recurring
        doc.text(label, totalsX, totalsY);
        doc.text(value, pageWidth - margin, totalsY, { align: "right" });
        totalsY += 7;
    };

    drawTotalRow("Subtotal (One-time Setup)", `INR ${subtotal.toLocaleString()}`);
    drawTotalRow("GST (18%)", `INR ${taxAmount.toLocaleString()}`);
    drawTotalRow("Total One-time Investment", `INR ${totalOneTime.toLocaleString()}`, true);
    totalsY += 3;
    if (monthlyTotal > 0) {
      drawTotalRow("Recurring Monthly Subscription", `INR ${monthlyTotal.toLocaleString()}`, true, true);
    }

    let termsY = finalY;
    doc.setFontSize(9); doc.setFont('helvetica', 'bold'); doc.setTextColor(...darkNavy);
    doc.text("TERMS & CONDITIONS", margin, termsY);
    termsY += 5; doc.setFontSize(7.5); doc.setFont('helvetica', 'normal'); doc.setTextColor(...lightGray);
    const terms = config?.termsAndConditions || [];
    terms.forEach(term => {
        const lines = doc.splitTextToSize(term, (pageWidth / 2) - margin - 5);
        doc.text(lines, margin, termsY); termsY += (lines.length * 3.5);
    });
    
    doc.save(`ForwardWorkx_Proposal_${clientInfo.companyName.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
    if (onDownload) onDownload();
  };
  
  const isValid = cart.length > 0 && clientInfo.companyName && clientInfo.contactPerson && clientInfo.email;

  return (
    <button onClick={generatePDF} disabled={!isValid} className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-4 rounded-lg font-bold text-lg shadow-lg transition-all disabled:opacity-50 hover:scale-[1.02]">
      <Download size={24} /> Download Proposal Now
    </button>
  );
};

export default PDFGenerator;