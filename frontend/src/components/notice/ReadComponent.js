import { getOne, getNoticeImageUrl } from "../../api/noticeApi";
import { useEffect, useState } from "react";
import useCustomMove from "../../hooks/useCustomMove";
import FetchingModal from "../common/FetchingModal";
import signinState from "../../atoms/signinState";
import { useRecoilValue } from "recoil";

const initState = {
  ntitle: "",
  nwriter: "",
  ncontent: "",
  ndesc: "",
  noticeUploadFileNames: [],
  roleNames: [],
};

const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = `0${date.getMonth() + 1}`.slice(-2);
  const day = `0${date.getDate()}`.slice(-2);
  return `${year}.${month}.${day}`;
};

const ReadComponent = ({ nno }) => {
  const [notice, setNotice] = useState(initState);
  const userInfo = useRecoilValue(signinState);
  const { moveToList, moveToModify } = useCustomMove();
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    setFetching(true);
    getOne(nno).then((data) => {
      setNotice(data);
      setFetching(false);
    });
  }, [nno]);

  const isAdmin =
    Array.isArray(userInfo.roleNames) &&
    (userInfo.roleNames.includes("ADMIN") || userInfo.roleNames.includes("MANAGER"));

  return (
    <div className="bg-white min-h-screen">
      {fetching && <FetchingModal />}
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="border-b border-stone-200 pb-8 mb-8">
          <div className="mb-2">
            <span className="inline-block bg-orange-50 text-orange-600 text-xs font-semibold px-3 py-1 rounded-full">
              공지사항
            </span>
          </div>
          <h1 className="text-2xl font-bold text-stone-900 mt-3">{notice.ntitle}</h1>
          <div className="flex items-center gap-4 mt-3 text-sm text-stone-400">
            {notice.nwriter && <span>{notice.nwriter}</span>}
            {notice.regDate && <span>{formatDate(notice.regDate)}</span>}
          </div>
        </div>

        <div className="prose prose-stone max-w-none">
          <p className="text-base text-stone-700 leading-relaxed whitespace-pre-wrap">
            {notice.ncontent}
          </p>
        </div>

        {notice.noticeUploadFileNames.length > 0 && (
          <div className="mt-10 space-y-4">
            {notice.noticeUploadFileNames.map((imgFile, i) => (
              <img
                key={i}
                alt="공지사항 이미지"
                className="w-full rounded-xl"
                src={getNoticeImageUrl(imgFile)}
              />
            ))}
          </div>
        )}

        <div className="mt-12 flex justify-between items-center pt-6 border-t border-stone-100">
          <button
            type="button"
            className="rounded-xl border border-stone-200 px-5 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
            onClick={moveToList}
          >
            ← 목록으로
          </button>
          {isAdmin && (
            <button
              type="button"
              className="rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-700 transition-colors"
              onClick={() => moveToModify(nno)}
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
