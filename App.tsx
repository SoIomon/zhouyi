import React, { useState } from 'react';
import { AppState, LineValue, HexagramData } from './types';
import { getHexagramData, hasMovingLines } from './services/iChingLogic';
import HexagramStage from './components/HexagramStage';
import ResultView from './components/ResultView';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.WELCOME);
  const [lines, setLines] = useState<LineValue[]>([]);
  const [originalHex, setOriginalHex] = useState<HexagramData | null>(null);
  const [transformedHex, setTransformedHex] = useState<HexagramData | undefined>(undefined);

  const startDivination = () => {
    setLines([]);
    setOriginalHex(null);
    setTransformedHex(undefined);
    setAppState(AppState.TOSSING);
  };

  const handleTossComplete = (completedLines: LineValue[]) => {
    setLines(completedLines);
    setAppState(AppState.ANALYZING);

    // Process Hexagrams
    const original = getHexagramData(completedLines, false);
    setOriginalHex(original);

    if (hasMovingLines(completedLines)) {
      const transformed = getHexagramData(completedLines, true);
      setTransformedHex(transformed);
    }

    // Simulate "Analysis" delay for dramatic effect
    setTimeout(() => {
      setAppState(AppState.RESULT);
    }, 2000);
  };

  const handleReset = () => {
    setAppState(AppState.WELCOME);
    setLines([]);
  };

  return (
    <div className="h-screen w-full flex flex-col relative selection:bg-cinnabar selection:text-white overflow-hidden">
      {/* Navigation / Header */}
      <header className="w-full py-3 px-6 flex justify-between items-center border-b border-wood/10 bg-[#f4f1ea]/90 backdrop-blur-sm shrink-0 z-50 shadow-sm">
        <div className="flex items-center gap-3 cursor-pointer" onClick={handleReset}>
          <div className="w-10 h-10 rounded-full border-2 border-ink-black bg-paper-beige flex items-center justify-center shadow-md">
             <span className="font-serif font-bold text-lg text-ink-black">易</span>
          </div>
          <h1 className="text-2xl font-serif font-bold tracking-widest text-ink-black">易经·智卜</h1>
        </div>
        <div className="text-xs text-wood/60 hidden sm:block font-serif tracking-wider border-l border-wood/20 pl-4 ml-4">
          AI 驱动 · 传统古法 · 深度解析
        </div>
      </header>

      {/* Main Content */}
      {/* Changed to overflow-hidden to ensure the main container doesn't grow beyond viewport */}
      <main className="flex-1 w-full relative overflow-hidden flex flex-col">
        <div className="h-full w-full max-w-5xl mx-auto px-4 py-4 flex flex-col">
          
          {/* WELCOME STATE */}
          {appState === AppState.WELCOME && (
            <div className="flex-1 flex flex-col items-center justify-center animate-fade-in overflow-y-auto">
              <div className="text-center max-w-lg">
                <div className="mb-10 relative inline-block group cursor-pointer" onClick={startDivination}>
                   <div className="w-40 h-40 rounded-full border-[6px] border-double border-wood/20 flex items-center justify-center mx-auto bg-paper-dark shadow-2xl transition-transform duration-700 group-hover:rotate-180">
                     <span className="text-7xl font-serif text-wood opacity-90 select-none">☯</span>
                   </div>
                   <div className="absolute inset-0 rounded-full border-2 border-wood/5 animate-ping opacity-20"></div>
                </div>
                <h2 className="text-4xl md:text-5xl font-serif font-bold text-ink-black mb-6 tracking-widest">周易占卜</h2>
                <p className="text-wood text-lg mb-10 leading-relaxed font-serif opacity-80">
                  观象玩占，探究天人感应。<br/>
                  静心凝神，默念心中所惑。
                </p>
                <button 
                  onClick={startDivination}
                  className="px-12 py-4 bg-ink-black text-[#f4f1ea] text-xl font-serif rounded-sm hover:bg-cinnabar transition-all duration-500 shadow-lg hover:shadow-cinnabar/30 tracking-[0.3em]"
                >
                  诚心起卦
                </button>
              </div>
            </div>
          )}

          {/* TOSSING STATE */}
          {appState === AppState.TOSSING && (
            <div className="flex-1 flex flex-col items-center justify-center animate-fade-in overflow-y-auto">
              <div className="w-full flex flex-col items-center">
                <div className="text-center mb-8 text-wood/80 font-serif text-lg bg-paper-beige/50 px-6 py-2 rounded-full border border-wood/10">
                  请默念您的问题，连续点击“摇卦”六次
                </div>
                <HexagramStage onComplete={handleTossComplete} />
              </div>
            </div>
          )}

          {/* ANALYZING STATE */}
          {appState === AppState.ANALYZING && (
            <div className="flex-1 flex flex-col items-center justify-center animate-fade-in">
              <div className="relative w-24 h-24 mb-8">
                 <div className="absolute inset-0 border-4 border-wood/20 rounded-full"></div>
                 <div className="absolute inset-0 border-4 border-t-cinnabar rounded-full animate-spin"></div>
                 <div className="absolute inset-0 flex items-center justify-center text-2xl font-serif">易</div>
              </div>
              <p className="text-2xl font-serif text-wood tracking-widest animate-pulse">推演卦象中...</p>
              <p className="text-sm text-wood/50 mt-4 font-serif">沟通天地 · 感应自然</p>
            </div>
          )}

          {/* RESULT STATE */}
          {/* Ensures ResultView gets the full remaining height */}
          {appState === AppState.RESULT && originalHex && (
            <div className="h-full w-full flex flex-col overflow-hidden">
              <ResultView 
                original={originalHex} 
                transformed={transformedHex} 
                lines={lines}
                onReset={handleReset}
              />
            </div>
          )}

        </div>
      </main>

      {/* Footer */}
      <footer className="shrink-0 py-3 text-center text-wood/30 text-xs font-serif border-t border-wood/5 bg-[#f4f1ea]">
        &copy; {new Date().getFullYear()} 易经·智卜 | Powered by Gemini 2.5 Flash | 仅供娱乐与哲学参考
      </footer>
    </div>
  );
};

export default App;