import { NextResponse } from "next/server";

export async function GET() {
  try {
    const scriptUrl = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL;

    if (!scriptUrl) {
      return NextResponse.json({ error: "Google Script URL이 설정되지 않았습니다." }, { status: 500 });
    }

    const response = await fetch(scriptUrl, {
      method: "GET",
      cache: "no-store", // 실시간 목록을 위해 캐시 방지
    });

    if (!response.ok) throw new Error("데이터를 가져오는데 실패했습니다.");

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Fetch List Error:", error);
    return NextResponse.json({ error: "목록을 가져오는 중 오류가 발생했습니다." }, { status: 500 });
  }
}
