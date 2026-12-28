import { useEffect, useState } from "react";
import { getOne } from "../../api/askApi";
import useCustomMove from "../../hooks/useCustomMove";
import signinState from "../../atoms/signinState";
import { useRecoilValue } from "recoil";
import { LockClosedIcon } from "@heroicons/react/20/solid";

const initState = {
  ano: "",
  title: "",
  text: "",
  writer: "",
  secret: false,
  regDate: "",
  modDate: "",
};

const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = `0${date.getMonth() + 1}`.slice(-2);
  const day = `0${date.getDate()}`.slice(-2);
  return `${year}.${month}.${day}`;
};

const ReadComponent = ({ ano }) => {
  const [ask, setAsk] = useState(initState);
  const [errorMsg, setErrorMsg] = useState("");
  const userInfo = useRecoilValue(signinState);
  const { moveToList, moveToModify } = useCustomMove();

  useEffect(() => {
    getOne(ano)
      .then((data) => {
        setAsk(data);
        setErrorMsg("");
      })
      .catch((error) =>
        setErrorMsg(error.response?.data?.msg || "문의를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.")
      );
  }, [ano]);

  const isAdminOrManager =
    Array.isArray(userInfo.roleNames) &&
    (userInfo.roleNames.includes("ADMIN") || userInfo.roleNames.includes("MANAGER"));

  const showModifyButton =
    userInfo.email && (isAdminOrManager || userInfo.email === ask.writer);

  return (
    <div className="bg-white min-h-screen w-full">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
        {/* 제목 영역 */}
        <div className="border-b border-stone-200 pb-8 mb-8">
          <div className="mb-2">
            <span className="inline-flex items-center gap-1.5 bg-stone-100 text-stone-600 text-xs font-semibold px-3 py-1 rounded-full">
              {ask.secret && <LockClosedIcon className="w-3 h-3" />}
              1:1 문의
            </span>
          </div>
          <h1 className="text-2xl font-bold text-stone-900 mt-3">{ask.title}</h1>
          <div className="flex items-center gap-4 mt-3 text-sm text-stone-400">
            <span>{ask.writer ? ask.writer.split("@")[0] : ""}</span>
            {ask.regDate && <span>{formatDate(ask.regDate)}</span>}
          </div>
        </div>

        {/* 본문 */}
        <div className="min-h-[200px]">
          <p className="text-base text-stone-700 leading-8 whitespace-pre-wrap">
            {errorMsg || ask.text}
          </p>
        </div>

        {/* 버튼 */}
        <div className="mt-12 flex justify-between items-center pt-6 border-t border-stone-100">
          <button
            type="button"
            className="rounded-xl border border-stone-200 px-5 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
            onClick={moveToList}
          >
            ← 목록으로
          </button>
          {showModifyButton && (
            <button
              type="button"
              className="rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-700 transition-colors"
              onClick={() => moveToModify(ano)}
            >
              수정
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReadComponent;
