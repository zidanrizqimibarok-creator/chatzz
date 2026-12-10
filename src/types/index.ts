export type Presence = 'online' | 'offline' | 'away' | 'busy' | 'hidden';

export type AppTheme =
  | 'jelly-blue'
  | 'jelly-aqua'
  | 'jelly-mint'
  | 'jelly-dark'
  | 'jelly-rose'
  | 'telegram-blue'
  | 'whatsapp-emerald'
  | 'telegram-dark'
  | 'ios-slate'
  | 'sakura-blush';

export type NotificationSound =
  | 'lumo-chime'
  | 'lumo-drop'
  | 'lumo-pulse'
  | 'lumo-crystal'
  | 'lumo-soft';

export type ChatFontSize = 'sm' | 'base' | 'lg';

export type DisappearingTimer = 0 | 30 | 300 | 86400; // off, 30s, 5m, 24h

export type AutoLockOption = 0 | 60 | 300 | 'hide';

export interface PollOption {
  id: string;
  text: string;
  votes: string[]; // array of voter PINs
}

export interface PollData {
  id: string;
  question: string;
  options: PollOption[];
  createdBy: string;
  createdByName?: string;
  allowMultiple?: boolean;
  createdAt: number;
}

export interface PinnedMessageInfo {
  id: string;
  text: string;
  sender: string;
  senderName?: string;
  timestamp: number;
}

export interface Contact {
  pin: string;
  name: string;
  customNickname?: string;
  lastActivity?: number;
  isBlocked?: boolean;
  isPinned?: boolean;
  isArchived?: boolean;
  isMuted?: boolean;
  avatarUrl?: string;
  nowPlaying?: string;
  unreadCount?: number;
  lastSeen?: number;
  isOnline?: boolean;
  isTyping?: boolean;
}

export interface MessageReply {
  text: string;
  sender: string;
  senderName?: string;
  timestamp?: number;
  id?: string;
}

export interface Message {
  id?: string;
  sender: string;
  senderName?: string;
  groupId?: string;
  text: string;
  time: string;
  timestamp: number;
  isBroadcast?: boolean;
  isStarred?: boolean;
  isEdited?: boolean;
  editedAt?: number;
  expiresAt?: number;
  replyTo?: MessageReply;
  audioDuration?: number;
  caption?: string;
  deletedForEveryone?: boolean;
  reactions?: Record<string, string[]>; // emoji -> array of user PINs
  status: 'S' | 'R' | 'NS'; // S = Sent, R = Read, NS = Not Sent
}

export interface GlobalMessage {
  id: string;
  senderPin: string;
  senderName: string;
  senderAvatarUrl?: string;
  text: string;
  time: string;
  timestamp: number;
  replyTo?: MessageReply;
  reactions?: Record<string, string[]>;
  isEdited?: boolean;
  editedAt?: number;
}

export interface GroupRoom {
  id: string;
  name: string;
  members: string[]; // array of PINs
  createdAt: number;
  avatar?: string;
  creatorPin?: string;
  description?: string;
  isPinned?: boolean;
  isArchived?: boolean;
  isMuted?: boolean;
}

export interface Story {
  id?: string;
  sender: string;
  senderName: string;
  text: string;
  mediaUrl?: string;
  timestamp: number;
  expiresAt: number;
  views?: number;
  excludedPins?: string[];
}

export interface ScheduledMessage {
  targetPin: string;
  text: string;
  targetTime: number;
  timeStr: string;
}

export interface CenterCommand {
  action: 'SHUTDOWN' | 'MAINTENANCE' | 'RESTORE' | 'START' | 'ANNOUNCEMENT';
  text?: string;
}

export interface ToastInfo {
  id: string;
  title: string;
  body: string;
}

export interface QuickReply {
  id: string;
  text: string;
}

export interface ChatzzStats {
  totalSent: number;
  totalReceived: number;
  totalVoiceNotes: number;
  totalStickers: number;
}
