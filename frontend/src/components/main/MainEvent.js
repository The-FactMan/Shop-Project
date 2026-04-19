import React from "react";
import { Link } from "react-router-dom";

function MainEvent() {
  return (
    <section
      className="relative overflow-hidden"
      style={{
        backgroundImage: `url(/img/main/parallax-bg.png)`,
        backgroundAttachment: "fixed",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* 오버레이 */}
      <div className="absolute inset-0 bg-black/40" />

      <div className="relative py-32 text-center px-6">
        <p className="text-xs font-semibold tracking-[0.3em] text-orange-300 mb-4 uppercase">
          Membership Benefits
        </p>
        <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
          벨앙주 멤버십 혜택
        </h2>
        <p className="text-base text-white/70 mb-8 max-w-md mx-auto">
          회원 전용 이벤트와 특별 혜택을 지금 바로 확인하세요
        </p>
        <Link
          to="/event"
          className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-stone-900 hover:bg-stone-100 transition-colors shadow-md"
        >
          이벤트 보기
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </Link>
      </div>
    </section>
  );
}

export default MainEvent;
