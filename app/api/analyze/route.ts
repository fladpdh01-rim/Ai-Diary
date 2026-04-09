import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY || "");

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      return NextResponse.json({ error: "API 키가 설정되지 않았습니다." }, { status: 500 });
    }

    if (!text) {
      return NextResponse.json({ error: "분석할 내용이 없습니다." }, { status: 400 });
    }

    // 사용자가 요청한 최신 모델 gemini-3.1-flash-lite-preview를 사용합니다.
    const model = genAI.getGenerativeModel({ 
      model: "gemini-3.1-flash-lite-preview",
      generationConfig: {
        responseMimeType: "application/json",
      }
    });

    const prompt = `
      사용자의 일기를 분석하여 감정을 분류하고 분석 내용과 조언을 제공하세요.
      결과는 반드시 JSON 형식이어야 합니다.
      
      스키마:
      {
        "sentiment": "joy" | "sadness" | "anger" | "fear" | "disgust",
        "analysis": "문자열 (한국어)",
        "suggestion": "문자열 (한국어)"
      }

      일기 내용:
      "${text}"
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const responseText = response.text();
    
    if (!responseText) {
      throw new Error("AI로부터 응답을 받지 못했습니다.");
    }

    try {
      const data = JSON.parse(responseText);
      return NextResponse.json(data);
    } catch (parseError) {
      console.error("JSON Parse Error:", responseText);
      return NextResponse.json({ error: "잘못된 응답 형식입니다." }, { status: 500 });
    }
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    // 구체적인 에러 메시지 반환
    let message = "AI 분석 중 오류가 발생했습니다.";
    if (error.message?.includes("not found")) {
      message = "사용 중인 API 키에서 요청한 모델을 찾을 수 없습니다 (404).";
    } else if (error.message?.includes("API key")) {
      message = "API 키가 유효하지 않습니다.";
    }

    return NextResponse.json({ 
      error: message,
      details: error.message 
    }, { status: 500 });
  }
}
