import { Link } from "react-router-dom";

export default function MainPromotion() {
  return (
    <div className="relative overflow-hidden bg-stone-50 min-h-[520px] flex items-center">
      {/* 배경 원형 장식 */}
      <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-orange-100 opacity-50 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-72 h-72 rounded-full bg-stone-200 opacity-40 blur-3xl pointer-events-none" />

      <div className="relative mx-auto max-w-7xl w-full px-6 lg:px-8 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* 텍스트 영역 */}
          <div className="animate-slide-up">
            <p className="text-xs font-semibold tracking-[0.3em] text-orange-500 mb-4 uppercase">
              Vegan Beauty & Life
            </p>
            <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-stone-900 leading-none mb-6">
              BELLE<br />
              <span className="text-orange-500">ANGE</span>
            </h1>
            <p className="text-base text-stone-500 mb-8 max-w-sm leading-relaxed">
              자연에서 온 순수함으로,<br />
              당신의 일상을 더욱 아름답게 채워드립니다.
            </p>
            <div className="flex gap-3">
              <Link
                to="/products/list"
                className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-7 py-3.5 text-sm font-semibold text-white hover:bg-stone-700 transition-colors shadow-sm"
              >
                쇼핑하기
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
              <Link
                to="/brand"
                className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-7 py-3.5 text-sm font-semibold text-stone-700 hover:bg-stone-50 transition-colors"
              >
                브랜드 소개
              </Link>
            </div>
          </div>

          {/* 이미지 그리드 */}
          <div className="hidden lg:flex justify-end">
            <div className="flex items-end gap-4">
              <div className="flex flex-col gap-4">
                <div className="w-44 h-56 rounded-2xl overflow-hidden shadow-md">
                  <img src="/img/main/main1.jpg" alt="" className="w-full h-full object-cover" />
                </div>
                <div className="w-44 h-44 rounded-2xl overflow-hidden shadow-md">
                  <img src="/img/main/main5.png" alt="" className="w-full h-full object-cover" />
                </div>
              </div>
              <div className="flex flex-col gap-4 mb-8">
                <div className="w-44 h-44 rounded-2xl overflow-hidden shadow-md">
                  <img src="/img/main/main8.jpg" alt="" className="w-full h-full object-cover" />
                </div>
                <div className="w-44 h-56 rounded-2xl overflow-hidden shadow-md">
                  <img src="/img/main/main2.png" alt="" className="w-full h-full object-cover" />
                </div>
              </div>
              <div className="flex flex-col gap-4">
                <div className="w-44 h-52 rounded-2xl overflow-hidden shadow-md">
                  <img src="/img/main/main3.png" alt="" className="w-full h-full object-cover" />
                </div>
                <div className="w-44 h-48 rounded-2xl overflow-hidden shadow-md">
                  <img src="/img/main/main6.png" alt="" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
