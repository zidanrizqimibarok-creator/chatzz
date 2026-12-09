/**
 * LocalVault Cloud-Free Direct P2P Account Transfer Engine
 *
 * Arsitektur tanpa cloud & ramah RAM:
 * 1. QR Code hanya menyimpan metadata sesi kecil (transferVersion, accountId, transferId, expiresAt, encryption)
 *    sehingga QR selalu ringkas & cepat dipindai meski riwayat chat ribuan pesan.
 * 2. Data terenkripsi AES-256-GCM dipotong menjadi potongan kecil 16 KB (chunked streaming)
 *    dan dikirim langsung antar perangkat via WebRTC DataChannel (dengan backpressure)
 *    atau via file terenkripsi offline (.vault / Bluetooth / Nearby Share).
 * 3. Account ID (LV-XXXX-XXXX) tetap sama di HP baru, Device ID baru (DEV-XXXXXX) dibuat otomatis,
 *    dan perangkat lama bisa dicabut aksesnya setelah pengguna mengonfirmasi ringkasan data.
 */

import { dbGetAll, LocalVaultAccount, LocalVaultDevice } from './database';
import { generateTransferId, encryptData, decryptData, EncryptedDataPackage } from './crypto';
import {
  collectVaultSnapshotStreaming,
  restoreVaultSnapshotStreaming,
  summarizeSnapshot,
  parseAndDecryptBackup,
  VaultBackupSnapshot,
} from './backup';

export interface TransferMetadataQR {
  transferVersion: 2;
  accountId: string; // LV-XXXX-XXXX (tetap)
  transferId: string; // TRF-XXXX-XXXX (sementara 10 menit)
  expiresAt: number;
  encryption: 'AES-GCM';
  mode: 'webrtc-p2p';
  offerSdp: string; // Compact SDP + candidates untuk pairing langsung tanpa cloud storage
}

export interface LegacyTransferPackage {
  transferVersion: 1;
  accountId: string;
  transferId: string;
  expiresAt: number;
  encryption: 'AES-GCM';
  encryptedData: EncryptedDataPackage;
}

export interface TransferSummaryPreview {
  accountId: string;
  username: string;
  contactCount: number;
  groupCount: number;
  messageCount: number;
  snapshot: VaultBackupSnapshot;
}

const CHUNK_SIZE_BYTES = 16 * 1024; // 16 KB per frame -> konsumsi RAM sangat kecil

/**
 * Encode/Decode compact base64 UTF-8 string so SDP signals stay clean in QR/text
 */
function encodeCompact(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function decodeCompact(b64: string): string {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Wait briefly for local ICE gathering so SDP works offline on LAN/Wi-Fi without external storage
 */
function waitForIceGathering(pc: RTCPeerConnection, timeoutMs = 1800): Promise<void> {
  if (pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      pc.removeEventListener('icegatheringstatechange', check);
      resolve();
    }, timeoutMs);
    const check = () => {
      if (pc.iceGatheringState === 'complete') {
        clearTimeout(timer);
        pc.removeEventListener('icegatheringstatechange', check);
        resolve();
      }
    };
    pc.addEventListener('icegatheringstatechange', check);
  });
}

export interface SenderWebRTCSession {
  transferId: string;
  accountId: string;
  expiresAt: number;
  offerCode: string; // Ringkas JSON/QR untuk dipindai atau ditempel HP baru
  applyAnswerCode: (answerCode: string) => Promise<void>;
  close: () => void;
}

/**
 * HP LAMA: Mulai sesi WebRTC DataChannel P2P tanpa cloud.
 * Mengenkripsi snapshot sekali lalu mengalirkan potongan 16KB dengan backpressure
 * begitu HP baru terhubung!
 */
export async function createWebRTCSenderSession(
  password: string,
  callbacks: {
    onStatusChange: (msg: string) => void;
    onProgress: (pct: number) => void;
    onCompleted: () => void;
    onError: (err: string) => void;
  }
): Promise<SenderWebRTCSession> {
  const accounts = await dbGetAll<LocalVaultAccount>('accounts');
  if (accounts.length === 0) throw new Error('Tidak ada akun aktif di perangkat ini.');

  // Pre-verify password & prepare encrypted payload
  const snapshot = await collectVaultSnapshotStreaming();
  const encryptedPkg = await encryptData(snapshot, password);
  const serializedPayload = JSON.stringify(encryptedPkg);

  const transferId = generateTransferId();
  const expiresAt = Date.now() + 10 * 60 * 1000;

  const pc = new RTCPeerConnection({
    iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
  });

  const dc = pc.createDataChannel('lumo-vault-stream', { ordered: true });
  dc.bufferedAmountLowThreshold = 32 * 1024;

  const streamChunks = async () => {
    try {
      const totalLength = serializedPayload.length;
      const totalChunks = Math.max(1, Math.ceil(totalLength / CHUNK_SIZE_BYTES));

      dc.send(
        JSON.stringify({
          type: 'META',
          transferId,
          accountId: snapshot.accountId,
          expiresAt,
          totalChunks,
          totalBytes: totalLength,
        })
      );

      callbacks.onStatusChange('Mengalirkan data terenkripsi langsung (16KB/potong)...');

      for (let idx = 0; idx < totalChunks; idx++) {
        if (dc.readyState !== 'open') {
          throw new Error('Koneksi P2P terputus sebelum transfer selesai.');
        }

        // Backpressure check -> RAM stays minimal even for huge histories
        if (dc.bufferedAmount > 64 * 1024) {
          await new Promise<void>((resolve) => {
            const onLow = () => {
              dc.removeEventListener('bufferedamountlow', onLow);
              resolve();
            };
            dc.addEventListener('bufferedamountlow', onLow);
          });
        }

        const start = idx * CHUNK_SIZE_BYTES;
        const chunkData = serializedPayload.slice(start, start + CHUNK_SIZE_BYTES);
        dc.send(JSON.stringify({ type: 'CHUNK', idx, data: chunkData }));

        const pct = Math.round(((idx + 1) / totalChunks) * 100);
        callbacks.onProgress(pct);

        // Yield every 4 chunks to prevent frame drops
        if (idx % 4 === 3) {
          await new Promise((r) => setTimeout(r, 0));
        }
      }

      dc.send(JSON.stringify({ type: 'END', transferId }));
    } catch (err: any) {
      callbacks.onError(err?.message || 'Gagal mengirim potongan data.');
    }
  };

  dc.onopen = () => {
    callbacks.onStatusChange('Perangkat baru terhubung! Mengirim data...');
    streamChunks();
  };

  dc.onmessage = (ev) => {
    try {
      const msg = JSON.parse(ev.data);
      if (msg.type === 'ACK_COMPLETE') {
        callbacks.onProgress(100);
        callbacks.onStatusChange('Perangkat baru selesai memulihkan akun!');
        callbacks.onCompleted();
      }
    } catch {}
  };

  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
      callbacks.onError('Koneksi langsung terputus. Pastikan kedua perangkat satu jaringan/Wi-Fi.');
    }
  };

  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  await waitForIceGathering(pc);

  const localDesc = pc.localDescription;
  if (!localDesc) throw new Error('Gagal membuat penawaran koneksi WebRTC.');

  const qrMeta: TransferMetadataQR = {
    transferVersion: 2,
    accountId: snapshot.accountId,
    transferId,
    expiresAt,
    encryption: 'AES-GCM',
    mode: 'webrtc-p2p',
    offerSdp: encodeCompact(JSON.stringify(localDesc)),
  };

  return {
    transferId,
    accountId: snapshot.accountId,
    expiresAt,
    offerCode: JSON.stringify(qrMeta),
    applyAnswerCode: async (answerCode: string) => {
      const cleaned = answerCode.trim();
      let sdpJson: RTCSessionDescriptionInit;
      try {
        const parsed = JSON.parse(cleaned);
        sdpJson = parsed.answerSdp ? JSON.parse(decodeCompact(parsed.answerSdp)) : parsed;
      } catch {
        sdpJson = JSON.parse(decodeCompact(cleaned));
      }
      await pc.setRemoteDescription(new RTCSessionDescription(sdpJson));
      callbacks.onStatusChange('Menghubungkan jalur langsung ke perangkat baru...');
    },
    close: () => {
      try {
        dc.close();
        pc.close();
      } catch {}
    },
  };
}

export interface ReceiverWebRTCSession {
  answerCode: string;
  sendCompletionAck: () => void;
  close: () => void;
}

/**
 * HP BARU: Terima offer P2P dari HP lama, hasilkan kode balasan (Answer),
 * lalu terima potongan 16KB tanpa cloud sama sekali!
 */
export async function acceptWebRTCSenderOffer(
  offerCodeInput: string,
  password: string,
  callbacks: {
    onStatusChange: (msg: string) => void;
    onProgress: (pct: number) => void;
    onReadyPreview: (preview: TransferSummaryPreview) => void;
    onError: (err: string) => void;
  }
): Promise<ReceiverWebRTCSession> {
  let meta: TransferMetadataQR;
  try {
    meta = JSON.parse(offerCodeInput.trim());
  } catch {
    throw new Error('Kode pairing tidak valid.');
  }

  if (meta.transferVersion !== 2 || !meta.offerSdp || !meta.transferId) {
    throw new Error('Kode bukan sesi WebRTC LocalVault v2.');
  }
  if (Date.now() > meta.expiresAt) {
    throw new Error('Sesi transfer telah kadaluarsa (>10 menit).');
  }

  const offerDesc = JSON.parse(decodeCompact(meta.offerSdp)) as RTCSessionDescriptionInit;

  const pc = new RTCPeerConnection({
    iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
  });

  let activeChannel: RTCDataChannel | null = null;
  let expectedChunks = 0;
  const receivedParts: string[] = [];
  let receivedCount = 0;

  pc.ondatachannel = (event) => {
    const ch = event.channel;
    activeChannel = ch;
    callbacks.onStatusChange('Terhubung ke perangkat lama! Menerima aliran data...');

    ch.onmessage = async (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.type === 'META') {
          expectedChunks = msg.totalChunks || 1;
          receivedParts.length = expectedChunks;
          receivedCount = 0;
          callbacks.onProgress(2);
        } else if (msg.type === 'CHUNK') {
          receivedParts[msg.idx] = msg.data;
          receivedCount++;
          const pct = Math.min(98, Math.round((receivedCount / expectedChunks) * 100));
          callbacks.onProgress(pct);
        } else if (msg.type === 'END') {
          callbacks.onStatusChange('Mendekripsi & memeriksa ringkasan data...');
          const assembledJson = receivedParts.join('');
          // Release references quickly for low RAM
          receivedParts.length = 0;

          const encryptedPkg = JSON.parse(assembledJson) as EncryptedDataPackage;
          const snapshot = await decryptData<VaultBackupSnapshot>(encryptedPkg, password);
          if (!snapshot.account || snapshot.accountId !== meta.accountId) {
            throw new Error('Verifikasi identitas akun gagal.');
          }
          const summary = summarizeSnapshot(snapshot);
          callbacks.onProgress(100);
          callbacks.onReadyPreview({ ...summary, snapshot });
        }
      } catch (err: any) {
        callbacks.onError(err?.message || 'Kata sandi salah atau potongan data rusak.');
      }
    };
  };

  await pc.setRemoteDescription(new RTCSessionDescription(offerDesc));
  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);
  await waitForIceGathering(pc);

  const localAnswer = pc.localDescription;
  if (!localAnswer) throw new Error('Gagal membuat jawaban koneksi WebRTC.');

  const answerCode = JSON.stringify({
    transferVersion: 2,
    transferId: meta.transferId,
    answerSdp: encodeCompact(JSON.stringify(localAnswer)),
  });

  return {
    answerCode,
    sendCompletionAck: () => {
      try {
        if (activeChannel?.readyState === 'open') {
          activeChannel.send(JSON.stringify({ type: 'ACK_COMPLETE', transferId: meta.transferId }));
        }
      } catch {}
    },
    close: () => {
      try {
        activeChannel?.close();
        pc.close();
      } catch {}
    },
  };
}

/**
 * Preview & parse berkas `.vault` atau kode transfer v1 untuk konfirmasi sebelum impor
 */
export async function prepareFileOrLegacyTransferPreview(
  rawText: string,
  password: string
): Promise<TransferSummaryPreview> {
  const trimmed = rawText.trim();

  // Check if it's an EncryptedVaultFile (.vault)
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed.app === 'LocalVault' && parsed.fileType === 'encrypted-backup') {
      const snapshot = await parseAndDecryptBackup(trimmed, password);
      return { ...summarizeSnapshot(snapshot), snapshot };
    }
    if (parsed.transferVersion === 1 && parsed.encryptedData) {
      if (Date.now() > parsed.expiresAt) {
        throw new Error('Sesi transfer telah kadaluarsa (>10 menit).');
      }
      const snapshot = await decryptData<VaultBackupSnapshot>(parsed.encryptedData, password);
      return { ...summarizeSnapshot(snapshot), snapshot };
    }
  } catch (err: any) {
    if (err?.message?.includes('kadaluarsa') || err?.message?.includes('Kata sandi')) {
      throw err;
    }
  }

  throw new Error('Format kode atau berkas tidak dikenali. Periksa kembali.');
}

/**
 * Konfirmasi akhir pemulihan akun pada HP baru (Account ID tetap, Device ID baru dibuat)
 */
export async function confirmAndApplyTransfer(
  snapshot: VaultBackupSnapshot,
  newDeviceName = 'Perangkat Baru'
): Promise<{ account: LocalVaultAccount; newDevice: LocalVaultDevice }> {
  const { account, device } = await restoreVaultSnapshotStreaming(snapshot, {
    generateNewDevice: true,
    deviceName: newDeviceName,
  });
  return { account, newDevice: device };
}

/**
 * Legacy helper kept for backward compatibility (v1 compact backup string)
 */
export async function createTransferSession(password: string): Promise<{
  transferId: string;
  accountId: string;
  expiresAt: number;
  qrPayload: string;
}> {
  const snapshot = await collectVaultSnapshotStreaming();
  const encryptedData = await encryptData(snapshot, password);
  const transferId = generateTransferId();
  const expiresAt = Date.now() + 10 * 60 * 1000;

  const pkg: LegacyTransferPackage = {
    transferVersion: 1,
    accountId: snapshot.accountId,
    transferId,
    expiresAt,
    encryption: 'AES-GCM',
    encryptedData,
  };

  return {
    transferId,
    accountId: snapshot.accountId,
    expiresAt,
    qrPayload: JSON.stringify(pkg),
  };
}

export async function importTransferSession(
  packageJson: string,
  password: string,
  newDeviceName = 'Perangkat Baru'
): Promise<{
  account: LocalVaultAccount;
  newDevice: LocalVaultDevice;
}> {
  const preview = await prepareFileOrLegacyTransferPreview(packageJson, password);
  return confirmAndApplyTransfer(preview.snapshot, newDeviceName);
}
