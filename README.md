# AI Diary - 감성 분석 일기장

AI를 활용하여 일기의 감성을 분석하고 따뜻한 조언을 해주는 Next.js 기반 웹 애플리케이션입니다.

## 주요 기능
- **일기 작성**: 자유롭게 그날의 기분과 사건을 기록합니다.
- **AI 감성 분석**: Google Gemini 3.1 Flash 모델을 연동하여 5가지 감성(기쁨, 슬픔, 분노, 불안, 불쾌)을 분석합니다.
- **AI 추천 코멘트**: 분석 결과에 따른 맞춤형 성찰 가이드 및 조언을 제공합니다.
- **프리미엄 디자인**: Inter 폰트와 Tailwind CSS 기반의 세련된 UI/UX.

## 기술 스택
- **Framework**: Next.js 16 (App Router)
- **AI**: Google Generative AI (@google/generative-ai)
- **Styling**: Tailwind CSS 4
- **Language**: TypeScript

## 시작하기

1. 환경 변수 설정: `.env.local` 파일을 생성하고 Gemini API 키를 입력합니다.
   ```
   GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
   ```

2. 의존성 설치 및 실행:
   ```bash
   npm install
   npm run dev
   ```
