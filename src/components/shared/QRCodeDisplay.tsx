import React, { useState } from 'react';
import QRCode from 'qrcode';

export interface QRCodeDisplayProps {
  url: string;
  size?: number;
  title?: string;
  showCopyButton?: boolean;
  className?: string;
}

export const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({
  url,
  size = 256,
  title,
  showCopyButton = true,
  className = ''
}) => {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    QRCode.toDataURL(url, {
      width: size,
      margin: 2,
      color: {
        dark: '#64162D',
        light: '#FFFFFF'
      }
    }).then(setQrCodeUrl);
  }, [url, size]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className={`flex flex-col items-center gap-4 ${className}`}>
      {title && (
        <h3 className="text-xl font-black text-gray-900">{title}</h3>
      )}
      {qrCodeUrl && (
        <div className="bg-white p-4 rounded-2xl shadow-lg border-2 border-gray-100">
          <img src={qrCodeUrl} alt="QR Code" className="w-full h-auto" />
        </div>
      )}
      {showCopyButton && (
        <div className="flex flex-col items-center gap-2 w-full">
          <button
            onClick={handleCopyLink}
            className="px-6 py-3 bg-[#64162D] text-white font-bold rounded-xl hover:shadow-lg transition-all active:scale-95 flex items-center gap-2"
            aria-label="Copy link to clipboard"
          >
            {copied ? (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Link kopiert!
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                  <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                </svg>
                Link kopieren
              </>
            )}
          </button>
          <p className="text-xs text-gray-500 text-center break-all max-w-xs">{url}</p>
        </div>
      )}
    </div>
  );
};
