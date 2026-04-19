import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import SearchDataList from "./SearchDataList";
import { API_SERVER_HOST } from "../../api/productApi";

const QUICKLINKS = [
  { id: 1, name: "전체 상품", href: "/products/list" },
  { id: 2, name: "단일 상품", href: "/products/onelist" },
  { id: 3, name: "세트 상품", href: "/products/setlist" },
  { id: 4, name: "이벤트", href: "/event" },
];

const SearchModal = ({ onClose }) => {
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  // 열리면 자동 포커스
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // ESC 키로 닫기
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // 검색어 디바운스 처리
  useEffect(() => {
    if (!keyword.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const timer = setTimeout(() => {
      fetch(
        `${API_SERVER_HOST}/api/search/products?searchKeyword=${encodeURIComponent(keyword.trim())}`
      )
        .then((res) => res.json())
        .then((data) => setResults(data.content || []))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 300);

    return () => clearTimeout(timer);
  }, [keyword]);

  return (
    <div className="fixed inset-0 z-50" onClick={onClose}>
      {/* 배경 오버레이 */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      {/* 검색 패널 */}
      <div
        className="relative bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 검색 입력창 */}
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-4 flex items-center gap-3">
          <MagnifyingGlassIcon className="w-5 h-5 text-stone-400 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="검색어를 입력하세요"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="flex-1 text-base text-stone-900 placeholder:text-stone-400 focus:outline-none bg-transparent"
          />
          {keyword && (
            <button
              onClick={() => setKeyword("")}
              className="p-1 text-stone-300 hover:text-stone-500 transition-colors"
            >
              <XMarkIcon className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 transition-colors ml-1"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* 구분선 */}
        <div className="border-t border-stone-100" />

        {/* 검색 결과 or 빠른 이동 */}
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          {keyword.trim() ? (
            <div className="py-2">
              <SearchDataList
                results={results}
                loading={loading}
                onClose={onClose}
              />
            </div>
          ) : (
            <div className="py-6">
              <p className="text-xs font-semibold text-stone-400 mb-3 tracking-widest uppercase">
                빠른 이동
              </p>
              <div className="flex gap-2 flex-wrap">
                {QUICKLINKS.map((link) => (
                  <Link
                    key={link.id}
                    to={link.href}
                    onClick={onClose}
                    className="inline-flex items-center bg-stone-50 hover:bg-orange-50 hover:text-orange-600 text-stone-600 text-sm font-medium px-4 py-2 rounded-full transition-colors"
                  >
                    {link.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchModal;
