import React, { useState, useEffect, useCallback } from 'react';
import Coin from './Coin';
import { LineValue } from '../types';

interface HexagramStageProps {
  onComplete: (lines: LineValue[]) => void;
}

const HexagramStage: React.FC<HexagramStageProps> = ({ onComplete }) => {
  const [lines, setLines] = useState<LineValue[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);
  // Current toss result for display during animation frame
  // coins: true = Yang/Manchu(3), false = Yin/Chinese(2)
  const [currentToss, setCurrentToss] = useState<{coins: boolean[], sum: LineValue} | null>(null);
  const [showTossResult, setShowTossResult] = useState(false);

  const handleToss = useCallback(() => {
    if (isAnimating || lines.length >= 6) return;

    setIsAnimating(true);
    setShowTossResult(false);

    // Logic: true = 3 (Manchu/Yang/Back), false = 2 (Chinese/Yin/Front)
    // Probability 50/50 for each coin side
    const c1 = Math.random() > 0.5; 
    const c2 = Math.random() > 0.5;
    const c3 = Math.random() > 0.5;
    
    const sum = ((c1 ? 3 : 2) + (c2 ? 3 : 2) + (c3 ? 3 : 2)) as LineValue;

    // Wait for animation to finish
    setTimeout(() => {
      setCurrentToss({ coins: [c1, c2, c3], sum });
      setShowTossResult(true);
      
      // Add line to state
      setLines(prev => [...prev, sum]);
      setIsAnimating(false);
    }, 1300); // Animation duration matches CSS slightly padded

  }, [isAnimating, lines]);

  useEffect(() => {
    if (lines.length === 6 && !isAnimating) {
      setTimeout(() => {
        onComplete(lines);
      }, 1200);
    }
  }, [lines, isAnimating, onComplete]);

  // Render a single line bar
  const renderLine = (val: LineValue, index: number) => {
    const isYang = val === 7 || val === 9;
    const isMoving = val === 6 || val === 9;
    const label = isMoving ? (isYang ? "老阳 (九) · 变" : "老阴 (六) · 变") : (isYang ? "少阳 (七)" : "少阴 (八)");
    const colorClass = isMoving ? "bg-cinnabar" : "bg-ink-black";

    return (
      <div key={index} className="flex items-center justify-center w-full h-12 my-1 animate-fade-in relative group">
         <div className="absolute -left-32 text-sm text-wood font-serif opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap flex items-center h-full">
           <span className="bg-paper-beige px-2 py-1 rounded shadow-sm border border-wood/10">{label}</span>
         </div>
         
         {/* Line Graphic */}
         <div className="w-64 lg:w-80 h-full flex justify-between relative cursor-pointer items-center">
            {isYang ? (
              // Yang Line (Solid)
              <div className={`w-full h-5 lg:h-6 ${colorClass} rounded-sm relative flex justify-center items-center shadow-sm transition-colors`}>
                 {isMoving && <div className="w-3 h-3 rounded-full border-2 border-paper-beige bg-white/40 animate-pulse"></div>}
              </div>
            ) : (
              // Yin Line (Broken)
              <>
                <div className={`w-[42%] h-5 lg:h-6 ${colorClass} rounded-sm shadow-sm transition-colors`}></div>
                {isMoving && <div className="absolute inset-0 flex items-center justify-center text-cinnabar font-bold text-xl">×</div>}
                <div className={`w-[42%] h-5 lg:h-6 ${colorClass} rounded-sm shadow-sm transition-colors`}></div>
              </>
            )}
         </div>
         
         <div className="absolute -right-16 text-xs text-wood/70 font-serif font-bold">
           {index === 0 ? '初爻' : index === 5 ? '上爻' : `第${"二三四五"[index-1]}爻`}
         </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center w-full max-w-3xl mx-auto p-2 lg:p-4">
      
      {/* The Hexagram Building Area */}
      <div className="flex flex-col-reverse mb-8 p-8 bg-paper-dark/30 rounded-xl border border-wood/20 min-h-[380px] justify-start w-full items-center shadow-[inset_0_2px_12px_rgba(0,0,0,0.05)]">
        {lines.map((val, idx) => renderLine(val, idx))}
        {lines.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-wood/40 italic mt-12 opacity-60">
            <div className="w-24 h-24 border-4 border-dashed border-wood/20 rounded-full flex items-center justify-center mb-4">
               <span className="text-5xl">☯</span>
            </div>
            <span className="font-serif text-lg">虚位以待 · 诚心起卦</span>
          </div>
        )}
      </div>

      {/* Coin Animation Stage */}
      <div className="relative h-40 w-full flex justify-center items-center gap-6 lg:gap-12 mb-8 perspective-800">
        {/* Coin 1 */}
        <div className="flex flex-col items-center gap-2">
          <Coin 
            isHeads={showTossResult && currentToss ? currentToss.coins[0] : true} 
            animate={isAnimating} 
            delay={0} 
          />
        </div>
        {/* Coin 2 */}
        <div className="flex flex-col items-center gap-2">
          <Coin 
            isHeads={showTossResult && currentToss ? currentToss.coins[1] : true} 
            animate={isAnimating} 
            delay={150} 
          />
        </div>
        {/* Coin 3 */}
        <div className="flex flex-col items-center gap-2">
          <Coin 
            isHeads={showTossResult && currentToss ? currentToss.coins[2] : true} 
            animate={isAnimating} 
            delay={300} 
          />
        </div>
      </div>

      {/* Current Toss Result Text */}
      <div className="h-12 text-cinnabar font-bold text-2xl font-serif mb-6 flex items-center justify-center w-full">
        {showTossResult && currentToss && !isAnimating && (
           <div className="animate-fade-in flex flex-col items-center">
             <span>
               {currentToss.sum === 6 && "老阴 (变爻) —— 阴极阳生"}
               {currentToss.sum === 7 && "少阳 (不变) —— 阳气初生"}
               {currentToss.sum === 8 && "少阴 (不变) —— 阴气凝聚"}
               {currentToss.sum === 9 && "老阳 (变爻) —— 阳极阴生"}
             </span>
             <span className="text-sm text-wood/60 font-normal mt-1">
               ( {currentToss.coins.filter(c => c).length} 背 · {currentToss.coins.filter(c => !c).length} 字 )
             </span>
           </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex gap-6">
        <button 
          onClick={handleToss} 
          disabled={isAnimating || lines.length >= 6}
          className={`
            relative overflow-hidden px-12 py-4 rounded-sm text-xl font-serif tracking-[0.2em] transition-all transform duration-300 border-2
            ${isAnimating || lines.length >= 6 
              ? 'bg-gray-200 border-gray-300 text-gray-400 cursor-not-allowed' 
              : 'bg-cinnabar border-cinnabar text-paper-beige hover:bg-[#8a2a2a] hover:scale-105 shadow-xl shadow-red-900/20'
            }
          `}
        >
          <span className="relative z-10">
            {lines.length === 0 ? "起 卦" : lines.length >= 6 ? "卦 成" : "摇 卦"}
          </span>
        </button>
        
        <button
          onClick={() => setLines([])}
          className="px-8 py-4 rounded-sm text-wood border-2 border-wood/20 hover:bg-wood/5 hover:border-wood/40 transition-all font-serif tracking-widest"
          disabled={isAnimating}
        >
          重置
        </button>
      </div>
      
      <div className="mt-6 text-wood/40 text-sm font-serif">
        已完成 {lines.length} / 6 爻
      </div>
    </div>
  );
};

export default HexagramStage;