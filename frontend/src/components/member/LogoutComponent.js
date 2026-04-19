import { useNavigate } from "react-router-dom";
import useCustomLogin from "../../hooks/useCustomLogin";
import { Link } from "react-router-dom";
import { ArrowRightStartOnRectangleIcon } from "@heroicons/react/24/outline";

const LogoutComponent = () => {
  const { doLogout, moveToPath } = useCustomLogin();
  const navigate = useNavigate();

  const handleClickLogout = () => {
    doLogout();
    moveToPath("/");
    window.location.reload();
  };

  return (
    <div className="bg-white min-h-screen flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-sm">

        {/* 로고 */}
        <div className="text-center mb-8">
          <Link to="/">
            <img className="mx-auto h-10 w-auto" src="/img/logo.png" alt="BelleAnge" />
          </Link>
        </div>

        {/* 카드 */}
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-8 text-center">
          {/* 아이콘 */}
          <div className="mx-auto w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center mb-5">
            <ArrowRightStartOnRectangleIcon className="w-7 h-7 text-stone-500" />
          </div>

          <h1 className="text-xl font-bold text-stone-900 mb-2">로그아웃</h1>
          <p className="text-sm text-stone-500 mb-8">
            정말 로그아웃 하시겠습니까?
          </p>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex-1 rounded-xl border border-stone-200 py-3 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
            >
              취소
            </button>
            <button
              type="button"
              onClick={handleClickLogout}
              className="flex-1 rounded-xl bg-stone-900 py-3 text-sm font-semibold text-white hover:bg-stone-700 transition-colors"
            >
              로그아웃
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LogoutComponent;
