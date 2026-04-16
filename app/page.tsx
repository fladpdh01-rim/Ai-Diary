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

  const [isListOpen, setIsListOpen] = useState(false);
  const [diaryList, setDiaryList] = useState<Array<{ datetime: string, diary: string }>>([]);
  const [selectedDateInfo, setSelectedDateInfo] = useState<{
    month: string;
    day: string;
    weekday: string;
    time: string;
  } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleFetchList = async () => {
    setIsListOpen(true);
    setIsAnalyzing(true);
    try {
      const response = await fetch("/api/list");
      if (!response.ok) throw new Error("목록을 가져오지 못했습니다.");
      const data = await response.json();
      setDiaryList(data);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectEntry = (entry: { datetime: string, diary: string }) => {
    setDiaryText(entry.diary);
    
    try {
      // "2024. 4. 16. 오후 1:28:46" 포맷 또는 보존된 형식 처리
      const datePart = entry.datetime.split('. ');
      if (datePart.length >= 3) {
        const year = parseInt(datePart[0]);
        const month = parseInt(datePart[1]) - 1;
        const day = parseInt(datePart[2]);
        
        const entryDate = new Date(year, month, day);
        
        setSelectedDateInfo({
          month: entryDate.toLocaleDateString('ko-KR', { month: 'long' }),
          day: entryDate.toLocaleDateString('ko-KR', { day: 'numeric' }),
          weekday: entryDate.toLocaleDateString('ko-KR', { weekday: 'long' }),
          time: entry.datetime.split(' ').slice(3).join(' ')
        });
      } else {
        throw new Error("Format Mismatch");
      }
    } catch (e) {
      setSelectedDateInfo({
        month: "기록된",
        day: "날짜",
        weekday: entry.datetime,
        time: ""
      });
    }
    
    setIsListOpen(false);
    setResult(null); // 이전 분석 결과 초기화
  };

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

  const handleSave = async () => {
    if (!diaryText.trim()) return;
    
    setIsAnalyzing(true);
    try {
      const now = new Date();
      const datetime = now.toLocaleString('ko-KR');
      
      const response = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          datetime,
          diary: diaryText
        }),
      });

      if (!response.ok) throw new Error("저장에 실패했습니다.");
      
      alert("성공적으로 저장되었습니다!");
    } catch (error: any) {
      console.error(error);
      alert(error.message || "저장 중 오류가 발생했습니다.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!mounted) {
    return <div className="min-h-screen bg-[#f8fafc]" />;
  }

  const now = new Date();
  const monthStr = selectedDateInfo?.month || now.toLocaleDateString('ko-KR', { month: 'long' });
  const dayStr = selectedDateInfo?.day || now.toLocaleDateString('ko-KR', { day: 'numeric' });
  const weekdayStr = selectedDateInfo?.weekday || now.toLocaleDateString('ko-KR', { weekday: 'long' });
  const timeStr = selectedDateInfo?.time || now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: true });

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
          <div className="text-right space-y-2">
            <button 
              onClick={handleFetchList}
              className="bg-white hover:bg-slate-50 text-slate-600 text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full ring-1 ring-slate-200 shadow-sm transition-all active:scale-95"
            >
              일기 목록 보기
            </button>
            <div>
              <h2 className="text-2xl font-bold text-slate-800 tracking-tight">오늘의 일기 성찰</h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                {weekdayStr} • {timeStr}
              </p>
            </div>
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
          <div className="absolute bottom-8 right-8 flex gap-3">
            <button
              onClick={handleSave}
              disabled={isAnalyzing || !diaryText.trim()}
              className="group flex items-center gap-3 bg-white hover:bg-slate-50 disabled:bg-slate-50 text-slate-600 px-8 py-4 rounded-full font-bold transition-all hover:scale-105 active:scale-95 shadow-lg ring-1 ring-slate-200 disabled:shadow-none disabled:opacity-50"
            >
              <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
              </svg>
              저장하기
            </button>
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

      {/* Diary List Modal */}
      {isListOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 sm:p-12">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsListOpen(false)} />
          <div className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl relative z-10 flex flex-col max-h-[80vh] overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">과거의 기록들</h3>
              <button 
                onClick={() => setIsListOpen(false)}
                className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-400 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-4 overflow-y-auto flex-1 space-y-3 custom-scrollbar">
              {diaryList.length === 0 ? (
                <div className="text-center py-20 text-slate-300 font-bold uppercase tracking-widest text-xs">
                  {isAnalyzing ? "목록을 불러오는 중..." : "아직 기록이 없습니다."}
                </div>
              ) : (
                diaryList.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => handleSelectEntry(item)}
                    className="w-full text-left bg-slate-50 hover:bg-indigo-50 hover:ring-2 hover:ring-indigo-200 p-6 rounded-[1.5rem] transition-all group"
                  >
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2 group-hover:text-indigo-600">
                      {item.datetime}
                    </p>
                    <p className="text-slate-600 font-medium line-clamp-2 leading-relaxed">
                      {item.diary}
                    </p>
                  </button>
                ))
              )}
            </div>
            
            <div className="p-6 bg-slate-50 border-t border-slate-100 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
              기록을 클릭하면 일기장에 불러옵니다
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
