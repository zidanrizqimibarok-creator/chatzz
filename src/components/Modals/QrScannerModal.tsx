import React, { useState, useRef, useEffect } from 'react';
import QRCode from 'qrcode';

interface Props {
  isOpen: boolean;
  myPin: string;
  myName: string;
  onClose: () => void;
  onAddContact: (pin: string, customName?: string) => void;
  onCopyPin: () => void;
}

export const QrScannerModal: React.FC<Props> = ({
  isOpen,
  myPin,
  myName,
  onClose,
  onAddContact,
}) => {
  const [activeTab, setActiveTab] = useState<'my_qr' | 'scan_camera' | 'paste_link'>('my_qr');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string>('');
  const [inputCodeOrUrl, setInputCodeOrUrl] = useState<string>('');
  const [scannedPin, setScannedPin] = useState<string>('');
  const [customContactName, setCustomContactName] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [pasteError, setPasteError] = useState<string>('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);

  const inviteLink =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?addPin=${myPin}`
      : `lumo://add/${myPin}`;

  useEffect(() => {
    if (!isOpen || !myPin) return;

    QRCode.toDataURL(
      inviteLink,
      {
        width: 320,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
        errorCorrectionLevel: 'H',
      },
      (err, url) => {
        if (!err && url) {
          setQrDataUrl(url);
        }
      }
    );
  }, [isOpen, myPin, inviteLink]);

  const stopCamera = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      cameraStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      setCameraError('Kamera tidak dapat diakses atau izin ditolak.');
      setCameraActive(false);
    }
  };

  useEffect(() => {
    if (!isOpen || activeTab !== 'scan_camera') {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen, activeTab]);

  const handleCopyInviteLink = () => {
    navigator.clipboard.writeText(inviteLink).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `lumo_qr_${myPin}.png`;
    a.click();
  };

  const extractPinFromText = (raw: string): string | null => {
    const trimmed = raw.trim();
    const urlMatch = trimmed.match(/[?&]addPin=([A-Za-z0-9-]{6,16})/i);
    if (urlMatch) return urlMatch[1].toUpperCase();

    const lvMatch = trimmed.match(/(LV-[A-Za-z0-9]{4}-[A-Za-z0-9]{4})/i);
    if (lvMatch) return lvMatch[1].toUpperCase();

    const pinMatch = trimmed.match(/(ZZ[A-Za-z0-9]{6})/i);
    if (pinMatch) return pinMatch[1].toUpperCase();

    const clean = trimmed.replace(/[^A-Za-z0-9-]/g, '').toUpperCase();
    if (clean.length >= 6 && clean.length <= 16) return clean;

    return null;
  };

  const handleProcessInput = () => {
    setPasteError('');
    const found = extractPinFromText(inputCodeOrUrl);
    if (found) {
      setScannedPin(found);
    } else {
      setPasteError('Tautan atau ID tidak valid. Contoh: LV-82K9-XP41');
    }
  };

  const handleConfirmAdd = () => {
    if (!scannedPin) return;
    onAddContact(scannedPin, customContactName.trim() || undefined);
    setScannedPin('');
    setCustomContactName('');
    setInputCodeOrUrl('');
    onClose();
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="ios-backdrop" onClick={handleClose}>
      <div className="ios-sheet-wide" onClick={(e) => e.stopPropagation()}>
        <div className="w-9 h-1.5 rounded-full bg-slate-400/30 mx-auto mt-2.5 sm:hidden shrink-0" />

        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-400/15 flex items-center justify-between">
          <div className="w-12" />
          <h3 className="text-[15px] font-bold">Kode QR Kontak</h3>
          <button
            onClick={handleClose}
            className="text-[13px] text-sky-500 font-semibold w-12 text-right"
          >
            Tutup
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {/* Segmented Control */}
          <div className="jelly-glass p-1 rounded-full grid grid-cols-3 gap-1">
            <button
              onClick={() => {
                setActiveTab('my_qr');
                stopCamera();
              }}
              className={`py-1.5 rounded-full text-[12px] font-semibold transition ${
                activeTab === 'my_qr' ? 'bg-sky-500 text-white shadow-sm' : 'opacity-70'
              }`}
            >
              QR Saya
            </button>
            <button
              onClick={() => {
                setActiveTab('scan_camera');
                startCamera();
              }}
              className={`py-1.5 rounded-full text-[12px] font-semibold transition ${
                activeTab === 'scan_camera' ? 'bg-sky-500 text-white shadow-sm' : 'opacity-70'
              }`}
            >
              Kamera
            </button>
            <button
              onClick={() => {
                setActiveTab('paste_link');
                stopCamera();
              }}
              className={`py-1.5 rounded-full text-[12px] font-semibold transition ${
                activeTab === 'paste_link' ? 'bg-sky-500 text-white shadow-sm' : 'opacity-70'
              }`}
            >
              Tempel Link
            </button>
          </div>

          {activeTab === 'my_qr' && (
            <div className="flex flex-col items-center text-center pt-1">
              <div className="w-12 h-12 rounded-full bg-sky-500 text-white font-bold text-base flex items-center justify-center mb-2 shadow-sm">
                {myName.charAt(0).toUpperCase()}
              </div>
              <h4 className="font-bold text-[15px]">{myName}</h4>
              <span className="text-[12px] font-mono text-sky-500 bg-sky-500/12 px-3 py-0.5 rounded-full mt-1">
                {myPin}
              </span>

              <div className="p-3 jelly-glass rounded-3xl my-4">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`QR Code ${myPin}`}
                    className="w-44 h-44 rounded-2xl bg-white p-1.5 object-contain"
                  />
                ) : (
                  <div className="w-44 h-44 bg-white/80 rounded-2xl flex items-center justify-center text-xs text-slate-500">
                    Membuat QR...
                  </div>
                )}
              </div>

              <div className="w-full grid grid-cols-2 gap-2.5">
                <button type="button" onClick={handleCopyInviteLink} className="ios-btn-primary">
                  <i className={`fa-solid ${copiedLink ? 'fa-check' : 'fa-link'} text-xs`}></i>
                  <span>{copiedLink ? 'Disalin' : 'Salin Tautan'}</span>
                </button>
                <button type="button" onClick={handleDownloadQr} className="ios-btn-secondary">
                  <i className="fa-solid fa-download text-xs"></i>
                  <span>Unduh QR</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'scan_camera' && (
            <div className="flex flex-col items-center text-center">
              <div className="relative w-64 h-64 bg-slate-900 rounded-3xl overflow-hidden flex items-center justify-center">
                <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
                <div className="absolute inset-8 border-2 border-dashed border-white/60 rounded-2xl pointer-events-none" />
                {!cameraActive && (
                  <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-4 text-white">
                    <i className="fa-solid fa-camera text-2xl text-white/60 mb-2"></i>
                    <p className="text-[12px] text-white/75 mb-3">
                      {cameraError || 'Aktifkan kamera untuk memindai QR Code.'}
                    </p>
                    <button onClick={startCamera} className="ios-btn-primary !min-h-[38px]">
                      Buka Kamera
                    </button>
                  </div>
                )}
              </div>
              <p className="text-[12px] opacity-65 mt-3 max-w-[240px]">
                Arahkan kamera ke kode QR teman untuk membuka obrolan.
              </p>
            </div>
          )}

          {activeTab === 'paste_link' && (
            <div className="space-y-3">
              {pasteError && (
                <div className="bg-rose-500/15 text-rose-500 text-[12px] px-3.5 py-2.5 rounded-2xl font-medium">
                  {pasteError}
                </div>
              )}
              <div>
                <label className="text-[11px] font-semibold opacity-65 uppercase tracking-wider block mb-1.5">
                  Tautan Undangan atau ID
                </label>
                <textarea
                  rows={3}
                  value={inputCodeOrUrl}
                  onChange={(e) => {
                    setInputCodeOrUrl(e.target.value);
                    setPasteError('');
                  }}
                  placeholder="Contoh: LV-82K9-XP41 atau tautan undangan"
                  className="ios-input resize-none"
                />
              </div>
              <button type="button" onClick={handleProcessInput} className="ios-btn-primary w-full">
                Deteksi &amp; Tambah
              </button>
            </div>
          )}

          {scannedPin && (
            <div className="p-4 bg-emerald-500/12 rounded-3xl flex flex-col items-center text-center gap-2.5">
              <span className="text-[12px] font-semibold text-emerald-500">
                ID Teman Ditemukan
              </span>
              <span className="font-mono text-[14px] font-bold jelly-glass px-3.5 py-1 rounded-full">
                {scannedPin}
              </span>
              <input
                type="text"
                value={customContactName}
                onChange={(e) => setCustomContactName(e.target.value)}
                placeholder="Nama kontak versi kamu (opsional)..."
                maxLength={28}
                className="ios-input text-center"
              />
              <button onClick={handleConfirmAdd} className="ios-btn-primary w-full">
                Simpan &amp; Mulai Obrolan
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

