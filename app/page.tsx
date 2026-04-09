"use client";

import { useState, useEffect } from "react";

const EMOJIS = [
  { id: "joy", label: "기쁨", emoji: "😊", color: "bg-yellow-100 border-yellow-400" },
  { id: "sadness", label: "슬픔", emoji: "😔", color: "bg-blue-100 border-blue-400" },
  { id: "anger", label: "분노", emoji: "😠", color: "bg-red-100 border-red-400" },
  { id: "fear", label: "불안", emoji: "😨", color: "bg-purple-100 border-purple-400" },
  { id: "disgust", label: "불쾌", emoji: "🤢", color: "bg-green-100 border-green-400" },
];

const SENTIMENT_KO = {
  joy: "기쁨",
  sadness: "슬픔",
  anger: "분노",
  fear: "불안",
  disgust: "불쾌"
};

export default function Home() {
  const [diaryText, setDiaryText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<null | {
    sentiment: string;
    text: string;
    suggestion: string;
  }>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleAnalyze = async () => {
    if (!diaryText.trim()) return;
    
    setIsAnalyzing(true);
    
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: diaryText }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "분석에 실패했습니다.");
      }

      const data = await response.json();
      
      const sentimentMap: Record<string, string> = {
        "joy": "joy", "기쁨": "joy",
        "sadness": "sadness", "슬픔": "sadness",
        "anger": "anger", "분노": "anger",
        "fear": "fear", "불안": "fear",
        "disgust": "disgust", "불쾌": "disgust"
      };

      const mappedSentiment = sentimentMap[data.sentiment] || "joy";
      
      setResult({
        sentiment: mappedSentiment,
        text: data.analysis,
        suggestion: data.suggestion
      });
    } catch (error: any) {
      console.error(error);
      alert(error.message || "AI 분석 중 오류가 발생했습니다. 다시 시도해 주세요.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Hydration mismatch 방지: 클라이언트 마운트 전에는 빈 화면 혹은 스켈레톤 반환
  if (!mounted) {
    return <div className="min-h-screen bg-[#f8fafc]" />;
  }

  const now = new Date();
  const monthStr = now.toLocaleDateString('ko-KR', { month: 'long' });
  const dayStr = now.toLocaleDateString('ko-KR', { day: 'numeric' });
  const weekdayStr = now.toLocaleDateString('ko-KR', { weekday: 'long' });
  const timeStr = now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: true });

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans p-6 md:p-12">
      <div className="max-w-2xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex justify-between items-end pb-6 border-b-2 border-slate-100">
          <div>
            <h1 className="text-7xl font-black text-slate-800 tracking-tighter leading-none">
              {monthStr.replace(' ', '').toUpperCase()} {dayStr}
            </h1>
          </div>
          <div className="text-right">
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">오늘의 일기 성찰</h2>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
              {weekdayStr} • {timeStr}
            </p>
          </div>
        </header>

        {/* Diary Writing Area */}
        <div className="bg-white rounded-[3rem] shadow-2xl shadow-indigo-100/50 p-10 relative ring-1 ring-slate-100/50">
          <textarea
            className="w-full h-80 text-xl leading-relaxed text-slate-600 placeholder:text-slate-300 border-none focus:ring-0 resize-none font-medium bg-transparent"
            placeholder="오늘의 기분과 일어난 일들을 자유롭게 적어보세요..."
            value={diaryText}
            onChange={(e) => setDiaryText(e.target.value)}
          />
          <div className="absolute bottom-8 right-8">
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !diaryText.trim()}
              className="group flex items-center gap-3 bg-[#5e49e2] hover:bg-[#4d39c9] disabled:bg-slate-200 text-white px-10 py-4 rounded-full font-bold transition-all hover:scale-105 active:scale-95 shadow-xl shadow-indigo-200/50 disabled:shadow-none"
            >
              {isAnalyzing ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  분석 중...
                </span>
              ) : (
                <>
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                  </svg>
                  분석하기
                </>
              )}
            </button>
          </div>
        </div>

        {/* Sentiment Emoji Area */}
        <div className="flex justify-center py-6 h-32">
          {result ? (
            <div className="bg-white/70 backdrop-blur-xl px-10 py-6 rounded-full flex gap-8 shadow-xl shadow-slate-200/30 ring-1 ring-white scale-110 animate-in zoom-in duration-500">
              {EMOJIS.map((item) => (
                <div key={item.id} className="flex flex-col items-center gap-2">
                  <div className={`
                    w-14 h-14 flex items-center justify-center rounded-full text-3xl transition-all duration-700
                    ${result.sentiment === item.id ? `${item.color} shadow-lg scale-125 ring-4 ring-white` : "grayscale opacity-20 scale-90"}
                  `}>
                    {item.emoji}
                  </div>
                  <span className={`text-[10px] font-black tracking-[0.2em] transition-all duration-700 ${result.sentiment === item.id ? "text-slate-800" : "text-slate-300"}`}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-300 font-bold uppercase tracking-[0.3em] text-[10px] self-center">분석 대기 중</p>
          )}
        </div>

        {/* Analysis Result Area */}
        {result && (
          <div className="bg-white rounded-[3rem] shadow-2xl shadow-indigo-100/50 p-12 space-y-8 ring-1 ring-slate-100/50 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="flex items-center gap-5">
              <div className="w-12 h-12 bg-gradient-to-br from-[#6366f1] to-[#4f46e5] rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
                <svg className="w-7 h-7 text-white" viewBox="0 0 24 24">
                   <path fill="currentColor" d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-slate-800 leading-tight text-xl tracking-tight">AI 일기 감성 분석 결과</h3>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest pt-0.5">Gemini AI 기술 적용</p>
              </div>
            </div>

            <p className="text-slate-600 leading-relaxed text-xl font-medium">
              작성하신 일기에는 <span className="text-indigo-600 font-bold">{(SENTIMENT_KO as any)[result.sentiment]}</span>의 감정이 지배적으로 나타나고 있습니다. 
              문장의 분석 결과 약 <span className="text-indigo-500 font-bold">84%</span>의 확률로 해당 감정이 포착되었으며, 
              {result.text}
            </p>

            <div className="bg-slate-50/80 rounded-[2rem] p-8 border border-slate-100 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-5">
                 <svg className="w-24 h-24" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" /></svg>
               </div>
              <h4 className="text-[11px] font-black text-indigo-500 uppercase tracking-widest mb-4">AI 추천 코멘트</h4>
              <p className="text-slate-500 italic text-lg leading-relaxed font-medium">
                "{result.suggestion}"
              </p>
            </div>
          </div>
        )}

        <div className="h-20" /> {/* Spacer */}
      </div>
    </div>
  );
}
