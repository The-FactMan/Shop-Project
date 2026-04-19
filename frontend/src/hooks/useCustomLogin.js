import { Navigate, createSearchParams, useNavigate } from "react-router-dom";
import { useRecoilState, useResetRecoilState } from "recoil";
import { loginPost } from "../api/memberApi";
import { removeCookie, setCookie } from "../util/cookieUtil";
import signinState from "../atoms/signinState";
import { cartState } from "../atoms/cartState";

const useCustomLogin = () => {
  const navigate = useNavigate();
  const [loginState, setLoginState] = useRecoilState(signinState);
  const resetState = useResetRecoilState(signinState);
  const resetCartState = useResetRecoilState(cartState);
  const isLogin = !!loginState.email;

  const doLogin = async (loginParam) => {
    const result = await loginPost(loginParam);
    if (!result) return null;
    saveAsCookie(result);
    return result;
  };

  const saveAsCookie = (data) => {
    if (!data) return;
    setCookie("member", JSON.stringify(data), 1);
    setLoginState(data);
  };

  const doLogout = () => {
    removeCookie("member");
    resetState();
    resetCartState();
  };

  const exceptionHandle = (ex) => {
    const errorMsg = ex?.response?.data?.error;
    const errorStr = createSearchParams({ error: errorMsg }).toString();

    if (errorMsg === "REQUIRE_LOGIN") {
      navigate({ pathname: "/member/login", search: errorStr });
      return;
    }

    if (errorMsg === "ERROR_ACCESSDENIED") {
      navigate({ pathname: "/member/login", search: errorStr });
      return;
    }
  };

  const moveToPath = (path) => {
    navigate({ pathname: path }, { replace: true });
  };

  const moveToLogin = () => {
    navigate({ pathname: "/member/login" }, { replace: true });
  };

  const moveToLoginReturn = () => {
    return <Navigate replace to="/member/login" />;
  };

  return {
    loginState,
    isLogin,
    doLogin,
    doLogout,
    moveToPath,
    moveToLogin,
    moveToLoginReturn,
    exceptionHandle,
    saveAsCookie,
  };
};

export default useCustomLogin;
