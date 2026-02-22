import React from 'react';
import { motion } from 'motion/react';
import { Suit, Rank, CardData } from '../types';

interface CardProps {
  card: CardData;
  isFaceUp?: boolean;
  onClick?: () => void;
  isPlayable?: boolean;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ 
  card, 
  isFaceUp = true, 
  onClick, 
  isPlayable = false,
  className = ""
}) => {
  const getSuitSymbol = (suit: Suit) => {
    switch (suit) {
      case Suit.HEARTS: return '♥';
      case Suit.DIAMONDS: return '♦';
      case Suit.CLUBS: return '♣';
      case Suit.SPADES: return '♠';
    }
  };

  const getSuitColor = (suit: Suit) => {
    return (suit === Suit.HEARTS || suit === Suit.DIAMONDS) ? 'text-red-500' : 'text-zinc-900';
  };

  return (
    <motion.div
      layoutId={card.id}
      whileHover={isPlayable ? { y: -20, scale: 1.05 } : {}}
      whileTap={isPlayable ? { scale: 0.95 } : {}}
      onClick={isPlayable ? onClick : undefined}
      className={`
        relative w-24 h-36 sm:w-32 sm:h-48 rounded-xl cursor-pointer transition-all duration-300
        ${isFaceUp ? 'bg-white' : 'bg-zinc-800 border-2 border-zinc-700'}
        ${isPlayable ? 'ring-4 ring-emerald-500/50 shadow-lg shadow-emerald-500/20' : 'shadow-md'}
        ${className}
      `}
    >
      {isFaceUp ? (
        <div className={`flex flex-col h-full p-2 sm:p-3 ${getSuitColor(card.suit)}`}>
          <div className="flex justify-between items-start">
            <span className="text-lg sm:text-2xl font-bold leading-none">{card.rank}</span>
            <span className="text-lg sm:text-2xl leading-none">{getSuitSymbol(card.suit)}</span>
          </div>
          
          <div className="flex-1 flex items-center justify-center text-4xl sm:text-6xl">
            {getSuitSymbol(card.suit)}
          </div>
          
          <div className="flex justify-between items-end rotate-180">
            <span className="text-lg sm:text-2xl font-bold leading-none">{card.rank}</span>
            <span className="text-lg sm:text-2xl leading-none">{getSuitSymbol(card.suit)}</span>
          </div>
        </div>
      ) : (
        <div className="w-full h-full flex items-center justify-center p-2">
          <div className="w-full h-full border-2 border-zinc-700 rounded-lg flex items-center justify-center overflow-hidden">
             <div className="w-full h-full opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
             <span className="absolute text-zinc-600 font-serif italic text-xl">海瑟</span>
          </div>
        </div>
      )}
    </motion.div>
  );
};
