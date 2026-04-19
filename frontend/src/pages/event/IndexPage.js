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

  const canWriter =
    Array.isArray(loginState.roleNames) &&
    (loginState.roleNames.includes("ADMIN") ||
      loginState.roleNames.includes("MANAGER"));

  return (
    <BasicLayout>
      {/* 페이지 헤더 배너 */}
      <div className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-white to-stone-50 border-b border-stone-100">
        {/* 배경 장식 */}
        <div className="absolute -top-6 -right-6 w-56 h-56 bg-orange-100/50 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-40 w-32 h-32 bg-stone-200/40 rounded-full blur-2xl pointer-events-none" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 flex items-center justify-between">
          <div>
            <span className="inline-block bg-orange-100 text-orange-600 text-xs font-semibold px-3 py-1 rounded-full mb-3 tracking-wide">
              EVENTS
            </span>
            <h1 className="text-3xl font-bold text-stone-900">이벤트</h1>
            <p className="mt-2 text-sm text-stone-500 max-w-xs sm:max-w-sm">
              벨앙주의 특별한 이벤트를 확인하세요.
            </p>
          </div>
          {canWriter && (
            <button
              type="button"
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
