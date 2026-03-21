import axios from "axios";
import { API_SERVER_HOST } from "./productApi";

import jwtAxios from "../util/jwtUtil";

const host = `${API_SERVER_HOST}/api/member`;

export const loginPost = async (loginParam) => {
  // FormData는 application/x-www-form-urlencoded 형식으로 전송해야 Spring Security가 인식함
  const header = { headers: { "Content-Type": "application/x-www-form-urlencoded" } };

  const form = new FormData();
  form.append("username", loginParam.email);
  form.append("password", loginParam.pw);

  const res = await axios.post(`${host}/login`, form, header);
  return res.data;
};

export const joinPost = async (joinParam) => {
  try {
    const res = await axios.post(`${host}/join`, joinParam, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    return res.data;
  } catch (error) {
    console.error("회원가입 요청 중 오류 발생:", error);
    throw error;
  }
};

export const modifyMember = async (member) => {
  const res = await jwtAxios.put(`${host}/modify`, member);
  return res.data;
};

export const getMember = async (email) => {
  try {
    const response = await jwtAxios.get(`${host}/${email}`);
    return response.data;
  } catch (error) {
    console.error("회원 정보 조회 중 오류 발생:", error);
    throw error;
  }
};
