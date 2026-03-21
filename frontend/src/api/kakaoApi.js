import axios from "axios"; // HTTP 요청을 보내기 위해 axios 라이브러리를 가져옴
import { API_SERVER_HOST } from "./productApi"; // 백엔드 API 서버 주소를 가져옴

// 카카오 OAuth 관련 설정값
// ⚠️ 실제 배포 시에는 .env 파일의 환경변수를 사용하는 것을 권장합니다
const rest_api_key = process.env.REACT_APP_KAKAO_REST_API_KEY; // 카카오 REST API 키 (환경변수에서 로드)
const redirect_uri = process.env.REACT_APP_KAKAO_REDIRECT_URI || `http://localhost:3000/member/kakao`; // 카카오 로그인 후 리디렉션될 URI
const auth_code_path = `https://kauth.kakao.com/oauth/authorize`; // 카카오 로그인 요청 URL
const access_token_url = `https://kauth.kakao.com/oauth/token`; // 카카오에서 액세스 토큰을 받는 URL

// 카카오 로그인 페이지로 이동할 수 있는 링크를 생성하는 함수
export const getKakaoLoginLink = () => {
  // 카카오 로그인 요청 URL을 조합하여 로그인 페이지로 이동할 링크 만들기
  const kakaoURL = `${auth_code_path}?client_id=${rest_api_key}&redirect_uri=${redirect_uri}&response_type=code`;
  return kakaoURL; // 최종적으로 생성된 카카오 로그인 URL 반환
};

// 액세스 토큰을 이용해 백엔드에서 카카오 회원 정보를 가져오는 함수
export const getMemberWithAccessToken = async (accessToken) => {
  try {
    // 백엔드 API로 액세스 토큰을 보내서 카카오 회원 정보 요청
    const res = await axios.get(
      `${API_SERVER_HOST}/api/member/kakao?accessToken=${accessToken}`
    );
    return res.data; // 받은 회원 정보 반환
  } catch (error) {
    console.error("[ERROR] 회원 정보 요청 중 오류 발생:", error.message);
    throw error;
  }
};

// 카카오 로그인 후 받은 인증 코드(authCode)를 이용해 액세스 토큰을 요청하는 함수
export const getAccessToken = async (authCode) => {
  // 카카오 서버에 요청할 때 필요한 HTTP 헤더 설정
  const headers = {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  };

  // 액세스 토큰을 요청하기 위한 파라미터 설정 (authCode와 필요한 정보 포함)
  const params = new URLSearchParams({
    grant_type: "authorization_code", // 인증 코드 방식으로 액세스 토큰을 요청
    client_id: rest_api_key, // 카카오 REST API 키
    redirect_uri: redirect_uri, // 리디렉션 URI
    code: authCode, // 카카오 로그인 후 받은 인증 코드
  }).toString();

  try {
    // 카카오 서버로 액세스 토큰 요청
    const res = await axios.post(access_token_url, params, headers);
    return res.data.access_token; // 받은 액세스 토큰 반환
  } catch (error) {
    console.error("[ERROR] 액세스 토큰 요청 중 오류 발생:", error.message);
    throw error;
  }
};
