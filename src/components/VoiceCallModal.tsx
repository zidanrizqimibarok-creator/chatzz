import React from 'react';

interface Props {
  isOpen: boolean;
  isIncoming: boolean;
  callerTitle: string;
  callerSubtitle: string;
  callSeconds: number;
  isMuted: boolean;
  isSpeakerOn: boolean;
  remoteAudioRef: React.RefObject<HTMLAudioElement>;
  onAccept: () => void;
  onReject: () => void;
  onEndCall: () => void;
  onToggleMute: () => void;
  onToggleSpeaker: () => void;
}

export const VoiceCallModal: React.FC<Props> = ({
  isOpen,
  isIncoming,
  callerTitle,
  callerSubtitle,
  callSeconds,
  isMuted,
  isSpeakerOn,
  remoteAudioRef,
  onAccept,
  onReject,
  onEndCall,
  onToggleMute,
  onToggleSpeaker,
}) => {
  if (!isOpen) return null;

  const m = Math.floor(callSeconds / 60)
    .toString()
    .padStart(2, '0');
  const s = (callSeconds % 60).toString().padStart(2, '0');
  const timerStr = `${m}:${s}`;

  return (
    <div className="ios-backdrop">
      <div className="ios-sheet p-6 text-center flex flex-col items-center justify-between h-[430px]">
        <div className="w-full flex justify-between items-center text-[#8e8e93] text-xs">
          <span className="font-medium">Audio Lumo</span>
          <span className="font-mono font-semibold text-[#007aff]">{timerStr}</span>
        </div>

        <div className="flex flex-col items-center space-y-3 my-auto">
          <div className="w-24 h-24 rounded-full bg-[#007aff]/12 text-[#007aff] flex items-center justify-center text-3xl">
            <i className="fa-solid fa-user"></i>
          </div>
          <h3 className="font-bold text-lg text-[#1c1c1e]">{callerTitle}</h3>
          <p className="text-xs text-[#8e8e93] font-mono">{callerSubtitle}</p>
        </div>

        <audio ref={remoteAudioRef} autoPlay />

        <div className="w-full">
          {isIncoming ? (
            <div className="flex gap-3 w-full">
              <button onClick={onReject} className="flex-1 ios-btn-danger rounded-full">
                Tolak
              </button>
              <button
                onClick={onAccept}
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-full bg-[#34c759] hover:bg-[#2eb350] text-white text-xs font-semibold transition"
              >
                Terima
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-around w-full px-4">
              <button
                onClick={onToggleMute}
                className={`w-12 h-12 rounded-full flex items-center justify-center text-sm transition ${
                  isMuted
                    ? 'bg-[#ff3b30] text-white'
                    : 'bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[#1c1c1e]'
                }`}
                title={isMuted ? 'Unmute Mic' : 'Mute Mic'}
              >
                <i className={`fa-solid ${isMuted ? 'fa-microphone-slash' : 'fa-microphone'}`}></i>
              </button>
              <button
                onClick={onToggleSpeaker}
                className={`w-12 h-12 rounded-full flex items-center justify-center text-sm transition ${
                  isSpeakerOn
                    ? 'bg-[#007aff] text-white'
                    : 'bg-[#f2f2f7] hover:bg-[#e5e5ea] text-[#1c1c1e]'
                }`}
                title="Toggle Speaker"
              >
                <i className="fa-solid fa-volume-high"></i>
              </button>
              <button
                onClick={onEndCall}
                className="w-14 h-14 rounded-full bg-[#ff3b30] hover:bg-[#e0352b] flex items-center justify-center text-white text-lg transition"
                title="Matikan Telepon"
              >
                <i className="fa-solid fa-phone-slash"></i>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
