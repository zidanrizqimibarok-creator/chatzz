// Web Notification, Service Worker fallback, and Title Blinker across all Chrome browsers

let originalTitle = (typeof document !== 'undefined' && document.title) || 'Lumo by Lynq';
let blinkInterval: ReturnType<typeof setInterval> | null = null;
let unreadCounter = 0;

export type NotificationStatusKind = NotificationPermission | 'unsupported';

export interface NotificationRequestResult {
  granted: boolean;
  permission: NotificationStatusKind;
  reason: 'granted' | 'denied_by_browser' | 'iframe_blocked' | 'insecure_context' | 'unsupported' | 'dismissed';
  message: string;
}

export function isEmbeddedFrame(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function getNotificationStatus(): NotificationStatusKind {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermissionDetailed(): Promise<NotificationRequestResult> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      granted: false,
      permission: 'unsupported',
      reason: 'unsupported',
      message: 'Browser ini belum mendukung notifikasi sistem. Lumo tetap mengirim notifikasi suara & banner dalam aplikasi.',
    };
  }

  if (!window.isSecureContext) {
    return {
      granted: false,
      permission: Notification.permission,
      reason: 'insecure_context',
      message: 'Notifikasi Chrome hanya aktif melalui koneksi HTTPS yang aman.',
    };
  }

  if (Notification.permission === 'granted') {
    return {
      granted: true,
      permission: 'granted',
      reason: 'granted',
      message: 'Notifikasi Chrome sudah aktif!',
    };
  }

  if (Notification.permission === 'denied') {
    const inFrame = isEmbeddedFrame();
    return {
      granted: false,
      permission: 'denied',
      reason: inFrame ? 'iframe_blocked' : 'denied_by_browser',
      message: inFrame
        ? 'Browser memblokir pop-up izin di tampilan tersemat. Buka situs langsung di tab Chrome baru atau klik ikon pengaturan di kiri URL bar → Notifikasi → Izinkan.'
        : 'Izin notifikasi sebelumnya diblokir Chrome. Klik ikon pengaturan/gembok di kiri bilah alamat Chrome → Notifikasi → ubah ke Izinkan.',
    };
  }

  const startedAt = Date.now();

  // MUST invoke Notification.requestPermission synchronously inside user click to preserve Chrome gesture token
  const res = await new Promise<NotificationPermission>((resolve) => {
    try {
      let settled = false;
      const done = (perm: NotificationPermission) => {
        if (settled) return;
        settled = true;
        resolve(perm);
      };
      const maybePromise = Notification.requestPermission((cbPerm) => done(cbPerm));
      if (maybePromise && typeof maybePromise.then === 'function') {
        maybePromise.then(done).catch(() => done(Notification.permission));
      }
      // Safety timeout if Chrome quietly drops prompt in restricted embed
      setTimeout(() => done(Notification.permission), 4000);
    } catch {
      resolve(Notification.permission);
    }
  });

  if (res === 'granted') {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    return {
      granted: true,
      permission: 'granted',
      reason: 'granted',
      message: 'Notifikasi browser berhasil diaktifkan!',
    };
  }

  const elapsed = Date.now() - startedAt;
  const inFrame = isEmbeddedFrame();

  if (res === 'denied' && inFrame && elapsed < 180) {
    return {
      granted: false,
      permission: res,
      reason: 'iframe_blocked',
      message: 'Chrome menyembunyikan pop-up izin karena aplikasi dibuka di dalam frame. Klik ikon gembok di URL bar Chrome → Notifikasi → Izinkan, atau buka di tab penuh.',
    };
  }

  if (res === 'denied') {
    return {
      granted: false,
      permission: 'denied',
      reason: 'denied_by_browser',
      message: 'Notifikasi diblokir oleh Chrome. Buka ikon pengaturan di kiri bilah alamat → Notifikasi → pilih Izinkan, lalu coba lagi.',
    };
  }

  return {
    granted: false,
    permission: res,
    reason: inFrame ? 'iframe_blocked' : 'dismissed',
    message: inFrame
      ? 'Pop-up izin dibatasi oleh mode pratinjau Chrome. Aktifkan izin Notifikasi dari ikon pengaturan di bilah alamat Chrome atau buka di tab penuh.'
      : 'Pop-up izin ditutup sebelum dikonfirmasi. Klik Izinkan lagi dan pilih "Izinkan" saat Chrome bertanya.',
  };
}

export async function requestNotificationPermission(): Promise<boolean> {
  const result = await requestNotificationPermissionDetailed();
  return result.granted;
}

export function showWebNotification(
  title: string,
  body: string,
  icon = '/logo.png'
) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate([120, 80, 120]);
    } catch {}
  }

  if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') {
    return;
  }

  const tag = 'lumo-msg-' + Date.now();
  try {
    const notif = new Notification(title, {
      body,
      icon,
      badge: icon,
      tag,
    });
    notif.onclick = () => {
      try {
        window.focus();
        notif.close();
      } catch {}
      stopTitleBlink();
    };
  } catch {
    // Android Chrome & strict mobile Chrome require ServiceWorkerRegistration.showNotification
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .getRegistration()
        .then((reg) => {
          if (reg) {
            return reg.showNotification(title, {
              body,
              icon,
              badge: icon,
              tag,
            });
          }
          return undefined;
        })
        .catch(() => {});
    }
  }
}

export function startTitleBlink(senderName: string, unreadCount = 1) {
  unreadCounter = unreadCount;
  if (blinkInterval) return;

  originalTitle = 'Lumo by Lynq';
  let toggle = false;

  blinkInterval = setInterval(() => {
    toggle = !toggle;
    if (toggle) {
      document.title = `(${unreadCounter}) Pesan Baru dari ${senderName}`;
    } else {
      document.title = originalTitle;
    }
  }, 1200);
}

export function stopTitleBlink() {
  if (blinkInterval) {
    clearInterval(blinkInterval);
    blinkInterval = null;
  }
  unreadCounter = 0;
  document.title = 'Lumo by Lynq';
}

if (typeof window !== 'undefined') {
  window.addEventListener('focus', () => {
    stopTitleBlink();
  });
}
