import React from 'react';
import { motion } from 'motion/react';
import { Suit } from '../types';

interface SuitPickerProps {
  onSelect: (suit: Suit) => void;
}

export const SuitPicker: React.FC<SuitPickerProps> = ({ onSelect }) => {
  const suits = [
    { type: Suit.HEARTS, symbol: '♥', color: 'text-red-500', label: '红心' },
    { type: Suit.DIAMONDS, symbol: '♦', color: 'text-red-500', label: '方块' },
    { type: Suit.CLUBS, symbol: '♣', color: 'text-zinc-900', label: '梅花' },
    { type: Suit.SPADES, symbol: '♠', color: 'text-zinc-900', label: '黑桃' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
    >
      <div className="bg-zinc-100 p-8 rounded-3xl shadow-2xl max-w-md w-full mx-4">
        <h2 className="text-zinc-900 font-serif text-2xl mb-6 text-center italic">选择一个新花色</h2>
        <div className="grid grid-cols-2 gap-4">
          {suits.map((suit) => (
            <button
              key={suit.type}
              onClick={() => onSelect(suit.type)}
              className={`
                h-24 flex flex-col items-center justify-center rounded-2xl bg-white 
                hover:bg-zinc-50 transition-colors border border-zinc-200 shadow-sm
                ${suit.color}
              `}
            >
              <span className="text-4xl mb-1">{suit.symbol}</span>
              <span className="text-xs uppercase tracking-widest font-bold opacity-60">{suit.label}</span>
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
