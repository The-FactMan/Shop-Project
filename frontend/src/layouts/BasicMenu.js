import { Dialog, Disclosure, Popover, Transition } from "@headlessui/react";
import { ChevronDownIcon } from "@heroicons/react/20/solid";
import {
  Bars3Icon,
  MagnifyingGlassIcon,
  ShoppingBagIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { Fragment, useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import useCustomCart from "../hooks/useCustomCart";
import useCustomLogin from "../hooks/useCustomLogin";
import SearchDataList from "../pages/search/SearchDataList";
import { API_SERVER_HOST } from "../api/productApi";

const navProducts = [
  { name: "전체 상품", href: "/products/list" },
  { name: "단일 상품", href: "/products/onelist" },
  { name: "세트 상품", href: "/products/setlist" },
];

const community = [
  { name: "공지사항", href: "/notice" },
  { name: "1:1 문의", href: "/ask" },
];

const mypage = [
  { name: "주문 내역", href: "/order/list" },
  { name: "회원정보 변경", href: "/member/modify" },
];

const QUICKLINKS = [
  { name: "전체 상품", href: "/products/list" },
  { name: "단일 상품", href: "/products/onelist" },
  { name: "세트 상품", href: "/products/setlist" },
  { name: "이벤트", href: "/event" },
];

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function BasicMenu() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const searchInputRef = useRef(null);

  const { loginState } = useCustomLogin();
  const { cartItems } = useCustomCart();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  const openSearch = () => setSearchOpen(true);

  const closeSearch = () => {
    setSearchOpen(false);
    setKeyword("");
    setSearchResults([]);
  };

  // 검색 열리면 자동 포커스
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 30);
    }
  }, [searchOpen]);

  // ESC 키로 검색 닫기
  useEffect(() => {
    if (!searchOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [searchOpen]);

  // 검색어 디바운스
  useEffect(() => {
    if (!keyword.trim()) {
      setSearchResults([]);
      setSearchLoading(false);
      return;
    }
    setSearchLoading(true);
    const timer = setTimeout(() => {
      fetch(
        `${API_SERVER_HOST}/api/search/products?searchKeyword=${encodeURIComponent(keyword.trim())}`
      )
        .then((r) => r.json())
        .then((d) => setSearchResults(d.content || []))
        .catch(() => setSearchResults([]))
        .finally(() => setSearchLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [keyword]);

  return (
    <>
      {/* 검색 배경 오버레이 */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20"
          onClick={closeSearch}
        />
      )}

      {/* 상단 공지 배너 */}
      <div className="bg-stone-800 text-white text-xs text-center py-2 tracking-widest font-light">
        30,000원 이상 구매 시 무료배송 &nbsp;|&nbsp; 주문 후 1~3일 내 발송
      </div>

      <header
        className={classNames(
          "bg-white sticky top-0 z-50 transition-shadow duration-300",
          scrolled ? "shadow-md" : "shadow-sm"
        )}
      >
        {searchOpen ? (
          /* ── 검색 모드 ── */
          <div className="mx-auto flex max-w-7xl items-center px-6 py-4 lg:px-8 gap-3">
            <MagnifyingGlassIcon className="w-5 h-5 text-stone-400 flex-shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="검색어를 입력하세요"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="flex-1 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none bg-transparent"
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
              onClick={closeSearch}
              className="flex items-center gap-1 text-sm text-stone-400 hover:text-stone-700 transition-colors ml-1"
            >
              <XMarkIcon className="w-5 h-5" />
              <span className="hidden sm:inline text-xs">닫기</span>
            </button>
          </div>
        ) : (
          /* ── 일반 네비게이션 ── */
          <nav
            className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8"
            aria-label="Global"
          >
            {/* 로고 */}
            <div className="flex lg:flex-1">
              <Link to="/" className="-m-1.5 p-1.5">
                <span className="sr-only">BelleAnge</span>
                <img className="h-8 w-auto" src="/img/logo.png" alt="BelleAnge 로고" />
              </Link>
            </div>

            {/* 데스크탑 네비게이션 */}
            <Popover.Group className="hidden xl:flex xl:gap-x-10">
              <Popover className="relative">
                <Popover.Button className="flex items-center gap-x-1 text-sm font-semibold leading-6 text-stone-700 hover:text-orange-500 transition-colors">
                  상품
                  <ChevronDownIcon className="h-4 w-4 flex-none text-stone-400" />
                </Popover.Button>
                <Transition
                  as={Fragment}
                  enter="transition ease-out duration-200"
                  enterFrom="opacity-0 translate-y-1"
                  enterTo="opacity-100 translate-y-0"
                  leave="transition ease-in duration-150"
                  leaveFrom="opacity-100 translate-y-0"
                  leaveTo="opacity-0 translate-y-1"
                >
                  <Popover.Panel className="absolute -left-8 top-full z-10 mt-3 w-48 overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-stone-900/5">
                    <div className="py-2">
                      {navProducts.map((item) => (
                        <Link
                          key={item.name}
                          to={item.href}
                          className="block px-5 py-3 text-sm font-medium text-stone-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                        >
                          {item.name}
                        </Link>
                      ))}
                    </div>
                  </Popover.Panel>
                </Transition>
              </Popover>

              <Link
                to="/brand"
                className="text-sm font-semibold leading-6 text-stone-700 hover:text-orange-500 transition-colors"
              >
                브랜드
              </Link>
              <Link
                to="/event"
                className="text-sm font-semibold leading-6 text-stone-700 hover:text-orange-500 transition-colors"
              >
                이벤트
              </Link>

              <Popover className="relative">
                <Popover.Button className="flex items-center gap-x-1 text-sm font-semibold leading-6 text-stone-700 hover:text-orange-500 transition-colors">
                  커뮤니티
                  <ChevronDownIcon className="h-4 w-4 flex-none text-stone-400" />
                </Popover.Button>
                <Transition
                  as={Fragment}
                  enter="transition ease-out duration-200"
                  enterFrom="opacity-0 translate-y-1"
                  enterTo="opacity-100 translate-y-0"
                  leave="transition ease-in duration-150"
                  leaveFrom="opacity-100 translate-y-0"
                  leaveTo="opacity-0 translate-y-1"
                >
                  <Popover.Panel className="absolute -left-8 top-full z-10 mt-3 w-40 overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-stone-900/5">
                    <div className="py-2">
                      {community.map((item) => (
                        <Link
                          key={item.name}
                          to={item.href}
                          className="block px-5 py-3 text-sm font-medium text-stone-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                        >
                          {item.name}
                        </Link>
                      ))}
                    </div>
                  </Popover.Panel>
                </Transition>
              </Popover>
            </Popover.Group>

            {/* 오른쪽 아이콘 영역 */}
            <div className="flex items-center gap-x-4">
              {/* 검색 버튼 */}
              <button
                onClick={openSearch}
                className="p-1.5 text-stone-500 hover:text-orange-500 transition-colors"
              >
                <span className="sr-only">검색</span>
                <MagnifyingGlassIcon className="h-5 w-5" />
              </button>

              {/* 장바구니 */}
              <Link
                to="/cart"
                className="relative p-1.5 text-stone-500 hover:text-orange-500 transition-colors"
              >
                <ShoppingBagIcon className="h-5 w-5" />
                {cartItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white">
                    {cartItems.length}
                  </span>
                )}
                <span className="sr-only">장바구니</span>
              </Link>

              {/* 로그인/마이페이지 (데스크탑) */}
              <div className="hidden lg:flex items-center gap-x-4">
                {!loginState.email ? (
                  <Link
                    to="/member/login"
                    className="text-sm font-semibold text-stone-700 hover:text-orange-500 transition-colors"
                  >
                    로그인
                  </Link>
                ) : (
                  <>
                    <Popover className="relative">
                      <Popover.Button className="flex items-center gap-x-1 text-sm font-semibold text-stone-700 hover:text-orange-500 transition-colors">
                        마이페이지
                        <ChevronDownIcon className="h-4 w-4 flex-none text-stone-400" />
                      </Popover.Button>
                      <Transition
                        as={Fragment}
                        enter="transition ease-out duration-200"
                        enterFrom="opacity-0 translate-y-1"
                        enterTo="opacity-100 translate-y-0"
                        leave="transition ease-in duration-150"
                        leaveFrom="opacity-100 translate-y-0"
                        leaveTo="opacity-0 translate-y-1"
                      >
                        <Popover.Panel className="absolute right-0 top-full z-10 mt-3 w-44 overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-stone-900/5">
                          <div className="py-2">
                            {mypage.map((item) => (
                              <Link
                                key={item.name}
                                to={item.href}
                                className="block px-5 py-3 text-sm font-medium text-stone-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                              >
                                {item.name}
                              </Link>
                            ))}
                          </div>
                        </Popover.Panel>
                      </Transition>
                    </Popover>

                    <Link
                      to="/member/logout"
                      className="text-sm font-semibold text-stone-500 hover:text-orange-500 transition-colors"
                    >
                      로그아웃
                    </Link>
                  </>
                )}
              </div>

              {/* 모바일 메뉴 버튼 */}
              <button
                type="button"
                className="xl:hidden -m-2 p-2 text-stone-600 hover:text-orange-500 transition-colors"
                onClick={() => setMobileMenuOpen(true)}
              >
                <span className="sr-only">메뉴 열기</span>
                <Bars3Icon className="h-6 w-6" />
              </button>
            </div>
          </nav>
        )}

        {/* ── 검색 결과 드롭다운 (헤더 바로 아래) ── */}
        {searchOpen && (
          <div className="absolute top-full left-0 right-0 bg-white border-t border-stone-100 shadow-xl">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
              {keyword.trim() ? (
                <div className="py-2">
                  <SearchDataList
                    results={searchResults}
                    loading={searchLoading}
                    onClose={closeSearch}
                  />
                </div>
              ) : (
                <div className="py-5">
                  <p className="text-xs font-semibold text-stone-400 mb-3 tracking-widest uppercase">
                    빠른 이동
                  </p>
                  <div className="flex flex-wrap gap-2 pb-2">
                    {QUICKLINKS.map((link) => (
                      <Link
                        key={link.name}
                        to={link.href}
                        onClick={closeSearch}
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
        )}

        {/* ── 모바일 메뉴 ── */}
        <Dialog as="div" className="xl:hidden" open={mobileMenuOpen} onClose={setMobileMenuOpen}>
          <div className="fixed inset-0 z-10 bg-black/20" />
          <Dialog.Panel className="fixed inset-y-0 right-0 z-10 w-full overflow-y-auto bg-white px-6 py-6 sm:max-w-sm sm:ring-1 sm:ring-stone-900/10">
            <div className="flex items-center justify-between mb-6">
              <Link to="/" className="-m-1.5 p-1.5">
                <span className="sr-only">BelleAnge</span>
                <img className="h-8 w-auto" src="/img/logo.png" alt="BelleAnge 로고" />
              </Link>
              <button
                type="button"
                className="-m-2.5 rounded-md p-2.5 text-stone-700"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="sr-only">메뉴 닫기</span>
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            <div className="divide-y divide-stone-100">
              <div className="space-y-1 pb-6">
                {/* 모바일 검색 */}
                <button
                  onClick={() => { setMobileMenuOpen(false); openSearch(); }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-3 text-base font-semibold text-stone-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                >
                  <MagnifyingGlassIcon className="h-5 w-5" />
                  검색
                </button>

                <Disclosure as="div">
                  {({ open }) => (
                    <>
                      <Disclosure.Button className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-base font-semibold text-stone-800 hover:bg-orange-50 hover:text-orange-600 transition-colors">
                        상품
                        <ChevronDownIcon className={classNames(open ? "rotate-180" : "", "h-5 w-5 transition-transform")} />
                      </Disclosure.Button>
                      <Disclosure.Panel className="mt-1 space-y-1 pl-3">
                        {navProducts.map((item) => (
                          <Link
                            key={item.name}
                            to={item.href}
                            className="block rounded-lg px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                          >
                            {item.name}
                          </Link>
                        ))}
                      </Disclosure.Panel>
                    </>
                  )}
                </Disclosure>

                <Link
                  to="/brand"
                  className="block rounded-xl px-3 py-3 text-base font-semibold text-stone-800 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                >
                  브랜드
                </Link>
                <Link
                  to="/event"
                  className="block rounded-xl px-3 py-3 text-base font-semibold text-stone-800 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                >
                  이벤트
                </Link>

                <Disclosure as="div">
                  {({ open }) => (
                    <>
                      <Disclosure.Button className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-base font-semibold text-stone-800 hover:bg-orange-50 hover:text-orange-600 transition-colors">
                        커뮤니티
                        <ChevronDownIcon className={classNames(open ? "rotate-180" : "", "h-5 w-5 transition-transform")} />
                      </Disclosure.Button>
                      <Disclosure.Panel className="mt-1 space-y-1 pl-3">
                        {community.map((item) => (
                          <Link
                            key={item.name}
                            to={item.href}
                            className="block rounded-lg px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                          >
                            {item.name}
                          </Link>
                        ))}
                      </Disclosure.Panel>
                    </>
                  )}
                </Disclosure>
              </div>

              <div className="space-y-1 pt-6">
                {!loginState.email ? (
                  <Link
                    to="/member/login"
                    className="block rounded-xl px-3 py-3 text-base font-semibold text-orange-500 hover:bg-orange-50 transition-colors"
                  >
                    로그인 →
                  </Link>
                ) : (
                  <>
                    <Disclosure as="div">
                      {({ open }) => (
                        <>
                          <Disclosure.Button className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-base font-semibold text-stone-800 hover:bg-orange-50 hover:text-orange-600 transition-colors">
                            마이페이지
                            <ChevronDownIcon className={classNames(open ? "rotate-180" : "", "h-5 w-5 transition-transform")} />
                          </Disclosure.Button>
                          <Disclosure.Panel className="mt-1 space-y-1 pl-3">
                            {mypage.map((item) => (
                              <Link
                                key={item.name}
                                to={item.href}
                                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                              >
                                {item.name}
                              </Link>
                            ))}
                          </Disclosure.Panel>
                        </>
                      )}
                    </Disclosure>
                    <Link
                      to="/member/logout"
                      className="block rounded-xl px-3 py-3 text-base font-semibold text-stone-500 hover:bg-stone-50 transition-colors"
                    >
                      로그아웃
                    </Link>
                  </>
                )}
              </div>
            </div>
          </Dialog.Panel>
        </Dialog>
      </header>
    </>
  );
}
