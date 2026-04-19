import axios from "axios";
import jwtAxios from "../util/jwtUtil";

// 백엔드 API 서버 주소
// 환경변수가 설정되어 있으면 그 값을 사용하고, 없으면 로컬 기본값을 사용
export const API_SERVER_HOST = process.env.REACT_APP_API_SERVER_HOST || "http://localhost:8081";

export const getProductImageUrl = (fileName) => {
  if (!fileName) return "";
  return `${API_SERVER_HOST}/api/products/view/${encodeURIComponent(fileName)}`;
};

const host = `${API_SERVER_HOST}/api/products`;

export const postAdd = async (product) => {
  const header = { headers: { "Content-Type": "multipart/form-data" } };
  const res = await jwtAxios.post(`${host}/`, product, header);
  return res.data;
};

export const getListOne = async (pageParam) => {
  const { page, size } = pageParam;
  const res = await axios.get(`${host}/list/one`, {
    params: { page: page, size: size },
  });
  return res.data;
};

export const getListSet = async (pageParam) => {
  const { page, size } = pageParam;
  const res = await axios.get(`${host}/list/set`, {
    params: { page: page, size: size },
  });
  return res.data;
};

export const getListAll = async (pageParam) => {
  const { page, size } = pageParam;
  const res = await axios.get(`${host}/list/all`, {
    params: { page: page, size: size },
  });
  return res.data;
};

export const getOne = async (pno) => {
  const res = await axios.get(`${host}/${pno}`);
  return res.data;
};

export const putOne = async (pno, product) => {
  const header = { headers: { "Content-Type": "multipart/form-data" } };
  const res = await jwtAxios.put(`${host}/${pno}`, product, header);
  return res.data;
};

export const deleteOne = async (pno) => {
  const res = await jwtAxios.delete(`${host}/${pno}`);
  return res.data;
};
