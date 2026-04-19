import { useState } from "react";
import useCustomLogin from "../../hooks/useCustomLogin";
import { Link, useNavigate } from "react-router-dom";
import KakaoLoginComponent from "./kakaoLoginComponent";

const initState = {
  email: "",
  pw: "",
  roleNames: [],
};

const LoginComponent = () => {
  const [loginParam, setLoginParam] = useState({ ...initState });
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const { doLogin, moveToPath } = useCustomLogin();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setErrorMsg("");
    setLoginParam((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!loginParam.email) {
      setErrorMsg("이메일을 입력해주세요.");
      return;
    }
    if (!loginParam.pw) {
      setErrorMsg("비밀번호를 입력해주세요.");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const response = await doLogin(loginParam);

      if (!response) {
        setErrorMsg("서버 응답이 없습니다. 잠시 후 다시 시도해주세요.");
        return;
      }

      if (response?.error) {
        setErrorMsg("이메일 또는 비밀번호가 올바르지 않습니다.");
        return;
      }

      moveToPath("/");
    } catch (error) {
      setErrorMsg("로그인 중 오류가 발생했습니다. 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center px-6 py-12 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-sm">
        <Link to="/" className="flex justify-center">
          <img className="h-10 w-auto" src="/img/logo.png" alt="BelleAnge" />
        </Link>
        <h2 className="mt-6 text-center text-2xl font-bold tracking-tight text-stone-900">
          로그인
        </h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-sm">
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-stone-700 mb-1.5">
              이메일
            </label>
            <input
              id="email"
              name="email"
              type="text"
              autoComplete="email"
              value={loginParam.email}
              onChange={handleChange}
              placeholder="이메일을 입력하세요"
              className="block w-full rounded-xl border border-stone-200 px-4 py-3 text-stone-900 placeholder:text-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="pw" className="block text-sm font-medium text-stone-700">
                비밀번호
              </label>
              <Link to="#" className="text-xs font-medium text-orange-500 hover:text-orange-400 transition-colors">
                비밀번호 찾기
              </Link>
            </div>
            <input
              id="pw"
              name="pw"
              type="password"
              autoComplete="current-password"
              value={loginParam.pw}
              onChange={handleChange}
              placeholder="비밀번호를 입력하세요"
              className="block w-full rounded-xl border border-stone-200 px-4 py-3 text-stone-900 placeholder:text-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition"
            />
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center rounded-xl bg-stone-900 px-4 py-3.5 text-sm font-semibold text-white hover:bg-stone-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "로그인 중..." : "로그인"}
          </button>
        </form>

        <div className="mt-5">
          <KakaoLoginComponent />
        </div>

        <p className="mt-6 text-center text-sm text-stone-500">
          아직 회원이 아니신가요?{" "}
          <Link
            to="/member/join"
            className="font-semibold text-orange-500 hover:text-orange-400 transition-colors"
          >
            회원가입
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginComponent;
