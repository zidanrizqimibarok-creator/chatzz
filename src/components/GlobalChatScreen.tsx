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
    text: 'Selamat datang di Ruang Publik Lumo! 👋 Bertukar ID di sini untuk memulai obrolan pribadi atau kirim stiker emoji animasi.',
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
    <div className="absolute inset-0 bg-slate-50 flex flex-col z-20 select-none animate-fade-in">
      {/* Simplified Header */}
      <div className="h-14 bg-slate-950 text-white px-4 flex items-center justify-between border-b border-slate-800 shrink-0">
        <div className="flex items-center space-x-3 min-w-0">
          <button
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-full hover:bg-slate-800 flex items-center justify-center transition"
            title="Kembali"
          >
            <i className="fa-solid fa-arrow-left text-sm"></i>
          </button>
          <div className="min-w-0">
            <h3 className="font-bold text-sm leading-tight truncate">Ruang Publik Lumo</h3>
            <p className="text-[11px] text-slate-400 truncate">Terhubung dengan semua pengguna</p>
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
              className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold"
            >
              Hapus
            </button>
            <button
              onClick={() => setConfirmClear(false)}
              className="px-2 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold"
            >
              Batal
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmClear(true)}
            className="min-w-[40px] min-h-[40px] rounded-full hover:bg-slate-800 flex items-center justify-center text-slate-300 hover:text-white transition"
            title="Bersihkan Riwayat"
          >
            <i className="fa-solid fa-broom text-xs"></i>
          </button>
        )}
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m) => {
          const isMe = m.senderPin === myPin;
          const stickerInfo = parseEmojiSticker(m.text);

          return (
            <div
              key={m.id}
              className={`flex items-start gap-2.5 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div
                onClick={() => handleCopyPin(m.senderPin)}
                className="w-9 h-9 rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-xs cursor-pointer hover:ring-2 hover:ring-sky-500 transition shrink-0"
                title={`Salin ID: ${m.senderPin}`}
              >
                {m.senderName.charAt(0).toUpperCase()}
              </div>

              <div className={`max-w-[80%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                <div className="flex items-center gap-1.5 mb-1 px-1">
                  <span className="text-xs font-bold text-slate-800">
                    {isMe ? 'Anda' : m.senderName}
                  </span>
                  <button
                    onClick={() => handleCopyPin(m.senderPin)}
                    className="text-[10px] font-mono text-slate-400 hover:text-sky-600 flex items-center gap-0.5"
                    title="Salin ID"
                  >
                    <span>({m.senderPin})</span>
                    {copiedPin === m.senderPin ? (
                      <span className="text-emerald-600 font-bold ml-1">Tersalin</span>
                    ) : (
                      <i className="fa-regular fa-copy text-[9px]"></i>
                    )}
                  </button>
                  {!isMe && onSelectDirectPin && (
                    <button
                      onClick={() => onSelectDirectPin(m.senderPin)}
                      className="text-[10px] text-sky-600 font-semibold hover:underline ml-1"
                    >
                      Chat
                    </button>
                  )}
                </div>

                {stickerInfo.isSticker ? (
                  <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    <EmojiSticker emojis={stickerInfo.emojis} align={isMe ? 'right' : 'left'} />
                    <span className="text-[10px] text-slate-400 px-1 mt-0.5">{m.time}</span>
                  </div>
                ) : (
                  <div
                    className={`p-3 rounded-2xl text-xs shadow-xs break-words ${
                      isMe
                        ? 'bg-sky-600 text-white rounded-tr-xs'
                        : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs'
                    }`}
                  >
                    <p className="leading-relaxed">{m.text}</p>
                    <div
                      className={`text-[10px] mt-1 text-right font-sans ${
                        isMe ? 'text-sky-100' : 'text-slate-400'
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

      {/* Input Bar with Sticker Support */}
      <div className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2 relative shrink-0">
        <EmoticonPicker
          isOpen={isEmoticonOpen}
          onClose={() => setIsEmoticonOpen(false)}
          onSelect={(emo) => setInputText((prev) => prev + emo)}
          onSendSticker={(emoji) => dispatchMessage(emoji)}
        />

        <button
          type="button"
          onClick={() => setIsEmoticonOpen(!isEmoticonOpen)}
          className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center transition shrink-0 ${
            isEmoticonOpen
              ? 'bg-sky-50 text-sky-600'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
          }`}
          title="Stiker & Emoji Animasi"
        >
          <i className="fa-regular fa-face-smile text-base"></i>
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ketik pesan publik atau emoji stiker..."
          className="flex-1 bg-slate-100 px-4 py-2.5 rounded-full text-xs text-slate-800 outline-none border border-transparent focus:border-sky-500 font-sans transition"
        />
        <button
          onClick={handleSend}
          disabled={!inputText.trim()}
          className={`min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center transition ${
            inputText.trim()
              ? 'bg-sky-600 hover:bg-sky-700 text-white'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
          title="Kirim Pesan"
        >
          <i className="fa-solid fa-paper-plane text-xs"></i>
        </button>
      </div>
    </div>
  );
};
