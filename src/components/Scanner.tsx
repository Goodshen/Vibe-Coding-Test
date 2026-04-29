import { useEffect, useRef } from 'react';
import { Html5QrcodeScanner, Html5QrcodeSupportedFormats } from 'html5-qrcode';

interface ScannerProps {
  onScan: (data: string) => void;
  onError?: (err: string) => void;
}

export default function Scanner({ onScan, onError }: ScannerProps) {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    // 延遲初始化以確保容器已渲染
    const timeoutId = setTimeout(() => {
      const scanner = new Html5QrcodeScanner(
        'qr-reader',
        { 
          fps: 10, 
          qrbox: { width: 250, height: 250 },
          formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
          aspectRatio: 1.0,
          showTorchButtonIfSupported: true,
        },
        /* verbose= */ false
      );

      scanner.render(
        (decodedText) => {
          onScan(decodedText);
          // 掃描成功後可以選擇停止或繼續，這裡我們先暫停以避免重複。
          // 但為了 UX，我們通常在 App 層處理冷卻。
        },
        (error) => {
          // 掃描中的普通錯誤忽略，避免過多 log
        }
      );

      scannerRef.current = scanner;
    }, 100);

    return () => {
      clearTimeout(timeoutId);
      if (scannerRef.current) {
        scannerRef.current.clear().catch(e => console.error("Failed to clear scanner", e));
      }
    };
  }, [onScan]);

  return (
    <div className="relative w-full max-w-md mx-auto aspect-square overflow-hidden rounded-3xl bg-black shadow-2xl ring-1 ring-white/10">
      <div id="qr-reader" className="w-full h-full" />
      {/* 掃描對焦掃描線動畫 */}
      <div className="absolute inset-0 pointer-events-none z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-white/20 rounded-2xl">
          <div className="absolute inset-0 bg-blue-500/10 animate-pulse rounded-2xl" />
          {/* 四角括號 */}
          <div className="absolute -top-1 -left-1 w-6 h-6 border-t-2 border-l-2 border-blue-400 rounded-tl-lg" />
          <div className="absolute -top-1 -right-1 w-6 h-6 border-t-2 border-r-2 border-blue-400 rounded-tr-lg" />
          <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-2 border-l-2 border-blue-400 rounded-bl-lg" />
          <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-2 border-r-2 border-blue-400 rounded-br-lg" />
          {/* 雷射線 */}
          <div className="absolute top-0 left-0 w-full h-0.5 bg-blue-400 shadow-[0_0_15px_rgba(96,165,250,0.8)] animate-[scan_2s_infinite]" />
        </div>
      </div>
      
      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        #qr-reader { border: none !important; }
        #qr-reader img { display: none !important; }
        #qr-reader__dashboard { padding: 20px !important; color: white !important; }
        #qr-reader__camera_selection { background: white; border-radius: 8px; padding: 4px; margin-bottom: 10px; }
        #qr-reader__status_span { color: white !important; }
        button { 
          background: #3b82f6 !important; 
          color: white !important; 
          border: none !important; 
          padding: 8px 16px !important; 
          border-radius: 8px !important;
          font-weight: 500 !important;
          cursor: pointer !important;
        }
      `}</style>
    </div>
  );
}
