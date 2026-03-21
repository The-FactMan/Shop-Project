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
  // 로그인 정보를 담기 위한 변수
  const [loginParam, setLoginParam] = useState({ ...initState });

  // 커스텀 훅에서 로그인 처리 및 페이지 이동 함수를 꺼내옴
  const { doLogin, moveToPath } = useCustomLogin();

  // 페이지 이동을 위한 React Router 훅
  const navigate = useNavigate();

  // 입력란의 값이 바뀔 때마다 loginParam 상태를 최신화
  const handleChange = (e) => {
    setLoginParam((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // 로그인 버튼 클릭 또는 폼 제출 시 실행
  const handleSubmit = async (e) => {
    // form의 기본 동작(새로고침/서버 전송)을 막고, JS 함수만 실행되도록 함
    e.preventDefault();

    try {
      // doLogin 함수를 호출하여 로그인 요청
      const response = await doLogin(loginParam);

      if (!response) {
        alert("서버 응답이 없습니다. 다시 시도해주세요.");
        return;
      }

      if (response?.error) {
        alert("사용자를 찾을 수 없습니다.");
        moveToPath("/member/login");
        return;
      }

      alert("로그인 성공");
      moveToPath("/");
    } catch (error) {
      console.error("로그인 중 오류 발생:", error);
      alert("로그인 중 오류가 발생했습니다. 다시 시도해주세요.");
    }
  };

  // 회원가입 버튼 클릭 시 회원가입 페이지로 이동
  const handleClickJoin = () => {
    navigate("/member/join");
  };

  return (
    <div className="flex min-h-full flex-1 flex-col justify-center px-6 py-12 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-lg">
        <Link to="/" className="-m-1.5 p-1.5">
          <img
            className="mx-auto h-10 w-auto"
            src="/img/logo.png"
            alt="Your Company"
          />
        </Link>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
        <form className="space-y-6" method="POST" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium leading-6 text-gray-900"
            >
              Email address
            </label>
            <div className="mt-2">
              <input
                name="email"
                type={"text"}
                value={loginParam.email}
                onChange={handleChange}
                required
                className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="block text-sm font-medium leading-6 text-gray-900"
              >
                Password
              </label>
              <div className="text-sm">
                <Link
                  to="#"
                  className="font-semibold text-orange-400 hover:text-orange-300"
                >
                  Forgot password?
                </Link>
              </div>
            </div>
            <div className="mt-2">
              <input
                name="pw"
                type={"password"}
                value={loginParam.pw}
                onChange={handleChange}
                className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="flex w-full justify-center rounded-md bg-orange-300 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-orange-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              로그인
            </button>
          </div>
        </form>

        <p className="mt-10 text-center text-sm text-gray-500">
          회원이 아니세요?{" "}
          <Link
            onClick={handleClickJoin}
            className="font-semibold leading-6 text-orange-400 hover:text-orange-00"
          >
            회원가입 하기
          </Link>
        </p>
        <div className="mt-10">
          <KakaoLoginComponent></KakaoLoginComponent>
        </div>
      </div>
    </div>
  );
};

export default LoginComponent;
