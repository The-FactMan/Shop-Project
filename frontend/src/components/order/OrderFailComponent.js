import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { XCircleIcon } from "@heroicons/react/24/outline";

export function OrderFailComponent() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const code = searchParams.get("code");
  const message = searchParams.get("message");

  return (
    <div className="bg-white min-h-screen flex flex-col items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center">

        {/* 실패 아이콘 */}
        <div className="mx-auto w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mb-6">
          <XCircleIcon className="w-10 h-10 text-red-400" />
        </div>

        <h1 className="text-2xl font-bold text-stone-900 mb-2">결제에 실패했습니다</h1>
        <p className="text-sm text-stone-500 mb-8">
          다시 시도하거나 고객센터로 문의해주세요.
        </p>

        {/* 오류 정보 */}
        {(code || message) && (
          <div className="bg-red-50 rounded-2xl border border-red-100 p-6 text-left space-y-3 mb-8">
            {code && (
              <div className="flex justify-between text-sm">
                <span className="text-stone-500">에러 코드</span>
                <span className="font-medium text-red-600">{code}</span>
              </div>
            )}
            {message && (
              <div className="flex justify-between text-sm gap-4">
                <span className="text-stone-500 flex-shrink-0">실패 사유</span>
                <span className="font-medium text-stone-700 text-right">{message}</span>
              </div>
            )}
          </div>
        )}

        {/* 버튼 */}
        <div className="flex flex-col gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-full flex items-center justify-center rounded-xl bg-stone-900 py-3.5 text-sm font-semibold text-white hover:bg-stone-700 transition-colors"
          >
            다시 시도하기
          </button>
          <Link
            to="/"
            className="text-sm text-stone-400 hover:text-stone-600 transition-colors"
          >
            홈으로 돌아가기 →
          </Link>
        </div>

      </div>
    </div>
  );
}
