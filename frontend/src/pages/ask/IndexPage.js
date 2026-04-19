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

  const canWrite =
    Array.isArray(loginState.roleNames) && loginState.roleNames.length > 0;

  return (
    <BasicLayout>
      {/* 페이지 헤더 배너 */}
      <div className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-white to-stone-50 border-b border-stone-100">
        {/* 배경 장식 */}
        <div className="absolute -top-6 -right-6 w-52 h-52 bg-orange-100/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-36 w-36 h-36 bg-stone-100/60 rounded-full blur-2xl pointer-events-none" />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 flex items-center justify-between">
          <div>
            <span className="inline-block bg-orange-100 text-orange-600 text-xs font-semibold px-3 py-1 rounded-full mb-3 tracking-wide">
              INQUIRY
            </span>
            <h1 className="text-3xl font-bold text-stone-900">1:1 문의</h1>
            <p className="mt-2 text-sm text-stone-500 max-w-xs sm:max-w-sm">
              궁금하신 점을 남겨주시면 빠르게 답변드리겠습니다.
            </p>
          </div>
          {canWrite && (
            <button
              onClick={handleClickAdd}
              className="flex-shrink-0 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-stone-700 transition-colors"
            >
              문의하기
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
