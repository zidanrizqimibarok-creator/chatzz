import React, { useState } from 'react';

interface Props {
  isOpen: boolean;
  isSettingUp?: boolean;
  savedPasscode: string;
  onClose: () => void;
  onSuccess: (code?: string) => void;
}

export const PasscodeModal: React.FC<Props> = ({
  isOpen,
  isSettingUp = false,
  savedPasscode,
  onClose,
  onSuccess,
}) => {
  const [inputCode, setInputCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleDigit = (digit: string) => {
    if (inputCode.length < 4) {
      const next = inputCode + digit;
      setInputCode(next);
      setErrorMsg('');

      if (next.length === 4) {
        if (isSettingUp) {
          onSuccess(next);
          setInputCode('');
        } else {
          if (next === savedPasscode) {
            onSuccess();
            setInputCode('');
          } else {
            setErrorMsg('PIN Salah! Coba lagi.');
            setTimeout(() => setInputCode(''), 450);
          }
        }
      }
    }
  };

  const handleBackspace = () => {
    setInputCode(inputCode.slice(0, -1));
    setErrorMsg('');
  };

  return (
    <div className="fixed inset-0 bg-white/95 backdrop-blur-2xl z-[200] flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-xs p-6 text-[#1c1c1e] text-center flex flex-col items-center">
        <div className="w-12 h-12 rounded-full bg-[#007aff]/10 text-[#007aff] flex items-center justify-center text-lg mb-3">
          <i className="fa-solid fa-lock"></i>
        </div>

        <h3 className="font-bold text-base text-[#1c1c1e] mb-1">
          {isSettingUp ? 'Atur 4-Digit PIN' : 'Masukkan Kode Sandi'}
        </h3>
        <p className="text-xs text-[#8e8e93] mb-5">
          {isSettingUp
            ? 'Masukkan 4 angka untuk mengunci Lumo'
            : 'Masukkan 4-digit PIN untuk membuka'}
        </p>

        {/* 4 iOS Dots */}
        <div className="flex gap-4 mb-5">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`w-3.5 h-3.5 rounded-full border transition-all ${
                inputCode.length > idx
                  ? 'bg-[#007aff] border-[#007aff] scale-110'
                  : 'border-[#c7c7cc] bg-transparent'
              }`}
            />
          ))}
        </div>

        {errorMsg && (
          <div className="text-xs text-[#ff3b30] font-semibold mb-3">
            {errorMsg}
          </div>
        )}

        {/* iOS Circular Keypad */}
        <div className="grid grid-cols-3 gap-3.5 w-full max-w-[230px]">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              onClick={() => handleDigit(num)}
              className="w-16 h-16 rounded-full bg-[#f2f2f7] hover:bg-[#e5e5ea] active:bg-[#007aff] active:text-white text-[#1c1c1e] font-semibold text-xl transition mx-auto flex items-center justify-center"
            >
              {num}
            </button>
          ))}
          <button
            onClick={() => {
              if (isSettingUp) {
                onSuccess('');
                setInputCode('');
              } else {
                onClose();
              }
            }}
            className="w-16 h-16 rounded-full text-[#8e8e93] hover:text-[#1c1c1e] text-xs font-semibold mx-auto flex items-center justify-center"
          >
            {isSettingUp ? 'Hapus' : 'Batal'}
          </button>
          <button
            onClick={() => handleDigit('0')}
            className="w-16 h-16 rounded-full bg-[#f2f2f7] hover:bg-[#e5e5ea] active:bg-[#007aff] active:text-white text-[#1c1c1e] font-semibold text-xl transition mx-auto flex items-center justify-center"
          >
            0
          </button>
          <button
            onClick={handleBackspace}
            className="w-16 h-16 rounded-full text-[#3c3c43] hover:bg-[#f2f2f7] text-base mx-auto flex items-center justify-center transition"
          >
            <i className="fa-solid fa-delete-left"></i>
          </button>
        </div>
      </div>
    </div>
  );
};
