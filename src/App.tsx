import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, Sparkles, RefreshCw } from 'lucide-react';
import { getLotInterpretation } from './services/gemini';
import { LotResult, PoeResult } from './types';
import { JiaoBlock } from './components/JiaoBlock';

type Step = 'home' | 'shake' | 'poe' | 'loading' | 'result';

export default function App() {
  const [step, setStep] = useState<Step>('home');
  const [question, setQuestion] = useState('');
  const [lotNumber, setLotNumber] = useState<number | null>(null);
  const [poeResult, setPoeResult] = useState<PoeResult | null>(null);
  const [tumbling, setTumbling] = useState(false);
  const [resultData, setResultData] = useState<LotResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Shake the cylinder and draw a lot
  useEffect(() => {
    if (step === 'shake') {
      const timer = setTimeout(() => {
        // Mazu's Sixty Jiazi Lots (1-60)
        const drawnNumber = Math.floor(Math.random() * 60) + 1;
        setLotNumber(drawnNumber);
        setStep('poe');
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [step]);

  const handleThrowBlocks = () => {
    setTumbling(true);
    setPoeResult(null);
    
    setTimeout(() => {
      const b1 = Math.random() > 0.5 ? 'flat' : 'round';
      const b2 = Math.random() > 0.5 ? 'flat' : 'round';
      
      let type: PoeResult['type'];
      if (b1 !== b2) type = 'holy'; // 1 flat, 1 round
      else if (b1 === 'flat') type = 'laughing'; // 2 flat
      else type = 'negative'; // 2 round

      setPoeResult({ block1: b1, block2: b2, type });
      setTumbling(false);

      if (type === 'holy') {
        setTimeout(() => {
          fetchInterpretation();
        }, 2000);
      }
    }, 800);
  };

  const fetchInterpretation = async () => {
    setStep('loading');
    setError(null);
    try {
      if (!lotNumber) throw new Error("No lot number");
      const res = await getLotInterpretation(lotNumber, question);
      setResultData(res);
      setStep('result');
    } catch (err) {
      console.error(err);
      setError("解籤時發生錯誤，請檢查網路或 API 狀態後重試。");
      setStep('poe'); // Go back to poe step to retry
    }
  };

  const reset = () => {
    setStep('home');
    setQuestion('');
    setLotNumber(null);
    setPoeResult(null);
    setResultData(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-900 to-red-950 text-amber-50 font-serif flex flex-col items-center justify-center p-4">
      {/* Header */}
      <header className="mb-8 text-center pt-8">
        <h1 className="text-4xl md:text-5xl font-bold text-amber-400 tracking-widest mb-3 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
          天上聖母 靈籤
        </h1>
        <p className="text-amber-200/70 tracking-widest text-sm md:text-base">
          誠心祈求，媽祖慈悲指引
        </p>
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-md bg-red-950/60 backdrop-blur-md border border-amber-500/30 rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden min-h-[400px] flex flex-col justify-center">
        <AnimatePresence mode="wait">
          
          {/* 1. Home View */}
          {step === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center w-full"
            >
              <div className="w-full mb-6">
                <label htmlFor="question" className="block text-amber-200 mb-2 text-center tracking-wider">
                  請在心中默念您的姓名、生辰、住址，<br/>並寫下想請示媽祖的問題：
                </label>
                <textarea
                  id="question"
                  rows={3}
                  className="w-full bg-red-900/30 border border-amber-600/50 rounded-lg p-3 text-amber-50 placeholder-amber-500/50 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 resize-none transition-all"
                  placeholder="例如：我想請問今年的工作運勢..."
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                />
              </div>
              <button
                onClick={() => setStep('shake')}
                className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-red-950 font-bold text-lg py-3 px-10 rounded-full shadow-lg transform transition hover:scale-105 active:scale-95 flex items-center gap-2"
              >
                <Sparkles className="w-5 h-5" />
                誠心求籤
              </button>
            </motion.div>
          )}

          {/* 2. Shake View */}
          {step === 'shake' && (
            <motion.div
              key="shake"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-8"
            >
              <motion.div
                animate={{ 
                  rotate: [-5, 5, -8, 8, -5, 5, 0], 
                  y: [0, -5, 0, -8, 0, -5, 0] 
                }}
                transition={{ duration: 2, ease: "easeInOut", repeat: Infinity }}
                className="relative"
              >
                {/* Sticks */}
                <div className="absolute -top-14 left-1/2 -translate-x-1/2 flex gap-2">
                  <div className="w-2 h-24 bg-amber-600 rounded-t-sm"></div>
                  <div className="w-2 h-28 bg-amber-500 rounded-t-sm -translate-y-4 shadow-lg"></div>
                  <div className="w-2 h-20 bg-amber-700 rounded-t-sm"></div>
                </div>
                {/* Cylinder */}
                <div className="w-20 h-32 bg-amber-900 rounded-b-xl border-t-4 border-amber-950 shadow-2xl relative z-10 flex flex-col items-center justify-evenly overflow-hidden">
                  <div className="w-full h-1 bg-amber-950/50"></div>
                  <div className="w-full h-1 bg-amber-950/50"></div>
                  {/* Decorative red band */}
                  <div className="w-full h-4 bg-red-700/80"></div>
                </div>
              </motion.div>
              <p className="mt-16 text-amber-200 animate-pulse tracking-widest text-lg">
                誠心搖籤中...
              </p>
            </motion.div>
          )}

          {/* 3. Poe View */}
          {step === 'poe' && (
            <motion.div
              key="poe"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center w-full"
            >
              <h2 className="text-2xl font-bold text-amber-400 mb-2">
                第 {lotNumber} 籤
              </h2>
              <p className="text-amber-200/80 mb-8 text-center">
                請擲筊請示媽祖，確認是否為此籤。
                <br/>
                <span className="text-sm opacity-70">(需得一聖筊方可解籤)</span>
              </p>

              <div className="flex gap-6 mb-10 h-32 items-center">
                <JiaoBlock 
                  side={poeResult ? poeResult.block1 : 'flat'} 
                  tumbling={tumbling} 
                />
                <JiaoBlock 
                  side={poeResult ? poeResult.block2 : 'round'} 
                  tumbling={tumbling} 
                />
              </div>

              {error && (
                <div className="mb-4 text-red-400 text-sm text-center bg-red-950/50 p-2 rounded">
                  {error}
                </div>
              )}

              {!poeResult && !tumbling && (
                <button
                  onClick={handleThrowBlocks}
                  className="bg-red-700 hover:bg-red-600 text-amber-50 font-bold text-lg py-3 px-10 rounded-full shadow-lg transform transition hover:scale-105 active:scale-95 border border-red-500"
                >
                  擲筊請示
                </button>
              )}

              {poeResult && !tumbling && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center"
                >
                  {poeResult.type === 'holy' && (
                    <div className="text-green-400 font-bold text-xl tracking-widest">
                      聖筊！媽祖允賜此籤
                    </div>
                  )}
                  {poeResult.type === 'laughing' && (
                    <div className="flex flex-col items-center">
                      <div className="text-amber-400 font-bold text-xl tracking-widest mb-4">
                        笑筊 (媽祖笑而不答，請重抽)
                      </div>
                      <button
                        onClick={() => setStep('shake')}
                        className="bg-amber-600 hover:bg-amber-500 text-red-950 font-bold py-2 px-6 rounded-full flex items-center gap-2"
                      >
                        <RefreshCw className="w-4 h-4" /> 重新抽籤
                      </button>
                    </div>
                  )}
                  {poeResult.type === 'negative' && (
                    <div className="flex flex-col items-center">
                      <div className="text-gray-400 font-bold text-xl tracking-widest mb-4">
                        陰筊 (媽祖不允，請重抽)
                      </div>
                      <button
                        onClick={() => setStep('shake')}
                        className="bg-amber-600 hover:bg-amber-500 text-red-950 font-bold py-2 px-6 rounded-full flex items-center gap-2"
                      >
                        <RefreshCw className="w-4 h-4" /> 重新抽籤
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </motion.div>
          )}

          {/* 4. Loading View */}
          {step === 'loading' && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-12"
            >
              <Loader2 className="w-12 h-12 text-amber-500 animate-spin mb-6" />
              <p className="text-amber-200 tracking-widest text-lg">
                媽祖正在為您解籤...
              </p>
            </motion.div>
          )}

          {/* 5. Result View */}
          {step === 'result' && resultData && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col w-full"
            >
              <div className="bg-[#fef3c7] text-red-950 rounded-lg p-6 mb-6 shadow-inner relative">
                {/* Decorative corners */}
                <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-red-800/30"></div>
                <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-red-800/30"></div>
                <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-red-800/30"></div>
                <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-red-800/30"></div>

                <div className="text-center mb-6 border-b border-red-900/20 pb-4">
                  <h2 className="text-2xl font-bold text-red-900 mb-1">第 {lotNumber} 籤</h2>
                  <p className="text-red-800/80 font-medium">{resultData.title}</p>
                </div>

                {/* Vertical Poem */}
                <div className="flex justify-center mb-8">
                  <div className="flex flex-row-reverse gap-4 md:gap-6 [writing-mode:vertical-rl] tracking-[0.3em] text-xl md:text-2xl font-bold text-gray-800 h-48">
                    {resultData.poem.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="inline-block bg-red-900 text-amber-50 px-2 py-1 rounded text-sm font-bold mb-2">傳統解曰</h3>
                    <p className="text-gray-800 leading-relaxed text-sm md:text-base">{resultData.meaning}</p>
                  </div>
                  <div>
                    <h3 className="inline-block bg-amber-600 text-red-950 px-2 py-1 rounded text-sm font-bold mb-2">媽祖聖示</h3>
                    <p className="text-gray-800 leading-relaxed text-sm md:text-base font-medium">{resultData.interpretation}</p>
                  </div>
                </div>
              </div>

              <button
                onClick={reset}
                className="w-full bg-transparent border-2 border-amber-500/50 hover:bg-amber-500/10 text-amber-400 font-bold py-3 rounded-full transition"
              >
                再次求籤
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </main>
      
      <footer className="mt-8 text-amber-100/30 text-xs tracking-widest">
        僅供參考，心誠則靈
      </footer>
    </div>
  );
}
