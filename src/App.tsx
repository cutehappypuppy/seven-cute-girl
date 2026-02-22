/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Suit, Rank, CardData, GameStatus, GameState } from './types';
import { Card } from './components/Card';
import { SuitPicker } from './components/SuitPicker';
import { Trophy, RotateCcw, Info, User, Cpu } from 'lucide-react';

const INITIAL_CARDS_COUNT = 7;

const createDeck = (): CardData[] => {
  const deck: CardData[] = [];
  const suits = [Suit.HEARTS, Suit.DIAMONDS, Suit.CLUBS, Suit.SPADES];
  const ranks = Object.values(Rank);

  for (const suit of suits) {
    for (const rank of ranks) {
      deck.push({
        id: `${rank}-${suit}`,
        suit,
        rank,
      });
    }
  }
  return shuffle(deck);
};

const shuffle = (array: CardData[]): CardData[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>({
    deck: [],
    discardPile: [],
    playerHand: [],
    aiHand: [],
    currentSuit: null,
    status: 'DEALING',
    winner: null,
  });

  const [showSuitPicker, setShowSuitPicker] = useState(false);
  const [pendingCard, setPendingCard] = useState<CardData | null>(null);
  const [message, setMessage] = useState<string>("正在发牌...");

  const initGame = useCallback(() => {
    const fullDeck = createDeck();
    const playerHand = fullDeck.splice(0, INITIAL_CARDS_COUNT);
    const aiHand = fullDeck.splice(0, INITIAL_CARDS_COUNT);
    
    // Ensure first discard is not a 7
    let firstDiscardIndex = 0;
    while (fullDeck[firstDiscardIndex].rank === Rank.SEVEN) {
      firstDiscardIndex++;
    }
    const discardPile = [fullDeck.splice(firstDiscardIndex, 1)[0]];

    setGameState({
      deck: fullDeck,
      discardPile,
      playerHand,
      aiHand,
      currentSuit: discardPile[0].suit,
      status: 'PLAYER_TURN',
      winner: null,
    });
    setMessage("轮到你了！匹配花色或点数。");
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  const isPlayable = (card: CardData) => {
    if (gameState.status !== 'PLAYER_TURN') return false;
    const topCard = gameState.discardPile[gameState.discardPile.length - 1];
    
    // Wild 7
    if (card.rank === Rank.SEVEN) return true;
    
    // Match rank or current suit (which might be changed by a 7)
    return card.rank === topCard.rank || card.suit === gameState.currentSuit;
  };

  const playCard = (card: CardData, isPlayer: boolean) => {
    if (card.rank === Rank.SEVEN && isPlayer) {
      setPendingCard(card);
      setShowSuitPicker(true);
      return;
    }

    executePlay(card, isPlayer, card.suit);
  };

  const executePlay = (card: CardData, isPlayer: boolean, chosenSuit: Suit) => {
    setGameState(prev => {
      const handKey = isPlayer ? 'playerHand' : 'aiHand';
      const newHand = prev[handKey].filter(c => c.id !== card.id);
      const newDiscardPile = [...prev.discardPile, card];
      
      const nextStatus: GameStatus = newHand.length === 0 
        ? 'GAME_OVER' 
        : (isPlayer ? 'AI_TURN' : 'PLAYER_TURN');

      return {
        ...prev,
        [handKey]: newHand,
        discardPile: newDiscardPile,
        currentSuit: chosenSuit,
        status: nextStatus,
        winner: newHand.length === 0 ? (isPlayer ? 'PLAYER' : 'AI') : null,
      };
    });

    if (isPlayer) {
      setMessage(card.rank === Rank.SEVEN ? `你打出了 7 并选择了 ${chosenSuit}！` : "AI 正在思考...");
    } else {
      setMessage(card.rank === Rank.SEVEN ? `AI 打出了 7 并选择了 ${chosenSuit}！` : "轮到你了！");
    }
  };

  const drawCard = (isPlayer: boolean) => {
    if (gameState.deck.length === 0) {
      setMessage("牌堆已空！跳过回合。");
      setGameState(prev => ({
        ...prev,
        status: isPlayer ? 'AI_TURN' : 'PLAYER_TURN'
      }));
      return;
    }

    setGameState(prev => {
      const newDeck = [...prev.deck];
      const drawnCard = newDeck.pop()!;
      const handKey = isPlayer ? 'playerHand' : 'aiHand';
      
      return {
        ...prev,
        deck: newDeck,
        [handKey]: [...prev[handKey], drawnCard],
        status: isPlayer ? 'AI_TURN' : 'PLAYER_TURN'
      };
    });

    setMessage(isPlayer ? "你摸了一张牌。" : "AI 摸了一张牌。");
  };

  // AI Logic
  useEffect(() => {
    if (gameState.status === 'AI_TURN' && !gameState.winner) {
      const timer = setTimeout(() => {
        const topCard = gameState.discardPile[gameState.discardPile.length - 1];
        const playableCards = gameState.aiHand.filter(card => 
          card.rank === Rank.SEVEN || 
          card.rank === topCard.rank || 
          card.suit === gameState.currentSuit
        );

        if (playableCards.length > 0) {
          // AI Strategy: Play a 7 if it has one, otherwise play a random playable card
          const sevens = playableCards.filter(c => c.rank === Rank.SEVEN);
          const cardToPlay = sevens.length > 0 ? sevens[0] : playableCards[Math.floor(Math.random() * playableCards.length)];
          
          if (cardToPlay.rank === Rank.SEVEN) {
            // AI chooses suit it has most of
            const suitCounts: Record<string, number> = {
              [Suit.HEARTS]: 0, [Suit.DIAMONDS]: 0, [Suit.CLUBS]: 0, [Suit.SPADES]: 0
            };
            gameState.aiHand.forEach(c => { if(c.id !== cardToPlay.id) suitCounts[c.suit]++ });
            const bestSuit = Object.entries(suitCounts).reduce((a, b) => b[1] > a[1] ? b : a)[0] as Suit;
            executePlay(cardToPlay, false, bestSuit);
          } else {
            executePlay(cardToPlay, false, cardToPlay.suit);
          }
        } else {
          drawCard(false);
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [gameState.status, gameState.discardPile, gameState.aiHand, gameState.currentSuit, gameState.winner]);

  const handleSuitSelect = (suit: Suit) => {
    if (pendingCard) {
      executePlay(pendingCard, true, suit);
      setPendingCard(null);
      setShowSuitPicker(false);
    }
  };

  const topDiscard = gameState.discardPile[gameState.discardPile.length - 1];

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-start p-4 sm:p-6 overflow-hidden font-sans">
      <div className="atmosphere" />

      {/* Header */}
      <header className="w-full max-w-5xl flex justify-between items-center z-10 mb-4 sm:mb-8">
        <div className="flex flex-col">
          <h1 className="text-3xl sm:text-4xl font-serif italic font-bold text-white tracking-tighter">
            陪七舞女的夜
          </h1>
          <p className="text-xs uppercase tracking-[0.3em] text-orange-500 font-bold opacity-80">
            Night of the Dancing Sevens
          </p>
        </div>
        
        <div className="flex gap-4">
          <button 
            onClick={initGame}
            className="p-3 rounded-full glass-surface hover:bg-white/10 transition-colors text-white"
            title="重新开始"
          >
            <RotateCcw size={20} />
          </button>
          <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full glass-surface text-white/60 text-sm">
            <Info size={16} />
            <span>匹配花色或点数。7 是万用牌！</span>
          </div>
        </div>
      </header>

      {/* Main Game Area */}
      <main className="flex-1 w-full max-w-6xl flex flex-col items-center justify-center gap-4 sm:gap-8 z-10 -mt-4 sm:-mt-8">
        
        {/* AI Hand */}
        <div className="w-full flex flex-col items-center gap-2">
          <div className="flex items-center gap-2 text-white/40 text-xs uppercase tracking-widest font-bold">
            <Cpu size={14} />
            <span>对手 ({gameState.aiHand.length})</span>
          </div>
          <div className="flex -space-x-12 sm:-space-x-16 hover:-space-x-8 transition-all duration-500">
            {gameState.aiHand.map((card, index) => (
              <Card 
                key={card.id} 
                card={card} 
                isFaceUp={false} 
                className="scale-75 sm:scale-85 origin-bottom"
                style={{ zIndex: index }}
              />
            ))}
          </div>
        </div>

        {/* Center Area: Deck & Discard */}
        <div className="flex items-center gap-6 sm:gap-12">
          {/* Draw Pile */}
          <div className="flex flex-col items-center gap-2">
            <div 
              onClick={() => gameState.status === 'PLAYER_TURN' && drawCard(true)}
              className={`
                relative group cursor-pointer
                ${gameState.status !== 'PLAYER_TURN' ? 'opacity-50 pointer-events-none' : ''}
              `}
            >
              <div className="absolute inset-0 bg-emerald-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <Card 
                card={{ id: 'back', suit: Suit.SPADES, rank: Rank.ACE }} 
                isFaceUp={false} 
                className="border-2 border-white/10 scale-90 sm:scale-100"
              />
              <div className="absolute -bottom-2 -right-2 bg-zinc-900 text-white text-[10px] font-bold px-2 py-1 rounded-md border border-white/10">
                {gameState.deck.length}
              </div>
            </div>
            <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">摸牌</span>
          </div>

          {/* Discard Pile */}
          <div className="flex flex-col items-center gap-2">
            <div className="relative">
              <AnimatePresence mode="popLayout">
                {gameState.discardPile.slice(-1).map((card) => (
                  <Card 
                    key={card.id} 
                    card={card} 
                    className="card-shadow scale-90 sm:scale-100"
                  />
                ))}
              </AnimatePresence>
              
              {/* Current Suit Indicator (if changed by 7) */}
              {gameState.currentSuit !== topDiscard?.suit && (
                <div className="absolute -top-4 -right-4 w-10 h-10 rounded-full bg-white shadow-xl flex items-center justify-center text-2xl border-2 border-orange-500 animate-pulse">
                   {gameState.currentSuit === Suit.HEARTS && '♥'}
                   {gameState.currentSuit === Suit.DIAMONDS && '♦'}
                   {gameState.currentSuit === Suit.CLUBS && '♣'}
                   {gameState.currentSuit === Suit.SPADES && '♠'}
                </div>
              )}
            </div>
            <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">弃牌</span>
          </div>
        </div>

        {/* Player Hand */}
        <div className="w-full flex flex-col items-center gap-2">
          <div className="flex items-center gap-2 text-white/40 text-xs uppercase tracking-widest font-bold">
            <User size={14} />
            <span>你的手牌 ({gameState.playerHand.length})</span>
          </div>
          <div className="flex flex-wrap justify-center -space-x-8 sm:-space-x-12 pb-4">
            {gameState.playerHand.map((card, index) => (
              <Card 
                key={card.id} 
                card={card} 
                isPlayable={isPlayable(card)}
                onClick={() => playCard(card, true)}
                className="hover:z-50 scale-90 sm:scale-100"
                style={{ zIndex: index }}
              />
            ))}
          </div>
        </div>
      </main>

      {/* Footer / Status Bar */}
      <footer className="w-full max-w-5xl flex justify-center z-10 mt-2">
        <div className="px-6 py-3 rounded-full glass-surface border border-white/5 flex items-center gap-4">
          <div className={`w-2 h-2 rounded-full ${gameState.status === 'PLAYER_TURN' ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-600'}`} />
          <p className="text-sm sm:text-base font-medium text-white/80 tracking-wide">
            {message}
          </p>
        </div>
      </footer>

      {/* Modals */}
      <AnimatePresence>
        {showSuitPicker && (
          <SuitPicker onSelect={handleSuitSelect} />
        )}

        {gameState.winner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-zinc-100 p-12 rounded-[3rem] shadow-2xl text-center max-w-md w-full"
            >
              <div className="flex justify-center mb-6">
                <div className="w-24 h-24 rounded-full bg-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/40">
                  <Trophy size={48} />
                </div>
              </div>
              <h2 className="text-4xl font-serif italic font-bold text-zinc-900 mb-2">
                {gameState.winner === 'PLAYER' ? '胜利！' : '失败'}
              </h2>
              <p className="text-zinc-500 mb-8 font-medium">
                {gameState.winner === 'PLAYER' 
                  ? '你清空了手牌，赢得了今晚。' 
                  : 'AI 这次更快。再试一次？'}
              </p>
              <button
                onClick={initGame}
                className="w-full py-4 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all shadow-xl flex items-center justify-center gap-2"
              >
                <RotateCcw size={20} />
                再来一局
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
