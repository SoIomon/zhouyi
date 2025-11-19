import React, { useState } from 'react';
import { AppState, LineValue, HexagramData } from './types';
import { getHexagramData, hasMovingLines } from './services/iChingLogic';
import HexagramStage from './components/HexagramStage';
import ResultView from './components/ResultView';
import { WECHAT_PAY_QR_BASE64 } from './assets';

// 基础路径，通常为根目录
const QR_BASE_PATH = "qr.png";

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.WELCOME);
  const [lines, setLines] = useState<LineValue[]>([]);
  const [originalHex, setOriginalHex] = useState<HexagramData | null>(null);
  const [transformedHex, setTransformedHex] = useState<HexagramData | undefined>(undefined);
  const [showPayment, setShowPayment] = useState(false);
  const [qrLoadError, setQrLoadError] = useState(false);
  const [qrTimestamp, setQrTimestamp] = useState(Date.now());

  const startDivination = () => {
    setLines([]);
    setOriginalHex(null);
    setTransformedHex(undefined);
    setAppState(AppState.TOSSING);
    
    // Open Payment Modal
    setShowPayment(true);
    setQrLoadError(false); 
    setQrTimestamp(Date.now()); // Force refresh image to avoid cache issues
  };

  const handleRetryQr = () => {
    setQrLoadError(false);
    setQrTimestamp(Date.now());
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

  // Determine QR Source: Base64 takes priority, then file path
  const qrSource = WECHAT_PAY_QR_BASE64 || `${QR_BASE_PATH}?t=${qrTimestamp}`;

  return (
    <div className="h-screen w-full flex flex-col relative selection:bg-cinnabar selection:text-white overflow-hidden">
      {/* Navigation / Header */}
      <header className="w-full py-3 px-6 flex justify-between items-center border-b border-wood/10 bg-[#f4f1ea]/90 backdrop-blur-sm shrink-0 z-40 shadow-sm">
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

      {/* Payment Modal */}
      {showPayment && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in font-sans">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-[300px] overflow-hidden relative flex flex-col items-center">
            {/* Header */}
            <div className="bg-[#09bb07] w-full py-3 text-center shadow-sm">
              <h3 className="text-white font-medium text-base tracking-wide">推荐使用微信支付</h3>
            </div>
            
            <div className="p-6 pb-4 flex flex-col items-center w-full bg-white">
              {/* Price */}
              <div className="text-3xl font-bold text-ink-black mb-5 font-sans tracking-tighter flex items-end gap-1">
                <span className="text-xl font-bold mb-1">¥</span>0.99
              </div>
              
              {/* QR Code Area */}
              <div className="w-44 h-44 bg-white mb-3 flex items-center justify-center relative border border-gray-100 rounded-sm overflow-hidden">
                 {!qrLoadError ? (
                   <img 
                     key={qrTimestamp}
                     src={qrSource}
                     alt="微信支付二维码" 
                     className="w-full h-full object-contain"
                     onError={() => setQrLoadError(true)}
                   />
                 ) : (
                   <div className="flex flex-col items-center justify-center h-full text-xs text-gray-400 bg-gray-50 p-2 text-center w-full">
                     <p className="text-red-400 font-bold mb-1">图片加载失败</p>
                     {WECHAT_PAY_QR_BASE64 ? (
                        <p>Base64 数据似乎有误</p>
                     ) : (
                        <p>未找到 qr.png 且 assets.ts 为空</p>
                     )}
                     <button 
                       onClick={handleRetryQr}
                       className="mt-2 text-blue-500 underline hover:text-blue-700"
                     >
                       重试
                     </button>
                   </div>
                 )}
              </div>
              
              {/* Name */}
              <div className="text-ink-black font-medium mb-6 text-sm tracking-wider">钱梦想(*晖)</div>
              
              {/* Footer Logo */}
              <div className="flex items-center gap-1.5 text-xs text-[#09bb07] font-bold mb-6">
                 <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M20.7 2H3.3C2.6 2 2 2.6 2 3.3v17.4c0 .7.6 1.3 1.3 1.3h17.4c.7 0 1.3-.6 1.3-1.3V3.3c0-.7-.6-1.3-1.3-1.3zM12 16.5c-2.5 0-4.5-2-4.5-4.5s2-4.5 4.5-4.5 4.5 2 4.5 4.5-2 4.5-4.5 4.5zm5.5-7c-.8 0-1.5-.7-1.5-1.5s.7-1.5 1.5-1.5 1.5.7 1.5 1.5-.7 1.5-1.5 1.5z"/></svg>
                 微信支付
              </div>
              
              {/* Close/Skip Button */}
              <button 
                onClick={() => setShowPayment(false)}
                className="w-full py-2.5 border border-gray-200 text-gray-500 rounded hover:bg-gray-50 hover:text-gray-700 transition-colors text-sm"
              >
                关闭 / 跳过
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="shrink-0 py-3 text-center text-wood/30 text-xs font-serif border-t border-wood/5 bg-[#f4f1ea]">
        &copy; {new Date().getFullYear()} 易经·智卜 | Powered by Gemini 2.5 Flash | 仅供娱乐与哲学参考
      </footer>
    </div>
  );
};

export default App;