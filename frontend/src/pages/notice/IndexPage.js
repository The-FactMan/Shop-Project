import { Outlet, useNavigate } from "react-router-dom";
import BasicLayout from "../../layouts/BasicLayout";
import { useCallback } from "react";
import useCustomLogin from "../../hooks/useCustomLogin";

const IndexPage = () => {
  const navigate = useNavigate();

  const handleClickAdd = useCallback(() => {
    navigate({ pathname: "add" });
  }, [navigate]);

  const { loginState } = useCustomLogin();

  const canNoticeAdd =
    Array.isArray(loginState.roleNames) &&
    (loginState.roleNames.includes("ADMIN") ||
      loginState.roleNames.includes("MANAGER"));

  return (
    <BasicLayout>
      {/* 페이지 헤더 배너 */}
      <div className="relative overflow-hidden bg-gradient-to-br from-stone-50 via-white to-orange-50 border-b border-stone-100">
        {/* 배경 장식 */}
        <div className="absolute -top-8 -right-8 w-48 h-48 bg-stone-200/50 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-24 w-28 h-28 bg-orange-100/40 rounded-full blur-2xl pointer-events-none" />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 flex items-center justify-between">
          <div>
            <span className="inline-block bg-stone-100 text-stone-500 text-xs font-semibold px-3 py-1 rounded-full mb-3 tracking-wide">
              NOTICE
            </span>
            <h1 className="text-3xl font-bold text-stone-900">공지사항</h1>
            <p className="mt-2 text-sm text-stone-500 max-w-xs sm:max-w-sm">
              벨앙주의 새로운 소식을 확인하세요.
            </p>
          </div>
          {canNoticeAdd && (
            <button
              onClick={handleClickAdd}
              className="flex-shrink-0 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-stone-700 transition-colors"
            >
              글쓰기
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap w-full">
        <Outlet />
      </div>
    </BasicLayout>
  );
};

export default IndexPage;
