// signinState.js (로그인 상태 관리 관련 설정 파일)
import { atom } from "recoil"; // 전역 상태 관리하는 recoil에서 atom이라는 함수를 불러와
import { getCookie } from "../util/cookieUtil"; // 쿠키에서 값 꺼내는 함수도 같이 불러오고

// 로그인 정보의 초기 상태 (아직 아무도 로그인 안 했을 때 기본값)
const initState = {
  email: "", // 이메일은 일단 비워두고
  pw: "", // 비번도 마찬가지로 비워놓고
  nickname: "", // 닉네임도 나중에 로그인하면 채워질 값
  phone: "", // 휴대폰 번호
  birth: "", // 생년월일
  useraddress: "", // 주소
  detailaddress: "", // 상세주소
  roleNames: [], // 유저 권한 같은 거 (ex. 관리자, 일반유저 등)
  social: false, // 소셜 로그인인지 아닌지 (기본은 false)
  accessToken: "", // 이건 로그인하고 받아오는 JWT 토큰
  refreshToken: "", // 이건 accessToken 재발급용 토큰
};

// 쿠키에 로그인 정보가 이미 있으면 꺼내서 쓰는 함수
const loadMemberCookie = () => {
  const memberInfo = getCookie("member"); // 'member'라는 이름으로 저장된 쿠키 꺼내기

  // 혹시 닉네임이 쿠키에 저장돼 있으면, 인코딩 된 거 풀어주기
  if (memberInfo && memberInfo.nickname) {
    memberInfo.nickname = decodeURIComponent(memberInfo.nickname); // 디코딩해서 다시 원래대로 돌려놓기
  }

  return memberInfo; // 최종적으로 로그인 정보 있으면 그걸 반환해줌
};

// 진짜 핵심! Recoil 상태 만들기
const signinState = atom({
  key: "signinState", // 이 리코일 상태의 고유 이름 (다른 상태랑 안 겹치게 고유하게 지어줘야 함)
  default: loadMemberCookie() || initState, 
  // 쿠키에 유저 정보가 있으면 그걸 기본값으로 사용,
  // 없으면 위에서 만든 빈 바구니(initState)를 기본값으로 써!
});

export default signinState; // 이제 이 signinState를 다른 파일에서도 쓸 수 있게 내보내기!
