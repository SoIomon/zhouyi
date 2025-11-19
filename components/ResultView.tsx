import React, { useEffect, useState, useRef } from 'react';
import { HexagramData, LineValue, ChatMessage } from '../types';
import { streamHexagramInterpretation, streamChatResponse } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface ResultViewProps {
  original: HexagramData;
  transformed?: HexagramData;
  lines: LineValue[];
  onReset: () => void;
}

const ResultView: React.FC<ResultViewProps> = ({ original, transformed, lines, onReset }) => {
  const [userInput, setUserInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [initialInterpretationDone, setInitialInterpretationDone] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initial Interpretation
  useEffect(() => {
    if (!initialInterpretationDone) {
      const fetchData = async () => {
        setIsLoading(true);
        const systemMsg: ChatMessage = { role: 'model', content: '', timestamp: Date.now() };
        setMessages([systemMsg]);

        const prompt = `
          角色：你是一位精通《周易》的资深大师，学识渊博，语气平和、睿智、富有哲理。
          任务：为求测者解读卦象。
          
          卦象信息：
          本卦：${original.name} (${original.nature})
          变卦：${transformed ? `${transformed.name} (${transformed.nature})` : '无 (静卦)'}
          
          请按以下结构进行解读（请使用中文）：
          1. **卦辞精解**：简明扼要地解释本卦的卦辞含义。
          2. **爻辞分析**：如果有变爻，重点解读变爻的爻辞；若无变爻，解读本卦卦辞。
          3. **运势指引**：根据卦象，结合现代生活场景，给出事业、生活或心境上的具体建议。
          
          注意：保持传统文化的优美感，同时确保现代人易于理解。不要过于迷信，要注重哲学启示。
        `;

        await streamHexagramInterpretation(
          lines,
          original,
          transformed,
          prompt,
          (text) => {
             setMessages(prev => {
                const newHistory = [...prev];
                newHistory[0].content += text; 
                return newHistory;
             });
          }
        );
        
        setIsLoading(false);
        setInitialInterpretationDone(true);
      };
      
      fetchData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); 

  const handleSendMessage = async () => {
    if (!userInput.trim() || isLoading) return;

    const newMsg: ChatMessage = { role: 'user', content: userInput, timestamp: Date.now() };
    setMessages(prev => [...prev, newMsg]);
    setUserInput('');
    setIsLoading(true);

    const context = `当前卦象：本卦【${original.name}】，变卦【${transformed ? transformed.name : '无'}】。`;
    
    const responseMsg: ChatMessage = { role: 'model', content: '', timestamp: Date.now() };
    setMessages(prev => [...prev, responseMsg]);

    await streamChatResponse(
      messages.concat(newMsg), 
      userInput, 
      context,
      (chunk) => {
        setMessages(prev => {
          const updated = [...prev];
          const last = updated[updated.length - 1];
          last.content += chunk;
          return updated;
        });
      }
    );

    setIsLoading(false);
  };

  // Render visual hexagram mini-view
  const renderMiniHex = (hex: HexagramData, title: string) => (
    <div className="flex flex-col items-center p-3 lg:p-4 bg-paper-beige border border-wood/20 rounded-lg shadow-sm w-1/2 min-w-[130px]">
      <h3 className="text-wood text-xs lg:text-sm mb-1 lg:mb-2 uppercase tracking-widest opacity-70 font-serif">{title}</h3>
      <div className="text-2xl lg:text-4xl mb-1 lg:mb-2 font-bold text-ink-black font-serif">{hex.name}</div>
      <div className="text-xs lg:text-sm text-wood mb-2 italic font-serif">{hex.pinyin} · {hex.nature}</div>
      <div className="flex flex-col-reverse gap-1 w-16 lg:w-20">
        {hex.symbol.split('').map((bit, i) => (
          <div key={i} className="flex justify-between h-1.5 lg:h-2.5">
             {bit === '1' ? (
               <div className="w-full bg-ink-black rounded-sm"></div>
             ) : (
               <>
                <div className="w-[45%] bg-ink-black rounded-sm"></div>
                <div className="w-[45%] bg-ink-black rounded-sm"></div>
               </>
             )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full animate-fade-in overflow-hidden">
      
      {/* Header Results - Fixed height area */}
      <div className="shrink-0 flex gap-4 mb-4 w-full justify-center px-2">
        {renderMiniHex(original, "本卦")}
        {transformed ? renderMiniHex(transformed, "变卦") : (
             <div className="flex flex-col items-center justify-center p-3 border border-wood/10 border-dashed rounded-lg w-1/2 min-w-[130px] text-wood/40 font-serif">
               <span className="mb-2 text-2xl">☯</span>
               无变爻 · 静卦
             </div>
        )}
      </div>

      {/* Chat Area - Takes remaining space */}
      <div className="flex-1 bg-white/60 rounded-xl border border-wood/10 shadow-inner overflow-hidden flex flex-col relative min-h-0">
        
        {/* Messages List - Scrollable */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-6 custom-scrollbar">
           {messages.map((msg, idx) => (
             <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
               <div 
                 className={`
                   max-w-[85%] lg:max-w-[75%] p-3 lg:p-4 rounded-2xl text-sm lg:text-base leading-relaxed shadow-sm font-serif
                   ${msg.role === 'user' 
                     ? 'bg-wood text-paper-beige rounded-tr-sm' 
                     : 'bg-paper-beige text-ink-black border border-wood/10 rounded-tl-sm'}
                 `}
               >
                 <ReactMarkdown>{msg.content}</ReactMarkdown>
               </div>
             </div>
           ))}
           {isLoading && (
             <div className="flex justify-start">
               <div className="bg-paper-beige p-4 rounded-2xl rounded-tl-sm text-wood/50 text-sm flex items-center gap-2">
                 <span className="font-serif text-xs">大师推演中</span>
                 <div className="w-1.5 h-1.5 bg-wood/40 rounded-full animate-bounce"></div>
                 <div className="w-1.5 h-1.5 bg-wood/40 rounded-full animate-bounce delay-75"></div>
                 <div className="w-1.5 h-1.5 bg-wood/40 rounded-full animate-bounce delay-150"></div>
               </div>
             </div>
           )}
           <div ref={messagesEndRef} />
        </div>

        {/* Input Area - Fixed height */}
        <div className="shrink-0 p-3 lg:p-4 bg-white border-t border-wood/10">
          <div className="flex gap-3">
             <input
               type="text"
               value={userInput}
               onChange={(e) => setUserInput(e.target.value)}
               onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
               placeholder="请在此输入您的疑问，或继续追问..."
               className="flex-1 bg-paper-beige/30 border border-wood/20 rounded-sm px-4 py-3 focus:outline-none focus:border-cinnabar transition-colors font-serif text-ink-black placeholder-wood/40"
             />
             <button 
               onClick={handleSendMessage}
               disabled={isLoading || !userInput.trim()}
               className="bg-cinnabar text-paper-beige px-6 lg:px-8 py-2 rounded-sm hover:bg-red-900 disabled:opacity-50 transition-colors font-bold font-serif tracking-widest shadow-md whitespace-nowrap"
             >
               问道
             </button>
          </div>
        </div>
      </div>

      <div className="shrink-0 mt-4 text-center">
        <button onClick={onReset} className="px-6 py-2 text-wood/60 text-sm hover:text-cinnabar hover:bg-wood/5 rounded transition-colors font-serif flex items-center gap-2 mx-auto">
          <span>↺</span> 结束问答，重新起卦
        </button>
      </div>

    </div>
  );
};

export default ResultView;