
import QRCode from 'qrcode';

export const qrService = {
  // ============================================
  // QR CODE GENERATION
  // ============================================

  async generateQRCode(data: string, options?: {
    width?: number;
    errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
    color?: { dark?: string; light?: string };
  }): Promise<string> {
    try {
      const qrOptions = {
        width: options?.width || 300,
        errorCorrectionLevel: options?.errorCorrectionLevel || 'M',
        color: {
          dark: options?.color?.dark || '#000000',
          light: options?.color?.light || '#FFFFFF',
        }
      };

      const qrDataUrl = await QRCode.toDataURL(data, qrOptions);
      return qrDataUrl;
    } catch (error) {
      console.error("QR Code Generation Error:", error);
      throw new Error("Fehler beim Erstellen des QR-Codes.");
    }
  },

  async generateSessionQRCode(_sessionId: string, accessCode: string): Promise<string> {
    try {
      const baseUrl = window.location.origin + window.location.pathname;
      const sessionUrl = `${baseUrl}#/join/${accessCode}`;

      const qrDataUrl = await this.generateQRCode(sessionUrl, {
        width: 400,
        errorCorrectionLevel: 'H', // High error correction for better scanning
        color: {
          dark: '#1e293b', // Tailwind slate-800
          light: '#ffffff'
        }
      });

      return qrDataUrl;
    } catch (error) {
      console.error("Session QR Code Generation Error:", error);
      throw new Error("Fehler beim Erstellen des Session QR-Codes.");
    }
  },

  async generateQRCodeCanvas(data: string, canvasElement: HTMLCanvasElement): Promise<void> {
    try {
      await QRCode.toCanvas(canvasElement, data, {
        width: 300,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        }
      });
    } catch (error) {
      console.error("QR Code Canvas Generation Error:", error);
      throw new Error("Fehler beim Erstellen des QR-Codes auf Canvas.");
    }
  },

  // ============================================
  // ACCESS CODE GENERATION
  // ============================================

  generateAccessCode(length: number = 6): string {
    const min = Math.pow(10, length - 1);
    const max = Math.pow(10, length) - 1;
    return Math.floor(min + Math.random() * (max - min + 1)).toString();
  },

  generateUniqueAccessCode(): string {
    // Generate 6-digit code
    const code = this.generateAccessCode(6);
    return code;
  },

  validateAccessCode(code: string): boolean {
    // Must be exactly 6 digits
    return /^\d{6}$/.test(code);
  },

  // ============================================
  // SHARE LINK GENERATION
  // ============================================

  generateShareLink(accessCode: string): string {
    const baseUrl = window.location.origin + window.location.pathname;
    return `${baseUrl}#/join/${accessCode}`;
  },

  generateSessionShareData(
    sessionTitle: string,
    accessCode: string
  ): {
    url: string;
    title: string;
    text: string;
  } {
    const url = this.generateShareLink(accessCode);
    return {
      url,
      title: `Live Feedback: ${sessionTitle}`,
      text: `Gib Feedback zur Session "${sessionTitle}". Code: ${accessCode}`
    };
  },

  // ============================================
  // WEB SHARE API
  // ============================================

  async shareSession(sessionTitle: string, accessCode: string): Promise<boolean> {
    try {
      if (!navigator.share) {
        // Fallback: Copy to clipboard
        const shareLink = this.generateShareLink(accessCode);
        await navigator.clipboard.writeText(shareLink);
        return false; // Indicates fallback was used
      }

      const shareData = this.generateSessionShareData(sessionTitle, accessCode);
      await navigator.share(shareData);
      return true; // Indicates native share was used
    } catch (error) {
      console.error("Share Session Error:", error);
      // Try clipboard as fallback
      try {
        const shareLink = this.generateShareLink(accessCode);
        await navigator.clipboard.writeText(shareLink);
        return false;
      } catch (clipboardError) {
        throw new Error("Fehler beim Teilen der Session.");
      }
    }
  },

  // ============================================
  // DOWNLOAD QR CODE
  // ============================================

  async downloadQRCode(sessionTitle: string, qrDataUrl: string): Promise<void> {
    try {
      const link = document.createElement('a');
      link.download = `${sessionTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_qr.png`;
      link.href = qrDataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Download QR Code Error:", error);
      throw new Error("Fehler beim Download des QR-Codes.");
    }
  },

  // ============================================
  // PRINT QR CODE
  // ============================================

  printQRCode(
    sessionTitle: string,
    accessCode: string,
    qrDataUrl: string,
    includeInstructions: boolean = true
  ): void {
    try {
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        throw new Error("Popup wurde blockiert.");
      }

      const instructions = includeInstructions ? `
        <div style="margin-top: 30px; padding: 20px; background: #f8fafc; border-radius: 8px; border: 2px dashed #cbd5e1;">
          <h3 style="margin: 0 0 10px 0; color: #1e293b;">So funktioniert's:</h3>
          <ol style="margin: 0; padding-left: 20px; color: #475569;">
            <li>QR-Code scannen mit dem Smartphone</li>
            <li>ODER Code eingeben: <strong style="font-size: 24px; color: #1e293b;">${accessCode}</strong></li>
            <li>Feedback abgeben</li>
          </ol>
        </div>
      ` : '';

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>QR Code - ${sessionTitle}</title>
            <style>
              body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                padding: 40px;
                text-align: center;
                max-width: 600px;
                margin: 0 auto;
              }
              h1 {
                color: #1e293b;
                margin-bottom: 10px;
              }
              .subtitle {
                color: #64748b;
                font-size: 18px;
                margin-bottom: 30px;
              }
              .qr-container {
                background: white;
                padding: 30px;
                border-radius: 12px;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                display: inline-block;
              }
              img {
                display: block;
                max-width: 400px;
                height: auto;
              }
              .access-code {
                font-size: 36px;
                font-weight: bold;
                color: #1e293b;
                margin: 30px 0;
                letter-spacing: 4px;
              }
              @media print {
                body {
                  padding: 20px;
                }
              }
            </style>
          </head>
          <body>
            <h1>${sessionTitle}</h1>
            <p class="subtitle">Live Feedback Session</p>
            <div class="qr-container">
              <img src="${qrDataUrl}" alt="QR Code">
            </div>
            <div class="access-code">${accessCode}</div>
            ${instructions}
          </body>
        </html>
      `);

      printWindow.document.close();
      printWindow.focus();

      // Wait for image to load before printing
      setTimeout(() => {
        printWindow.print();
      }, 500);
    } catch (error) {
      console.error("Print QR Code Error:", error);
      throw new Error("Fehler beim Drucken des QR-Codes.");
    }
  },

  // ============================================
  // UTILITIES
  // ============================================

  formatAccessCode(code: string): string {
    // Format as XXX-XXX for better readability
    if (code.length === 6) {
      return `${code.slice(0, 3)}-${code.slice(3)}`;
    }
    return code;
  },

  async copyAccessCode(accessCode: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(accessCode);
    } catch (error) {
      console.error("Copy Access Code Error:", error);
      throw new Error("Fehler beim Kopieren des Access-Codes.");
    }
  },

  async copyShareLink(accessCode: string): Promise<void> {
    try {
      const shareLink = this.generateShareLink(accessCode);
      await navigator.clipboard.writeText(shareLink);
    } catch (error) {
      console.error("Copy Share Link Error:", error);
      throw new Error("Fehler beim Kopieren des Share-Links.");
    }
  }
};

export default qrService;
