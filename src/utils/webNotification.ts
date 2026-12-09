// Web Notification and Title Blinker for background/offline alerts

let originalTitle = (typeof document !== 'undefined' && document.title) || 'Lumo by Lynq';
let blinkInterval: NodeJS.Timeout | null = null;
let unreadCounter = 0;

export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) return false;
  try {
    if (Notification.permission === 'granted') return true;
    if (Notification.permission !== 'denied') {
      const res = await Notification.requestPermission();
      return res === 'granted';
    }
  } catch {
    // ignore
  }
  return false;
}

export function showWebNotification(title: string, body: string, icon = 'https://cdn.phototourl.com/anon/2026-12-09-99cf47c2-9f24-4b94-bce1-d78fe5864b64.png') {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try {
    const notif = new Notification(title, {
      body,
      icon,
      badge: icon,
      tag: 'lumo-msg-' + Date.now(),
    });
    notif.onclick = () => {
      window.focus();
      notif.close();
      stopTitleBlink();
    };
  } catch {
    // fallback if service worker required on mobile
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
