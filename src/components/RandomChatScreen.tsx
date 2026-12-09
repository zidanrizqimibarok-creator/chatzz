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
          text: `Terhubung dengan ${persona.alias}. Obrolan bersifat anonim sampai kalian sepakat berteman.`,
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
    }, 2200);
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
          'Keren sih, Lumo simpel dan enak dipake!',
          'Asik juga ngobrol sama kamu, yuk tambah teman!',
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
      }, 1300);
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
      }, 1500);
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
    <div className="absolute inset-0 bg-slate-950 z-30 flex flex-col select-none text-white animate-fade-in">
      {/* Top Bar */}
      <div className="h-14 bg-slate-900 border-b border-slate-800 px-3 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2.5 min-w-0">
          <button
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-full hover:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center transition"
            title="Kembali"
          >
            <i className="fa-solid fa-arrow-left text-sm"></i>
          </button>

          {matchState === 'connected' && currentPartner ? (
            <div className="flex items-center space-x-2 min-w-0">
              <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs shrink-0">
                <i className="fa-solid fa-user-secret text-sm text-sky-400"></i>
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-xs text-white truncate leading-tight">
                  {isFriendshipEstablished
                    ? `${currentPartner.realName} (${currentPartner.pin})`
                    : currentPartner.alias}
                </h3>
                <p className="text-[10px] text-slate-400">
                  {isFriendshipEstablished ? 'Kontak Disimpan' : 'Obrolan Anonim'}
                </p>
              </div>
            </div>
          ) : (
            <div>
              <h3 className="font-bold text-xs text-white">Teman Random Lumo</h3>
              <p className="text-[10px] text-sky-400">Mencari pasangan obrolan...</p>
            </div>
          )}
        </div>

        {matchState === 'connected' && (
          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={handleSkip}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <i className="fa-solid fa-forward-step text-amber-400 text-xs"></i>
              <span>Lewati</span>
            </button>

            <button
              onClick={handleSendFriendRequest}
              disabled={hasSentFriendRequest || isFriendshipEstablished}
              className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                isFriendshipEstablished
                  ? 'bg-emerald-600 text-white cursor-default'
                  : hasSentFriendRequest
                  ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                  : 'bg-sky-600 hover:bg-sky-500 text-white cursor-pointer'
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
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none bg-slate-950">
          <div className="w-20 h-20 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center mb-5 shadow-lg">
            <i className="fa-solid fa-shuffle text-2xl text-sky-400 animate-spin"></i>
          </div>

          <h3 className="text-base font-bold text-white mb-1">Mencari Teman Random...</h3>
          <p className="text-xs text-slate-400 max-w-xs mb-6 leading-relaxed">
            Menghubungkan Anda dengan pengguna lain secara acak. ID Lumo Anda tetap rahasia hingga berteman.
          </p>

          <button
            onClick={onClose}
            className="min-h-[40px] px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
          >
            Batal & Kembali
          </button>
        </div>
      ) : (
        <div className="flex-1 flex flex-col bg-slate-950 overflow-hidden">
          {hasReceivedFriendRequest && !isFriendshipEstablished && (
            <div className="bg-slate-900 border-b border-slate-800 p-3 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-full bg-sky-600 flex items-center justify-center text-white text-xs">
                  <i className="fa-solid fa-handshake"></i>
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    {currentPartner?.alias} mengajak berteman
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Simpan kontak ke daftar obrolan Anda?
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={establishFriendship}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition"
                >
                  Terima
                </button>
                <button
                  onClick={() => setHasReceivedFriendRequest(false)}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs transition"
                >
                  Nanti
                </button>
              </div>
            </div>
          )}

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m) => {
              if (m.isSystem) {
                return (
                  <div key={m.id} className="flex justify-center my-2">
                    <div className="bg-slate-900 border border-slate-800 text-slate-300 text-[11px] px-3.5 py-1.5 rounded-xl max-w-sm text-center leading-normal">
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
                  <span className="text-[10px] text-slate-400 mb-0.5 px-1">
                    {isMe ? 'Anda' : m.senderAlias}
                  </span>

                  {stickerInfo.isSticker ? (
                    <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                      <EmojiSticker emojis={stickerInfo.emojis} align={isMe ? 'right' : 'left'} />
                      <span className="text-[10px] text-slate-500 px-1 mt-0.5">{m.time}</span>
                    </div>
                  ) : (
                    <div
                      className={`p-3 rounded-2xl text-xs max-w-[80%] break-words ${
                        isMe
                          ? 'bg-sky-600 text-white rounded-tr-xs'
                          : 'bg-slate-900 text-slate-100 border border-slate-800 rounded-tl-xs'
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
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar with Sticker Support */}
          <div className="p-2.5 bg-slate-900 border-t border-slate-800 flex items-center gap-2 relative shrink-0">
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
                  ? 'bg-slate-800 text-sky-400'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              title="Stiker & Emoji Animasi"
            >
              <i className="fa-regular fa-face-smile text-base"></i>
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Ketik pesan atau emoji stiker..."
              className="flex-1 bg-slate-800 text-white px-4 py-2.5 rounded-full text-xs outline-none border border-transparent focus:border-sky-500 font-sans transition placeholder:text-slate-500"
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputText.trim()}
              className={`min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center transition ${
                inputText.trim()
                  ? 'bg-sky-600 hover:bg-sky-500 text-white'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
              title="Kirim Pesan"
            >
              <i className="fa-solid fa-paper-plane text-xs"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
