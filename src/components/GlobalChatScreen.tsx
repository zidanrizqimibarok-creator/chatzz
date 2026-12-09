import React, { useState, useEffect, useRef } from 'react';
import { EmoticonPicker } from './EmoticonPicker';
import { EmojiSticker } from './EmojiSticker';
import { parseEmojiSticker } from '../utils/emojiSticker';

export interface GlobalMessage {
  id: string;
  senderPin: string;
  senderName: string;
  text: string;
  time: string;
  timestamp: number;
}

interface Props {
  myPin: string;
  myName: string;
  onClose: () => void;
  onSelectDirectPin?: (pin: string) => void;
  onSendGlobalMessage?: (text: string) => void;
  externalMessages?: GlobalMessage[];
}

const DEFAULT_GLOBAL_MESSAGES: GlobalMessage[] = [
  {
    id: 'g_init_1',
    senderPin: 'LV-LUMO-0001',
    senderName: 'Lumo by Lynq',
    text: 'Selamat datang di Ruang Publik Lumo! 👋 Bertukar ID di sini untuk mulai mengobrol atau kirim stiker emoji animasi.',
    time: '12:00',
    timestamp: Date.now() - 3600000,
  },
];

export const GlobalChatScreen: React.FC<Props> = ({
  myPin,
  myName,
  onClose,
  onSelectDirectPin,
  onSendGlobalMessage,
  externalMessages = [],
}) => {
  const [messages, setMessages] = useState<GlobalMessage[]>(() => {
    try {
      const saved = localStorage.getItem('chatzz_global_messages');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_GLOBAL_MESSAGES;
  });

  const [inputText, setInputText] = useState('');
  const [copiedPin, setCopiedPin] = useState<string | null>(null);
  const [isEmoticonOpen, setIsEmoticonOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (externalMessages.length > 0) {
      setMessages((prev) => {
        const ids = new Set(prev.map((m) => m.id));
        const newOnes = externalMessages.filter((m) => !ids.has(m.id));
        if (newOnes.length > 0) {
          const updated = [...prev, ...newOnes];
          localStorage.setItem('chatzz_global_messages', JSON.stringify(updated.slice(-100)));
          return updated;
        }
        return prev;
      });
    }
  }, [externalMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const dispatchMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg: GlobalMessage = {
      id: `gm_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      senderPin: myPin,
      senderName: myName,
      text: trimmed,
      time: timeStr,
      timestamp: Date.now(),
    };

    const updated = [...messages, newMsg];
    setMessages(updated);
    localStorage.setItem('chatzz_global_messages', JSON.stringify(updated.slice(-100)));
    setInputText('');

    if (onSendGlobalMessage) {
      onSendGlobalMessage(trimmed);
    }
  };

  const handleSend = () => {
    dispatchMessage(inputText);
  };

  const handleCopyPin = (pin: string) => {
    navigator.clipboard.writeText(pin).then(() => {
      setCopiedPin(pin);
      setTimeout(() => setCopiedPin(null), 2000);
    });
  };

  return (
    <div className="absolute inset-0 bg-white flex flex-col z-20 select-none animate-fade-in">
      {/* Frosted iOS Header */}
      <div className="h-14 bg-white/90 backdrop-blur-xl text-[#1c1c1e] px-3 sm:px-4 flex items-center justify-between border-b border-black/[0.08] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onClose}
            className="min-h-[40px] px-2 rounded-full hover:bg-[#f2f2f7] text-[#007aff] flex items-center gap-1 transition cursor-pointer"
            title="Kembali"
          >
            <i className="fa-solid fa-chevron-left text-sm"></i>
            <span className="text-xs font-medium hidden sm:inline">Obrolan</span>
          </button>
          <div className="min-w-0">
            <h3 className="font-semibold text-sm leading-tight truncate">Ruang Publik Lumo</h3>
            <p className="text-[11px] text-[#8e8e93] truncate">Terhubung dengan semua pengguna</p>
          </div>
        </div>

        {confirmClear ? (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => {
                setMessages(DEFAULT_GLOBAL_MESSAGES);
                localStorage.setItem('chatzz_global_messages', JSON.stringify(DEFAULT_GLOBAL_MESSAGES));
                setConfirmClear(false);
              }}
              className="px-3 py-1.5 rounded-full bg-[#ff3b30] text-white text-xs font-semibold"
            >
              Hapus
            </button>
            <button
              onClick={() => setConfirmClear(false)}
              className="px-3 py-1.5 rounded-full bg-[#f2f2f7] text-[#1c1c1e] text-xs font-semibold"
            >
              Batal
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmClear(true)}
            className="min-w-[40px] min-h-[40px] rounded-full hover:bg-[#f2f2f7] flex items-center justify-center text-[#8e8e93] hover:text-[#ff3b30] transition cursor-pointer"
            title="Bersihkan Riwayat"
          >
            <i className="fa-solid fa-broom text-xs"></i>
          </button>
        )}
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-3 bg-white">
        {messages.map((m) => {
          const isMe = m.senderPin === myPin;
          const stickerInfo = parseEmojiSticker(m.text);

          return (
            <div
              key={m.id}
              className={`flex items-end gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div
                onClick={() => handleCopyPin(m.senderPin)}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold text-xs cursor-pointer transition shrink-0 ${
                  isMe ? 'bg-[#007aff]' : 'bg-[#8e8e93]'
                }`}
                title={`Salin ID: ${m.senderPin}`}
              >
                {m.senderName.charAt(0).toUpperCase()}
              </div>

              <div className={`max-w-[78%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                <div className="flex items-center gap-1.5 mb-0.5 px-1">
                  <span className="text-[11px] font-semibold text-[#3c3c43]">
                    {isMe ? 'Anda' : m.senderName}
                  </span>
                  <button
                    onClick={() => handleCopyPin(m.senderPin)}
                    className="text-[10px] font-mono text-[#8e8e93] hover:text-[#007aff] flex items-center gap-0.5"
                    title="Salin ID"
                  >
                    <span>{m.senderPin}</span>
                    {copiedPin === m.senderPin && (
                      <span className="text-[#34c759] font-semibold ml-1">✓</span>
                    )}
                  </button>
                  {!isMe && onSelectDirectPin && (
                    <button
                      onClick={() => onSelectDirectPin(m.senderPin)}
                      className="text-[10px] text-[#007aff] font-semibold hover:underline ml-1"
                    >
                      Chat
                    </button>
                  )}
                </div>

                {stickerInfo.isSticker ? (
                  <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    <EmojiSticker emojis={stickerInfo.emojis} align={isMe ? 'right' : 'left'} />
                    <span className="text-[10px] text-[#8e8e93] px-1 mt-0.5">{m.time}</span>
                  </div>
                ) : (
                  <div
                    className={`px-3.5 py-2 text-[14px] sm:text-[13.5px] break-words ${
                      isMe ? 'modern-bubble-sent' : 'modern-bubble-received'
                    }`}
                  >
                    <p className="leading-snug">{m.text}</p>
                    <div
                      className={`text-[10px] mt-1 text-right ${
                        isMe ? 'text-white/75' : 'text-[#8e8e93]'
                      }`}
                    >
                      {m.time}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* iMessage Composer */}
      <div className="px-3 pt-2 pb-safe bg-white/95 backdrop-blur-xl border-t border-black/[0.06] flex items-center gap-2 relative shrink-0">
        <EmoticonPicker
          isOpen={isEmoticonOpen}
          onClose={() => setIsEmoticonOpen(false)}
          onSelect={(emo) => setInputText((prev) => prev + emo)}
          onSendSticker={(emoji) => dispatchMessage(emoji)}
        />

        <button
          type="button"
          onClick={() => setIsEmoticonOpen(!isEmoticonOpen)}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition shrink-0 cursor-pointer ${
            isEmoticonOpen
              ? 'bg-[#007aff]/12 text-[#007aff]'
              : 'text-[#8e8e93] hover:text-[#1c1c1e] hover:bg-[#f2f2f7]'
          }`}
          title="Stiker & Emoji Animasi"
        >
          <i className="fa-regular fa-face-smile text-lg"></i>
        </button>

        <div className="flex-1 min-w-0 flex items-center bg-white border border-[#d1d1d6] focus-within:border-[#007aff] rounded-full pl-3.5 pr-1.5 py-1 transition">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Pesan Publik..."
            className="flex-1 min-w-0 bg-transparent text-[14px] sm:text-xs text-[#1c1c1e] outline-none placeholder:text-[#8e8e93] py-1"
          />
          <button
            onClick={handleSend}
            disabled={!inputText.trim()}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition shrink-0 ${
              inputText.trim()
                ? 'bg-[#007aff] hover:bg-[#0066d6] text-white cursor-pointer'
                : 'bg-[#e5e5ea] text-white cursor-not-allowed'
            }`}
            title="Kirim Pesan"
          >
            <i className="fa-solid fa-arrow-up text-xs"></i>
          </button>
        </div>
      </div>
    </div>
  );
};
