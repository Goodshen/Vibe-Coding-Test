import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Delete, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface ManualInputProps {
  onCheck: (digits: string) => void;
}

export default function ManualInput({ onCheck }: ManualInputProps) {
  const [digits, setDigits] = useState('');

  const handlePress = (num: string) => {
    if (digits.length < 3) {
      const next = digits + num;
      setDigits(next);
      if (next.length === 3) {
        // 自動送出或由使用者點擊完成？為了速度，我們這裡先讓使用者看清楚
      }
    }
  };

  const handleClear = () => {
    setDigits('');
  };

  const handleBackspace = () => {
    setDigits(prev => prev.slice(0, -1));
  };

  return (
    <div className="flex flex-col items-center w-full max-w-sm mx-auto space-y-8 p-4">
      <div className="flex justify-center space-x-4 h-24 items-center">
        {[0, 1, 2].map((i) => (
          <div 
            key={i} 
            className={cn(
              "w-16 h-20 rounded-2xl flex items-center justify-center text-4xl font-bold transition-all duration-300",
              digits[i] ? "bg-white text-gray-900 shadow-xl scale-110" : "bg-gray-100 text-gray-300 ring-1 ring-inset ring-gray-200"
            )}
          >
            {digits[i] || '•'}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4 w-full">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <NumberButton key={n} value={n.toString()} onClick={handlePress} />
        ))}
        <button 
          onClick={handleClear}
          className="h-16 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-500 font-medium active:scale-95 transition-transform"
        >
          重填
        </button>
        <NumberButton value="0" onClick={handlePress} />
        <button 
          onClick={handleBackspace}
          className="h-16 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-500 active:scale-95 transition-transform"
        >
          <Delete className="w-6 h-6" />
        </button>
      </div>

      <button
        disabled={digits.length !== 3}
        onClick={() => onCheck(digits)}
        className={cn(
          "w-full py-5 rounded-2xl flex items-center justify-center space-x-2 text-lg font-semibold transition-all duration-300 shadow-lg",
          digits.length === 3 
            ? "bg-blue-600 text-white hover:bg-blue-700 active:scale-95" 
            : "bg-gray-200 text-gray-400 cursor-not-allowed"
        )}
      >
        <CheckCircle2 className="w-5 h-5" />
        <span>立即對獎</span>
      </button>
    </div>
  );
}

function NumberButton({ value, onClick }: { value: string, onClick: (v: string) => void, key?: string | number }) {
  return (
    <button 
      onClick={() => onClick(value)}
      className="h-16 rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 flex items-center justify-center text-2xl font-semibold text-gray-800 hover:bg-gray-50 active:scale-90 transition-all active:bg-blue-50 active:ring-blue-200"
    >
      {value}
    </button>
  );
}
