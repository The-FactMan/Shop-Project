import { useSearchParams } from "react-router-dom";
import useCustomLogin from "../../hooks/useCustomLogin";
import { useEffect } from "react";
import { getAccessToken, getMemberWithAccessToken } from "../../api/kakaoApi";

const KakaoRedirectPage = () => {
  const [searchParams] = useSearchParams();
  const { moveToPath, saveAsCookie } = useCustomLogin();
  const authCode = searchParams.get("code");

  useEffect(() => {
    if (!authCode) return;

    getAccessToken(authCode).then((accessToken) => {
      if (!accessToken) return;

      getMemberWithAccessToken(accessToken).then((memberInfo) => {
        if (!memberInfo) return;
        saveAsCookie(memberInfo);
        moveToPath("/");
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authCode]);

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
