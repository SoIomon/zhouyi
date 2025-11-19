import React from 'react';

interface CoinProps {
  isHeads: boolean; // true = Yang (3) = Manchu (Back); false = Yin (2) = Chinese (Front)
  animate: boolean;
  delay: number;
}

const Coin: React.FC<CoinProps> = ({ isHeads, animate, delay }) => {
  // Visual Mapping:
  // Value 3 (Yang) -> "Heads" in logic -> Show Manchu Face (Back) -> Rotate 180deg
  // Value 2 (Yin)  -> "Tails" in logic -> Show Chinese Face (Front) -> Rotate 0deg (or 360)
  
  // We want the final state to match isHeads.
  // If isHeads is true, we want to see the Back (Manchu). 
  // The Back face is CSS transformed by rotateY(180deg).
  // So to show Back, the container must be at 180deg (relative to start) so Back is facing camera?
  // Actually:
  // Front face is at 0deg. Back face is at 180deg.
  // If we rotate container 0deg, we see Front.
  // If we rotate container 180deg, we see Back.
  
  const finalRotation = isHeads ? 180 : 0;
  // To ensure it spins a lot, the animation handles the spinning. 
  // The static transform is for the resting state.

  return (
    <div 
      className={`relative w-24 h-24 lg:w-32 lg:h-32 preserve-3d ${animate ? 'animate-spin-coin' : ''}`}
      style={{ 
        animationDelay: `${delay}ms`,
        transform: !animate ? `rotateY(${finalRotation}deg)` : undefined 
      }}
    >
      {/* Front Face (Yin/Value 2) - Chinese Characters "Qian Long Tong Bao" */}
      {/* Standard Reading: Top -> Bottom -> Right -> Left */}
      <div className="absolute inset-0 w-full h-full rounded-full bg-gradient-to-br from-bronze-light via-bronze to-bronze-dark shadow-xl flex items-center justify-center border-[6px] border-bronze-dark backface-hidden z-10">
        {/* Metallic Shine Overlay */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-white/30 to-transparent pointer-events-none"></div>
        
        {/* Inner Circle Area */}
        <div className="w-[78%] h-[78%] rounded-full border border-[#5c4033]/30 flex items-center justify-center relative shadow-inner bg-[#d4af37]">
          
          {/* Square Hole */}
          <div className="w-[34%] h-[34%] bg-[#2a1d18] border border-[#4a3228] shadow-[inset_0_1px_4px_rgba(0,0,0,0.8)] flex items-center justify-center overflow-hidden z-20">
             <div className="w-full h-full opacity-30 bg-black"></div>
          </div>
          
          {/* Chinese Characters - Engraved/Embossed Look */}
          {/* Top: Qian */}
          <span className="absolute top-[2%] text-[#4a3228] font-serif font-bold text-2xl lg:text-3xl drop-shadow-[1px_1px_0px_rgba(255,255,255,0.3)]">乾</span>
          {/* Bottom: Long */}
          <span className="absolute bottom-[2%] text-[#4a3228] font-serif font-bold text-2xl lg:text-3xl drop-shadow-[1px_1px_0px_rgba(255,255,255,0.3)]">隆</span>
          {/* Right: Tong */}
          <span className="absolute right-[2%] text-[#4a3228] font-serif font-bold text-2xl lg:text-3xl drop-shadow-[1px_1px_0px_rgba(255,255,255,0.3)]">通</span>
          {/* Left: Bao */}
          <span className="absolute left-[2%] text-[#4a3228] font-serif font-bold text-2xl lg:text-3xl drop-shadow-[1px_1px_0px_rgba(255,255,255,0.3)]">寶</span>
        </div>
      </div>

      {/* Back Face (Yang/Value 3) - Manchu Script "Boo Ciowan" */}
      <div className="absolute inset-0 w-full h-full rounded-full bg-gradient-to-br from-bronze-light via-bronze to-bronze-dark shadow-xl flex items-center justify-center border-[6px] border-bronze-dark coin-back">
        {/* Metallic Shine Overlay */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-white/30 to-transparent pointer-events-none"></div>

        <div className="w-[78%] h-[78%] rounded-full border border-[#5c4033]/30 flex items-center justify-center relative shadow-inner bg-[#d4af37]">
           {/* Square Hole */}
           <div className="w-[34%] h-[34%] bg-[#2a1d18] border border-[#4a3228] shadow-[inset_0_1px_4px_rgba(0,0,0,0.8)] flex items-center justify-center overflow-hidden z-20"></div>
           
           {/* Manchu Script */}
           {/* Left: Boo (Treasure) */}
           {/* Manchu is written vertically. Noto Sans Mongolian handles this but we can also just position glyphs. */}
           {/* Rotated 90deg to align correctly for standard coin display */}
           <div className="absolute left-5 lg:left-6 text-[#4a3228] font-manchu text-xl lg:text-2xl opacity-90 drop-shadow-[1px_1px_0px_rgba(255,255,255,0.3)]" style={{writingMode: 'vertical-lr'}}>ᠪᠣᠣ</div>
           
           {/* Right: Ciowan (Mint - Board of Revenue) */}
           <div className="absolute right-5 lg:right-6 text-[#4a3228] font-manchu text-xl lg:text-2xl opacity-90 drop-shadow-[1px_1px_0px_rgba(255,255,255,0.3)]" style={{writingMode: 'vertical-lr'}}>ᠴᡳᠣᠸᠠᠨ</div>
        </div>
      </div>
    </div>
  );
};

export default Coin;