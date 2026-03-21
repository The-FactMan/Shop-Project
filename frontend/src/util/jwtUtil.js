import axios from "axios"; // axios 기본 모듈
import { getCookie, setCookie } from "./cookieUtil"; // 쿠키 꺼내고 저장하는 함수들
import { API_SERVER_HOST } from "../api/productApi"; // 서버 주소

// accessToken이 만료됐을 때 → refreshToken으로 새 토큰 받는 함수
const refreshJWT = async (accessToken, refreshToken) => {
  const host = API_SERVER_HOST;
  const header = { headers: { Authorization: `Bearer ${accessToken}` } };

  const res = await axios.get(
    `${host}/api/member/refresh?refreshToken=${refreshToken}`,
    header
  );

  return res.data; // 새로운 토큰이 들어있음
};

// 서버에 요청 보내기 전에 실행됨 (요청 인터셉터)
const beforeReq = (config) => {
  const memberInfo = getCookie("member"); // 쿠키에서 로그인 정보 꺼냄

  if (!memberInfo) {
    // 로그인 정보 없으면 → 요청 막아버림
    return Promise.reject({
      response: {
        data: { error: "REQUIRE_LOGIN" }, // 로그인 필요하다는 에러 던짐
      },
    });
  }

  // accessToken 꺼내서 요청 헤더에 붙이기
  const { accessToken } = memberInfo;
  config.headers.Authorization = `Bearer ${accessToken}`;

  return config; // 수정된 요청 정보 넘기기
};

// 요청 실패했을 때 실행됨
const requestFail = (err) => {
  return Promise.reject(err); // 그냥 에러 넘김
};

// 서버 응답 받았을 때 실행됨 (응답 인터셉터)
const beforeRes = async (res) => {
  const data = res.data;

  // accessToken 만료된 경우
  if (data && data.error === "ERROR_ACCESS_TOKEN") {
    const memberCookieValue = getCookie("member"); // 쿠키에서 로그인 정보 꺼냄

    // 토큰 새로고침 시도
    const result = await refreshJWT(
      memberCookieValue.accessToken,
      memberCookieValue.refreshToken
    );

    // 새 토큰으로 쿠키 덮어쓰기
    memberCookieValue.accessToken = result.accessToken;
    memberCookieValue.refreshToken = result.refreshToken;
    setCookie("member", JSON.stringify(memberCookieValue), 1);

    // 원래 보냈던 요청 다시 보내기 (새 토큰으로)
    const originalRequest = res.config;
    originalRequest.headers.Authorization = `Bearer ${result.accessToken}`;
    return await axios(originalRequest);
  }

  return res; // 토큰 문제 없으면 응답 그대로 넘김
};

// 응답 실패했을 때 실행됨
const responseFail = (err) => {
  return Promise.reject(err); // 에러 넘김
};

// jwtAxios 라는 나만의 axios 인스턴스 하나 만들기
const jwtAxios = axios.create();

// 방금 만든 설정들을 axios에 연결
jwtAxios.interceptors.request.use(beforeReq, requestFail);
jwtAxios.interceptors.response.use(beforeRes, responseFail);

export default jwtAxios; // 이걸 다른 데서 가져다 쓰면 됨
