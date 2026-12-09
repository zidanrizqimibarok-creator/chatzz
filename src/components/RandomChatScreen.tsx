import React, { useState, useEffect, useRef } from 'react';
import { Contact, RandomChatMessage } from '../types';
import { EmoticonPicker } from './EmoticonPicker';
import { EmojiSticker } from './EmojiSticker';
import { parseEmojiSticker } from '../utils/emojiSticker';

interface Props {
  myPin: string;
  myName: string;
  onClose: () => void;
  onAddContactFromRandom: (contact: Contact) => void;
  onShowToast: (title: string, body: string) => void;
}

const BOT_PERSONAS = [
  {
    name: 'Salsa',
    city: 'Jakarta',
    alias: 'Anonim #5029',
    pin: 'LV-5029-JKT1',
    greetings: ['Halo! Salam kenal yaa 👋', 'Lagi santai nih, kamu lagi ngapain?'],
  },
  {
    name: 'Rian',
    city: 'Bandung',
    alias: 'Anonim #3182',
    pin: 'LV-3182-BDG2',
    greetings: ['Hai hai! Dari kota mana nih?', 'Salam kenal ya, asik ngobrol di Lumo 🚀'],
  },
  {
    name: 'Dina',
    city: 'Surabaya',
    alias: 'Anonim #8841',
    pin: 'LV-8841-SBY3',
    greetings: ['Halo kak! Boleh tambah teman kalo nyambung ngobrolnya ✨'],
  },
  {
    name: 'Dimas',
    city: 'Jogja',
    alias: 'Anonim #4290',
    pin: 'LV-4290-JOG4',
    greetings: ['Yo halo! Salam kenal dari Jogja! ☕'],
  },
];

export const RandomChatScreen: React.FC<Props> = ({
  myPin,
  onClose,
  onAddContactFromRandom,
  onShowToast,
}) => {
  const [matchState, setMatchState] = useState<'searching' | 'connected'>('searching');
  const [currentPartner, setCurrentPartner] = useState<{
    alias: string;
    pin: string;
    realName: string;
    city: string;
    isBot?: boolean;
  } | null>(null);

  const [messages, setMessages] = useState<RandomChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isEmoticonOpen, setIsEmoticonOpen] = useState(false);

  const [hasSentFriendRequest, setHasSentFriendRequest] = useState(false);
  const [hasReceivedFriendRequest, setHasReceivedFriendRequest] = useState(false);
  const [isFriendshipEstablished, setIsFriendshipEstablished] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    startSearch();
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, []);

  const startSearch = () => {
    setMatchState('searching');
    setCurrentPartner(null);
    setMessages([]);
    setHasSentFriendRequest(false);
    setHasReceivedFriendRequest(false);
    setIsFriendshipEstablished(false);

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    searchTimeoutRef.current = setTimeout(() => {
      const persona = BOT_PERSONAS[Math.floor(Math.random() * BOT_PERSONAS.length)];
      setCurrentPartner({
        alias: persona.alias,
        pin: persona.pin,
        realName: persona.name,
        city: persona.city,
        isBot: true,
      });
      setMatchState('connected');

      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setMessages([
        {
          id: `sys_${Date.now()}`,
          senderPin: 'SYSTEM',
          senderAlias: 'Sistem',
          text: `Terhubung dengan ${persona.alias}. Identitas Anda tersembunyi hingga saling berteman.`,
          time: timeStr,
          timestamp: Date.now(),
          isSystem: true,
        },
      ]);

      setTimeout(() => {
        const greet = persona.greetings[Math.floor(Math.random() * persona.greetings.length)];
        setMessages((prev) => [
          ...prev,
          {
            id: `bot_${Date.now()}`,
            senderPin: persona.pin,
            senderAlias: persona.alias,
            text: greet,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            timestamp: Date.now(),
          },
        ]);
      }, 1000);
    }, 1800);
  };

  const handleSkip = () => {
    onShowToast('Mencari Baru', 'Menghubungkan ke teman anonim berikutnya...');
    startSearch();
  };

  const dispatchMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || !currentPartner) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: RandomChatMessage = {
      id: `rc_${Date.now()}`,
      senderPin: myPin,
      senderAlias: 'Anda',
      text: trimmed,
      time: timeStr,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');

    if (currentPartner.isBot && !isFriendshipEstablished) {
      setTimeout(() => {
        const replies = [
          'Wah seru juga yaa! 😊',
          'Haha bener banget!',
          'Keren sih, Lumo simpel dan nyaman dipake!',
          'Asik ngobrol sama kamu, yuk tambah teman!',
          '👍',
        ];
        const replyText = replies[Math.floor(Math.random() * replies.length)];
        setMessages((prev) => [
          ...prev,
          {
            id: `bot_reply_${Date.now()}`,
            senderPin: currentPartner.pin,
            senderAlias: currentPartner.alias,
            text: replyText,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            timestamp: Date.now(),
          },
        ]);

        if (!hasSentFriendRequest && Math.random() > 0.4) {
          setTimeout(() => {
            setHasReceivedFriendRequest(true);
          }, 1200);
        }
      }, 1200);
    }
  };

  const handleSendMessage = () => {
    dispatchMessage(inputText);
  };

  const handleSendFriendRequest = () => {
    if (!currentPartner || hasSentFriendRequest || isFriendshipEstablished) return;

    setHasSentFriendRequest(true);
    onShowToast('Permintaan Dikirim', `Permintaan berteman dikirim ke ${currentPartner.alias}.`);

    if (currentPartner.isBot) {
      setTimeout(() => {
        establishFriendship();
      }, 1400);
    }
  };

  const establishFriendship = () => {
    if (!currentPartner) return;

    setIsFriendshipEstablished(true);
    setHasSentFriendRequest(true);
    setHasReceivedFriendRequest(false);

    const newContact: Contact = {
      pin: currentPartner.pin,
      name: currentPartner.realName,
      customNickname: `${currentPartner.realName} (Random)`,
      lastActivity: Date.now(),
      isOnline: true,
    };

    onAddContactFromRandom(newContact);
    onShowToast(
      'Berteman!',
      `${currentPartner.realName} (${currentPartner.pin}) ditambahkan ke kontak.`
    );

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) => [
      ...prev,
      {
        id: `sys_friend_${Date.now()}`,
        senderPin: 'SYSTEM',
        senderAlias: 'Sistem',
        text: `Resmi berteman! ID ${currentPartner.pin} (${currentPartner.realName}) telah disimpan ke kontak Anda.`,
        time: timeStr,
        timestamp: Date.now(),
        isSystem: true,
      },
    ]);
  };

  return (
    <div className="absolute inset-0 bg-white z-30 flex flex-col select-none text-[#1c1c1e] animate-fade-in">
      {/* Frosted iOS Top Bar */}
      <div className="h-14 bg-white/90 backdrop-blur-xl border-b border-black/[0.08] px-2.5 sm:px-3.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onClose}
            className="min-h-[40px] px-2 rounded-full hover:bg-[#f2f2f7] text-[#007aff] flex items-center gap-1 transition cursor-pointer"
            title="Kembali"
          >
            <i className="fa-solid fa-chevron-left text-sm"></i>
          </button>

          {matchState === 'connected' && currentPartner ? (
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#f2f2f7] flex items-center justify-center text-[#007aff] text-xs shrink-0">
                <i className="fa-solid fa-user-secret text-sm"></i>
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-[13px] text-[#1c1c1e] truncate leading-tight">
                  {isFriendshipEstablished
                    ? `${currentPartner.realName} (${currentPartner.pin})`
                    : currentPartner.alias}
                </h3>
                <p className="text-[11px] text-[#8e8e93]">
                  {isFriendshipEstablished ? 'Kontak Disimpan' : 'Obrolan Anonim'}
                </p>
              </div>
            </div>
          ) : (
            <div>
              <h3 className="font-semibold text-[13px] text-[#1c1c1e]">Teman Random</h3>
              <p className="text-[11px] text-[#007aff]">Mencari pasangan obrolan...</p>
            </div>
          )}
        </div>

        {matchState === 'connected' && (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleSkip}
              className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[#1c1c1e] text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <i className="fa-solid fa-forward-step text-[#8e8e93] text-xs"></i>
              <span>Lewati</span>
            </button>

            <button
              onClick={handleSendFriendRequest}
              disabled={hasSentFriendRequest || isFriendshipEstablished}
              className={`min-h-[36px] px-3 py-1.5 rounded-full text-xs font-semibold transition flex items-center gap-1.5 whitespace-nowrap ${
                isFriendshipEstablished
                  ? 'bg-[#34c759] text-white cursor-default'
                  : hasSentFriendRequest
                  ? 'bg-[#f2f2f7] text-[#8e8e93] cursor-not-allowed'
                  : 'bg-[#007aff] hover:bg-[#0066d6] text-white cursor-pointer'
              }`}
            >
              <i
                className={`fa-solid ${
                  isFriendshipEstablished
                    ? 'fa-check'
                    : hasSentFriendRequest
                    ? 'fa-clock'
                    : 'fa-user-plus'
                } text-xs`}
              ></i>
              <span>
                {isFriendshipEstablished
                  ? 'Berteman'
                  : hasSentFriendRequest
                  ? 'Menunggu'
                  : 'Tambah'}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Main Body */}
      {matchState === 'searching' ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none bg-white">
          <div className="w-16 h-16 rounded-full bg-[#007aff]/10 flex items-center justify-center mb-4">
            <i className="fa-solid fa-shuffle text-xl text-[#007aff] animate-spin"></i>
          </div>

          <h3 className="text-base font-bold text-[#1c1c1e] mb-1">Mencari Teman Random...</h3>
          <p className="text-xs text-[#8e8e93] max-w-xs mb-6 leading-relaxed">
            Menghubungkan Anda dengan pengguna acak. Identitas Anda tetap anonim sampai berteman.
          </p>

          <button
            onClick={onClose}
            className="min-h-[42px] px-6 py-2 rounded-full bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[#1c1c1e] text-xs font-semibold transition cursor-pointer"
          >
            Batal
          </button>
        </div>
      ) : (
        <div className="flex-1 flex flex-col bg-white overflow-hidden">
          {hasReceivedFriendRequest && !isFriendshipEstablished && (
            <div className="bg-[#f2f2f7] border-b border-black/[0.06] px-4 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-[#007aff] flex items-center justify-center text-white text-xs shrink-0">
                  <i className="fa-solid fa-handshake"></i>
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#1c1c1e] truncate">
                    {currentPartner?.alias} mengajak berteman
                  </div>
                  <div className="text-[11px] text-[#8e8e93] truncate">
                    Simpan ke daftar obrolan?
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={establishFriendship}
                  className="px-3 py-1.5 bg-[#34c759] text-white rounded-full text-xs font-semibold transition"
                >
                  Terima
                </button>
                <button
                  onClick={() => setHasReceivedFriendRequest(false)}
                  className="px-3 py-1.5 bg-white text-[#8e8e93] rounded-full text-xs font-semibold transition"
                >
                  Nanti
                </button>
              </div>
            </div>
          )}

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-2.5">
            {messages.map((m) => {
              if (m.isSystem) {
                return (
                  <div key={m.id} className="flex justify-center my-2">
                    <div className="bg-[#f2f2f7] text-[#8e8e93] text-[11px] px-3.5 py-1.5 rounded-full max-w-sm text-center">
                      {m.text}
                    </div>
                  </div>
                );
              }

              const isMe = m.senderPin === myPin;
              const stickerInfo = parseEmojiSticker(m.text);

              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  {stickerInfo.isSticker ? (
                    <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                      <EmojiSticker emojis={stickerInfo.emojis} align={isMe ? 'right' : 'left'} />
                      <span className="text-[10px] text-[#8e8e93] px-1 mt-0.5">{m.time}</span>
                    </div>
                  ) : (
                    <div
                      className={`px-3.5 py-2 text-[14px] sm:text-[13.5px] max-w-[80%] break-words ${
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
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* iMessage Pill Input */}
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
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="iMessage Anonim..."
                className="flex-1 min-w-0 bg-transparent text-[14px] sm:text-xs text-[#1c1c1e] outline-none placeholder:text-[#8e8e93] py-1"
              />
              <button
                onClick={handleSendMessage}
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
      )}
    </div>
  );
};
