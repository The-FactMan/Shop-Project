import { Link, useSearchParams } from "react-router-dom";
import useCustomLogin from "../../hooks/useCustomLogin";
import { useEffect, useState } from "react";
import { getAccessToken, getMemberWithAccessToken } from "../../api/kakaoApi";

const KakaoRedirectPage = () => {
  const [searchParams] = useSearchParams();
  const { moveToPath, saveAsCookie } = useCustomLogin();
  const authCode = searchParams.get("code");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!authCode) {
      setErrorMsg("카카오 로그인이 취소되었습니다.");
      return;
    }

    getAccessToken(authCode)
      .then((accessToken) => getMemberWithAccessToken(accessToken))
      .then((memberInfo) => {
        saveAsCookie(memberInfo);
        moveToPath("/");
      })
      .catch((error) =>
        setErrorMsg(error.response?.data?.msg || "카카오 로그인에 실패했습니다. 다시 시도해주세요.")
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authCode]);

  if (errorMsg) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p role="alert" className="text-sm text-stone-600">{errorMsg}</p>
        <Link to="/member/login" className="text-sm font-semibold text-orange-500">
          로그인 화면으로
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-stone-200 border-t-orange-500 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-stone-500">카카오 로그인 처리 중...</p>
      </div>
    </div>
  );
};

export default KakaoRedirectPage;
