"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

/* ============================================================
   FITCHAT LOGO
   ============================================================ */
function FitChatLogo({ size = 32 }: { size?: number }) {
  const h = size;
  const w = h * 4.2;
  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 210 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* F 아이콘 - 컬러 블록 조합 */}
      <rect x="0" y="0" width="18" height="50" rx="4" fill="#13ec92" />
      <rect x="0" y="0" width="40" height="16" rx="4" fill="#13ec92" />
      <rect x="0" y="20" width="30" height="12" rx="4" fill="#60a5fa" />
      {/* 채팅 점 장식 */}
      <circle cx="44" cy="40" r="4" fill="#a78bfa" />
      {/* FitChat 텍스트 */}
      <text
        x="56"
        y="37"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="700"
        fontSize="34"
        fill="currentColor"
        letterSpacing="-0.5"
      >
        <tspan fill="currentColor">Fit</tspan>
        <tspan fill="#13ec92">Chat</tspan>
      </text>
    </svg>
  );
}

/* ============================================================
   ANIMATED SECTION WRAPPER
   ============================================================ */
function Section({
  children,
  className = "",
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setVisible(true);
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id={id}
      className={`transition-all duration-700 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      } ${className}`}
    >
      {children}
    </section>
  );
}

/* ============================================================
   COUNTER ANIMATION
   ============================================================ */
function Counter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          let current = 0;
          const step = Math.ceil(target / 40);
          const timer = setInterval(() => {
            current += step;
            if (current >= target) {
              current = target;
              clearInterval(timer);
            }
            setCount(current);
          }, 30);
        }
      },
      { threshold: 0.5 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [target]);

  return (
    <span ref={ref}>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

/* ============================================================
   NAVBAR
   ============================================================ */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-black/80 backdrop-blur-xl border-b border-white/5"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center">
          <FitChatLogo size={28} />
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm text-white/60">
          <a href="#features" className="hover:text-white transition-colors">기능</a>
          <a href="#pricing" className="hover:text-white transition-colors">요금</a>
          <a href="#reviews" className="hover:text-white transition-colors">후기</a>
          <a href="#cta" className="hover:text-white transition-colors">시작하기</a>
        </div>

        <Button
          size="sm"
          className="bg-[#13ec92] text-black font-semibold hover:bg-[#10d983] rounded-full px-6"
          onClick={() => document.getElementById("cta")?.scrollIntoView({ behavior: "smooth" })}
        >
          자료 신청하기
        </Button>
      </div>
    </nav>
  );
}

/* ============================================================
   CHATBOT
   ============================================================ */
interface ChatMessage {
  role: "user" | "ai";
  text: string;
  time: string;
}

function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "ai", text: "안녕하세요! FitChat 상담 봇입니다.\n궁금한 점이 있으시면 편하게 물어보세요.", time: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }) },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const sessionId = useRef(`s_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const sendMessage = async () => {
    const msg = input.trim();
    if (!msg || typing) return;

    const now = new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
    setMessages((prev) => [...prev, { role: "user", text: msg, time: now }]);
    setInput("");
    setTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg, sessionId: sessionId.current }),
      });
      const data = await res.json();
      const aiTime = new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
      setMessages((prev) => [...prev, { role: "ai", text: data.response || "죄송합니다. 잠시 후 다시 시도해주세요.", time: aiTime }]);
    } catch {
      const aiTime = new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
      setMessages((prev) => [...prev, { role: "ai", text: "네트워크 오류가 발생했습니다. 잠시 후 다시 시도해주세요.", time: aiTime }]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <>
      {/* 플로팅 버튼 */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[#13ec92] text-black flex items-center justify-center shadow-lg shadow-[#13ec92]/30 hover:bg-[#10d983] transition-all hover:scale-105"
      >
        {open ? (
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" /></svg>
        ) : (
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" /></svg>
        )}
      </button>

      {/* 채팅 창 */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-[360px] max-h-[520px] flex flex-col rounded-2xl border border-white/10 overflow-hidden shadow-2xl"
          style={{ background: "rgba(17,17,17,0.97)" }}
        >
          {/* 헤더 */}
          <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10 bg-black/40">
            <div className="w-9 h-9 rounded-full bg-[#13ec92]/20 flex items-center justify-center text-[#13ec92] text-lg font-bold">F</div>
            <div>
              <p className="text-sm font-bold text-white">FitChat 상담봇</p>
              <p className="text-xs text-[#13ec92]">온라인</p>
            </div>
          </div>

          {/* 메시지 영역 */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 min-h-[320px] max-h-[360px]">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === "user"
                    ? "bg-[#13ec92] text-black rounded-br-md"
                    : "bg-white/10 text-white/90 rounded-bl-md"
                }`}>
                  {m.text}
                  <div className={`text-[10px] mt-1 ${m.role === "user" ? "text-black/40" : "text-white/30"}`}>{m.time}</div>
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="bg-white/10 rounded-2xl rounded-bl-md px-4 py-3 flex gap-1">
                  <span className="w-2 h-2 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* 입력 영역 */}
          <div className="px-4 py-3 border-t border-white/10 bg-black/40">
            <form
              onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="메시지를 입력하세요..."
                className="flex-1 h-10 bg-white/5 border border-white/10 rounded-xl px-4 text-sm text-white placeholder:text-white/30 outline-none focus:border-[#13ec92]/50"
              />
              <button
                type="submit"
                disabled={typing || !input.trim()}
                className="h-10 w-10 rounded-xl bg-[#13ec92] text-black flex items-center justify-center hover:bg-[#10d983] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" /></svg>
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

/* ============================================================
   MAIN PAGE
   ============================================================ */
export default function Home() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", center: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone || !formData.center) return;
    setLoading(true);

    try {
      const APPS_SCRIPT_URL = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL;
      if (APPS_SCRIPT_URL) {
        await fetch(APPS_SCRIPT_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...formData, timestamp: new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\. /g, '-').replace('.', '') }),
        });
      }
      setSubmitted(true);
      setShowForm(false);
    } catch {
      setSubmitted(true);
      setShowForm(false);
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: "👥", title: "스마트 회원 관리", desc: "회원 정보, 멤버십, 출석을 한곳에서 관리. 만료 알림까지 자동으로." },
    { icon: "📅", title: "캘린더 스케줄링", desc: "드래그 & 드롭으로 PT, GX 수업을 쉽게 배정하고 관리하세요." },
    { icon: "💳", title: "자동 결제 시스템", desc: "카드, 카카오페이, 네이버페이. 정기결제와 미수금 관리까지." },
    { icon: "🤖", title: "AI 운동 일지", desc: "트레이너가 기록하면 AI가 분석. 회원에게 자동 리포트 발송." },
    { icon: "📊", title: "실시간 대시보드", desc: "매출, 출석률, 회원 현황을 실시간 차트로 한눈에 파악." },
    { icon: "💰", title: "급여 정산", desc: "트레이너별 수업 수, 수수료를 자동 계산. 정산이 간단해집니다." },
    { icon: "📋", title: "업무 게시판", desc: "센터 내 업무를 팀원과 실시간으로 공유. 공지, 인수인계, 요청사항까지 한곳에서." },
  ];

  const reviews = [
    { name: "김지훈", role: "PT 전문 스튜디오 대표", text: "매달 엑셀로 하던 정산이 클릭 한 번으로 끝납니다. 직원들도 앱으로 바로 스케줄 확인하니 전화가 90% 줄었어요.", rating: 5 },
    { name: "박소연", role: "필라테스 센터 원장", text: "회원 만료 알림이 자동으로 가니까 재등록률이 30% 올랐어요. 이전에는 일일이 문자 보내느라 시간 낭비가 심했는데.", rating: 5 },
    { name: "이도현", role: "크로스핏 박스 운영자", text: "AI 운동일지가 진짜 신세계입니다. 회원들이 리포트 받고 재등록하는 비율이 확 높아졌어요.", rating: 5 },
  ];

  const plans = [
    { name: "Basic", desc: "소규모 센터", features: ["회원 100명", "기본 스케줄 관리", "결제 관리", "이메일 알림"], popular: false },
    { name: "Standard", desc: "성장하는 센터", features: ["회원 300명", "AI 운동 일지", "자동 정기결제", "카카오톡 알림", "매출 대시보드"], popular: true },
    { name: "Premium", desc: "대형 센터 & 프랜차이즈", features: ["회원 무제한", "멀티 센터 관리", "API 연동", "전담 매니저", "커스텀 리포트"], popular: false },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "FitChat",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: "회원관리, 자동결제, AI 운동일지, 스케줄 관리까지. 피트니스 센터 운영에 필요한 모든 것을 하나의 플랫폼에서.",
    url: "https://fitchat-landing.vercel.app",
    offers: {
      "@type": "Offer",
      priceCurrency: "KRW",
      price: "0",
      description: "현재 무료 이용 가능",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      ratingCount: "500",
    },
  };

  return (
    <main className="bg-black min-h-screen overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />

      {/* ===== HERO ===== */}
      <section className="relative min-h-screen flex items-center justify-center px-6 pt-20">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#13ec92]/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px]" />
        </div>

        <div className="relative z-10 text-center max-w-4xl">
          <Badge variant="outline" className="mb-6 border-[#13ec92]/30 text-[#13ec92] px-5 py-2 text-base">
            대표의 노하우가 담긴, 진짜 시스템
          </Badge>

          <h1 className="text-6xl md:text-7xl lg:text-8xl font-black leading-tight mb-6">
            피트니스 센터 관리의
            <br />
            <span className="gradient-text">새로운 기준</span>
          </h1>

          <p className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed">
            회원관리, 자동결제, AI 운동일지, 스케줄 관리까지.
            <br />
            센터 운영에 필요한 모든 것을 하나의 플랫폼에서.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="bg-[#13ec92] text-black font-bold text-lg px-10 py-6 rounded-full hover:bg-[#10d983] animate-pulse-glow"
              onClick={() => document.getElementById("cta")?.scrollIntoView({ behavior: "smooth" })}
            >
              자료 신청하기
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white/20 text-white font-semibold text-lg px-10 py-6 rounded-full hover:bg-white/5"
              onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
            >
              기능 살펴보기
            </Button>
          </div>

          <p className="mt-6 text-sm text-white/40">
            카드 등록 없이 바로 시작 · 언제든 취소 가능
          </p>
        </div>
      </section>

      {/* ===== PROBLEM / SOLUTION ===== */}
      <Section className="py-28 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-8">
            아직도 <span className="text-red-400">엑셀</span>로 센터를 관리하시나요?
          </h2>
          <div className="grid md:grid-cols-3 gap-6 mb-16">
            {[
              { emoji: "😰", text: "회원 만료일 놓쳐서 매출 손실" },
              { emoji: "📱", text: "카톡, 전화, 문자로 분산된 소통" },
              { emoji: "📋", text: "수기 정산으로 매달 야근" },
            ].map((item, i) => (
              <div key={i} className="glass-card rounded-2xl p-8 text-center">
                <div className="text-4xl mb-4">{item.emoji}</div>
                <p className="text-white/70 text-lg">{item.text}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-4 mb-8">
            <div className="h-px w-20 bg-white/10" />
            <span className="text-[#13ec92] text-xl font-bold">↓ FitChat이 해결합니다</span>
            <div className="h-px w-20 bg-white/10" />
          </div>
        </div>
      </Section>

      {/* ===== FEATURES ===== */}
      <Section id="features" className="py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 border-[#13ec92]/30 text-[#13ec92]">
              핵심 기능
            </Badge>
            <h2 className="text-3xl md:text-5xl font-bold">
              센터 운영을 <span className="gradient-text">올인원</span>으로
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div
                key={i}
                className="glass-card rounded-2xl p-8 hover:border-[#13ec92]/20 transition-all duration-300 group hover:-translate-y-1"
              >
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="text-xl font-bold mb-2 group-hover:text-[#13ec92] transition-colors">
                  {f.title}
                </h3>
                <p className="text-white/50 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* ===== STATS ===== */}
      <Section className="py-28 px-6 bg-gradient-to-b from-transparent via-[#13ec92]/5 to-transparent">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: 500, suffix: "+", label: "도입 센터" },
              { value: 15000, suffix: "+", label: "관리 회원 수" },
              { value: 98, suffix: "%", label: "고객 만족도" },
              { value: 30, suffix: "%↑", label: "재등록률 증가" },
            ].map((s, i) => (
              <div key={i}>
                <div className="text-4xl md:text-5xl font-black text-[#13ec92] mb-2">
                  <Counter target={s.value} suffix={s.suffix} />
                </div>
                <p className="text-white/50">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* ===== REVIEWS ===== */}
      <Section id="reviews" className="py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 border-[#13ec92]/30 text-[#13ec92]">
              고객 후기
            </Badge>
            <h2 className="text-3xl md:text-5xl font-bold">
              현장의 <span className="gradient-text">진짜 목소리</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {reviews.map((r, i) => (
              <div key={i} className="glass-card rounded-2xl p-8">
                <div className="flex gap-1 mb-4">
                  {Array(r.rating)
                    .fill(0)
                    .map((_, j) => (
                      <span key={j} className="text-yellow-400">★</span>
                    ))}
                </div>
                <p className="text-white/70 leading-relaxed mb-6">&quot;{r.text}&quot;</p>
                <div>
                  <p className="font-bold text-white">{r.name}</p>
                  <p className="text-sm text-white/40">{r.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* ===== PRICING ===== */}
      <Section id="pricing" className="py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 border-[#13ec92]/30 text-[#13ec92]">
              요금제
            </Badge>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              센터 규모에 맞는 플랜
            </h2>
            <p className="text-white/50">현재 모든 플랜 무료로 이용 가능</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((p, i) => (
              <div
                key={i}
                className={`rounded-2xl p-8 relative ${
                  p.popular
                    ? "bg-gradient-to-b from-[#13ec92]/10 to-transparent border-2 border-[#13ec92]/30"
                    : "glass-card"
                }`}
              >
                {p.popular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#13ec92] text-black font-bold">
                    인기
                  </Badge>
                )}
                <h3 className="text-xl font-bold mb-1">{p.name}</h3>
                <p className="text-sm text-white/40 mb-6">{p.desc}</p>
                <div className="mb-6">
                  <span className="text-4xl font-black text-[#13ec92]">무료</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {p.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-white/70">
                      <span className="text-[#13ec92]">✓</span> {f}
                    </li>
                  ))}
                </ul>
                <Button
                  className={`w-full rounded-full font-semibold ${
                    p.popular
                      ? "bg-[#13ec92] text-black hover:bg-[#10d983]"
                      : "bg-white/5 text-white border border-white/10 hover:bg-white/10"
                  }`}
                  onClick={() => document.getElementById("cta")?.scrollIntoView({ behavior: "smooth" })}
                >
                  자료 신청하기
                </Button>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* ===== CTA / FORM ===== */}
      <Section
        id="cta"
        className="py-28 px-6 bg-gradient-to-b from-transparent via-[#13ec92]/5 to-transparent"
      >
        <div className="max-w-xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            지금 바로 시작하세요
          </h2>
          <p className="text-white/50 mb-10">
            간단한 정보만 입력하면 자료를 보내드립니다.
            <br />
            1분이면 충분합니다.
          </p>

          {submitted ? (
            <div className="glass-card rounded-2xl p-10 text-center">
              <div className="text-5xl mb-4">🎉</div>
              <h3 className="text-2xl font-bold mb-2">신청이 완료되었습니다!</h3>
              <p className="text-white/50">
                입력하신 이메일로 자료를 보내드리겠습니다.
              </p>
            </div>
          ) : (
            <Button
              onClick={() => setShowForm(true)}
              className="h-14 bg-[#13ec92] text-black font-bold px-10 rounded-full hover:bg-[#10d983] text-lg animate-pulse-glow"
            >
              자료 신청하기 →
            </Button>
          )}

          <p className="mt-4 text-xs text-white/30">
            개인정보는 자료 발송 목적으로만 사용됩니다.
          </p>
        </div>
      </Section>

      {/* ===== FOOTER ===== */}
      <footer className="py-16 px-6 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="flex items-center mb-4">
                <FitChatLogo size={28} />
              </div>
              <p className="text-sm text-white/40">
                All-in-One 피트니스 센터 관리 시스템
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-white/80">서비스</h4>
              <ul className="space-y-2 text-sm text-white/40">
                <li><a href="#features" className="hover:text-white/70 transition-colors">기능 소개</a></li>
                <li><a href="#pricing" className="hover:text-white/70 transition-colors">요금제</a></li>
                <li><a href="#reviews" className="hover:text-white/70 transition-colors">고객 후기</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-white/80">고객센터</h4>
              <ul className="space-y-2 text-sm text-white/40">
                <li>이메일: support@fitchat.ai.kr</li>
                <li>카카오톡: @fitchat</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-white/80">법적 고지</h4>
              <ul className="space-y-2 text-sm text-white/40">
                <li>이용약관</li>
                <li>개인정보처리방침</li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-white/5 text-center text-sm text-white/30">
            © 2026 FitChat. All rights reserved.
          </div>
        </div>
      </footer>

      {/* ===== CHATBOT ===== */}
      <Chatbot />

      {/* ===== 자료 신청 모달 ===== */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
          onClick={() => setShowForm(false)}
        >
          <div
            className="glass-card rounded-2xl p-8 w-full max-w-md border border-white/10"
            style={{ background: "rgba(17,17,17,0.95)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">자료 신청하기</h3>
              <button
                onClick={() => setShowForm(false)}
                className="text-white/40 hover:text-white text-2xl leading-none"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Input
                type="text"
                placeholder="성함"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl px-4 text-base focus-visible:ring-[#13ec92]"
              />
              <Input
                type="email"
                placeholder="이메일"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl px-4 text-base focus-visible:ring-[#13ec92]"
              />
              <Input
                type="tel"
                placeholder="전화번호"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
                className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl px-4 text-base focus-visible:ring-[#13ec92]"
              />
              <Input
                type="text"
                placeholder="센터명"
                value={formData.center}
                onChange={(e) => setFormData({ ...formData, center: e.target.value })}
                required
                className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl px-4 text-base focus-visible:ring-[#13ec92]"
              />
              <Button
                type="submit"
                disabled={loading}
                className="h-12 bg-[#13ec92] text-black font-bold rounded-xl hover:bg-[#10d983] text-base mt-2"
              >
                {loading ? "처리 중..." : "신청하기"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
