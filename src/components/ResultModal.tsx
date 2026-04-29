import { motion, AnimatePresence } from 'motion/react';
import { X, Trophy, AlertCircle, Calendar, Hash } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useEffect } from 'react';
import { PrizeInfo, PrizeType } from '../lib/lottery';
import { formatCurrency } from '../lib/utils';

interface ResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: PrizeInfo | null;
  invoiceNumber?: string;
  date?: string;
}

export default function ResultModal({ isOpen, onClose, result, invoiceNumber, date }: ResultModalProps) {
  const isWinning = result && result.type !== PrizeType.NONE;

  useEffect(() => {
    if (isOpen && isWinning) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FFD700', '#FFA500', '#FF4500', '#FF0000']
      });
    }
  }, [isOpen, isWinning]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ y: '100%', scale: 0.95 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: '100%', scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-full max-w-lg bg-white rounded-t-[32px] sm:rounded-[32px] overflow-hidden shadow-2xl"
          >
            {/* 裝飾頂部 */}
            <div className={`h-24 flex items-center justify-center ${isWinning ? 'bg-yellow-400' : 'bg-gray-100'}`}>
              {isWinning ? (
                <Trophy className="w-12 h-12 text-yellow-800 animate-bounce" />
              ) : (
                <AlertCircle className="w-12 h-12 text-gray-400" />
              )}
            </div>

            <div className="p-8 text-center">
              <h2 className={`text-3xl font-black mb-2 ${isWinning ? 'text-yellow-600' : 'text-gray-900'}`}>
                {isWinning ? '恭喜！中獎了' : '可惜，未中獎'}
              </h2>
              
              <div className="flex flex-col items-center space-y-4 my-6">
                <div className="text-5xl font-extrabold tracking-tighter text-gray-900">
                  {isWinning ? formatCurrency(result.amount) : '加油！'}
                </div>
                <p className="text-gray-500 font-medium">
                  {result?.description}
                </p>
              </div>

              {(invoiceNumber || date) && (
                <div className="bg-gray-50 rounded-2xl p-4 flex justify-around items-center mb-8">
                  {invoiceNumber && (
                    <div className="flex flex-col items-center">
                      <span className="text-[10px] uppercase tracking-widest text-gray-400 font-bold mb-1">號碼</span>
                      <div className="flex items-center space-x-1 font-mono font-bold text-gray-700">
                        <Hash className="w-3 h-3" />
                        <span>{invoiceNumber}</span>
                      </div>
                    </div>
                  )}
                  {date && (
                    <div className="flex flex-col items-center">
                      <span className="text-[10px] uppercase tracking-widest text-gray-400 font-bold mb-1">月份</span>
                      <div className="flex items-center space-x-1 font-bold text-gray-700">
                        <Calendar className="w-3 h-3" />
                        <span>{date}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <button
                onClick={onClose}
                className={`w-full py-5 rounded-2xl text-lg font-bold transition-all active:scale-95 shadow-xl ${
                  isWinning 
                    ? 'bg-yellow-400 text-yellow-900 hover:bg-yellow-500' 
                    : 'bg-gray-900 text-white hover:bg-gray-800'
                }`}
              >
                我知道了
              </button>
            </div>

            <button 
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/40 border border-white/20 text-gray-500 sm:text-gray-900"
            >
              <X className="w-5 h-5" />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
