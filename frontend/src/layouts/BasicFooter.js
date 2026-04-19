import React from "react";
import { Link } from "react-router-dom";

const BasicFooter = () => {
  return (
    <footer className="bg-stone-50 border-t border-stone-200 text-gray-600 mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-12 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">

          {/* 로고 & 슬로건 */}
          <div className="md:col-span-1 flex flex-col gap-3">
            <img src="/img/logo.png" alt="BelleAnge 로고" className="h-8 w-auto" />
            <p className="text-xs text-gray-400 tracking-wider">VEGAN BEAUTY & LIFE</p>
          </div>

          {/* 고객센터 */}
          <div className="md:col-span-1">
            <h4 className="text-sm font-bold text-gray-800 mb-4 tracking-wider">CUSTOMER SERVICE</h4>
            <div className="flex items-center gap-2 mb-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-orange-400 flex-shrink-0">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
              </svg>
              <span className="text-sm font-semibold text-gray-700">070-4699-0360</span>
            </div>
            <p className="text-xs text-gray-500 ml-6">AM 10:00 ~ PM 15:00</p>
            <p className="text-xs text-gray-400 ml-6 mt-1">주말 및 공휴일 휴무</p>
          </div>

          {/* 회사정보 */}
          <div className="md:col-span-1">
            <h4 className="text-sm font-bold text-gray-800 mb-4 tracking-wider">INFO</h4>
            <div className="space-y-1.5 text-xs text-gray-500">
              <p>상호. (주)벨앙주</p>
              <p>대표자. 김현우</p>
              <p>사업자 등록번호. 3405-838-016355</p>
              <p>통신판매업. 제 2026-서울-4359호</p>
              <p className="leading-relaxed">주소. 경기도 가상시 가상지금로 202 현대한국타워 BF05-0037호</p>
              <p>개인정보보호책임자. 벨앙주</p>
            </div>
          </div>

          {/* 고객센터 링크 */}
          <div className="md:col-span-1">
            <h4 className="text-sm font-bold text-gray-800 mb-4 tracking-wider">CONTACT</h4>
            <ul className="space-y-2 text-xs">
              {[
                { label: "주문조회", to: "/order/list" },
                { label: "1:1 문의", to: "/ask" },
                { label: "공지사항", to: "/notice" },
                { label: "이용약관", to: "/" },
                { label: "개인정보처리방침", to: "/" },
                { label: "대량구매문의", to: "/" },
              ].map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className="text-gray-500 hover:text-orange-500 transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* SNS */}
          <div className="md:col-span-1">
            <h4 className="text-sm font-bold text-gray-800 mb-4 tracking-wider">SNS</h4>
            <ul className="space-y-2 text-xs">
              {[
                { label: "Instagram", to: "/" },
                { label: "YouTube", to: "/" },
                { label: "카카오채널", to: "/" },
              ].map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className="text-gray-500 hover:text-orange-500 transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 안전거래 문구 */}
        <p className="mt-8 text-xs text-gray-400 border-t border-stone-200 pt-6">
          고객님은 안전거래를 위해 결제 시 저희 쇼핑몰에서 가입한 구매안전서비스를 이용하실 수 있습니다.
        </p>
      </div>

      {/* 카피라이트 */}
      <div className="bg-stone-800 py-4">
        <div className="max-w-7xl mx-auto px-6 text-center text-xs text-stone-400">
          Copyright &copy; {new Date().getFullYear()} BelleAnge. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default BasicFooter;
