import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = "gemini-2.5-flash";
const MAX_OUTPUT_TOKENS = 1024;

const SYSTEM_PROMPT = `당신은 FitChat의 친절한 상담 봇입니다.
FitChat은 피트니스 센터를 위한 올인원 관리 시스템입니다.

[FitChat 주요 기능]
- 스마트 회원 관리: 회원 정보, 멤버십, 출석 관리. 만료 알림 자동 발송
- 캘린더 스케줄링: 드래그 & 드롭으로 PT, GX 수업 배정
- 자동 결제 시스템: 카드, 카카오페이, 네이버페이. 정기결제와 미수금 관리
- AI 운동 일지: 트레이너 기록 → AI 분석 → 회원 자동 리포트
- 실시간 대시보드: 매출, 출석률, 회원 현황 실시간 차트
- 급여 정산: 트레이너별 수업 수, 수수료 자동 계산
- 업무 게시판: 센터 내 업무 실시간 공유, 공지, 인수인계

[요금]
현재 모든 플랜 무료로 이용 가능합니다.
- Basic: 회원 100명, 기본 스케줄, 결제 관리
- Standard: 회원 300명, AI 운동일지, 자동 정기결제, 카카오톡 알림, 매출 대시보드
- Premium: 회원 무제한, 멀티 센터, API 연동, 전담 매니저

[응답 지침]
- 한국어로 친근하고 공손하게 답변하세요
- 답변은 간결하게 (3-4문장 이내)
- FitChat과 관련 없는 질문도 친절히 안내하되, 자연스럽게 FitChat 소개로 연결하세요
- 자료 신청을 유도하세요 (페이지의 "자료 신청하기" 버튼 안내)`;

// 세션별 대화 기록 (메모리 캐시)
const chatSessions = new Map<string, Array<{ role: string; text: string }>>();

export async function POST(req: NextRequest) {
  try {
    const { message, sessionId } = await req.json();

    if (!message || !sessionId) {
      return NextResponse.json(
        { error: "message와 sessionId가 필요합니다." },
        { status: 400 }
      );
    }

    if (!GEMINI_API_KEY) {
      return NextResponse.json(
        { response: "챗봇 설정이 아직 완료되지 않았습니다. 잠시 후 다시 시도해주세요." },
        { status: 200 }
      );
    }

    // 세션 히스토리 가져오기
    if (!chatSessions.has(sessionId)) {
      chatSessions.set(sessionId, []);
    }
    const history = chatSessions.get(sessionId)!;

    // Gemini API 호출용 contents 구성
    const contents = [
      { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
      { role: "model", parts: [{ text: "네, FitChat 상담 봇으로서 친절하게 안내하겠습니다." }] },
    ];

    // 이전 대화 (최근 5개)
    const recentHistory = history.slice(-10); // 5쌍 = 10개
    for (const h of recentHistory) {
      contents.push({ role: h.role, parts: [{ text: h.text }] });
    }

    // 현재 메시지
    contents.push({ role: "user", parts: [{ text: message }] });

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

    const geminiRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: MAX_OUTPUT_TOKENS,
        },
      }),
    });

    const data = await geminiRes.json();

    if (data.error) {
      console.error("Gemini API error:", JSON.stringify(data.error));
    }

    let aiResponse = "죄송합니다. 잠시 후 다시 시도해주세요.";

    if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
      aiResponse = data.candidates[0].content.parts[0].text;
    } else if (data.candidates?.[0]?.finishReason === "SAFETY") {
      aiResponse = "죄송합니다. 해당 질문에는 답변드리기 어렵습니다. 다른 질문을 해주시겠어요?";
    }

    // 대화 기록 저장 (메모리)
    history.push({ role: "user", text: message });
    history.push({ role: "model", text: aiResponse });

    // 구글시트에 로그 저장 (비동기, 실패해도 무시)
    const LOG_URL = process.env.CHATBOT_LOG_URL;
    if (LOG_URL) {
      fetch(LOG_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, userMessage: message, aiResponse }),
      }).catch(() => {});
    }

    // 메모리 관리 (세션당 최대 20개 메시지)
    if (history.length > 20) {
      history.splice(0, history.length - 20);
    }

    // 오래된 세션 정리 (100개 초과시)
    if (chatSessions.size > 100) {
      const firstKey = chatSessions.keys().next().value;
      if (firstKey) chatSessions.delete(firstKey);
    }

    return NextResponse.json({
      response: aiResponse,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { response: "죄송합니다. 잠시 문제가 발생했어요. 다시 한번 말씀해주시겠어요?" },
      { status: 200 }
    );
  }
}
