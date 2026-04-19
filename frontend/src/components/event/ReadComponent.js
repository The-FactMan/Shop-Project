import { useEffect, useState } from "react";
import { getOne, getEventImageUrl } from "../../api/eventApi";
import useCustomMove from "../../hooks/useCustomMove";
import FetchingModal from "../common/FetchingModal";
import { useLocation } from "react-router-dom";
import { LinkIcon } from "@heroicons/react/24/outline";
import signinState from "../../atoms/signinState";
import { useRecoilValue } from "recoil";

const initState = {
  eno: 0,
  title: "",
  content: "",
  regdate: "",
  uploadFileNames: [],
};

const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}.${month}.${day}`;
};

const ReadComponent = ({ eno }) => {
  const location = useLocation();
  const [event, setEvent] = useState(initState);
  const [fetching, setFetching] = useState(false);
  const [copied, setCopied] = useState(false);
  const userInfo = useRecoilValue(signinState);
  const { moveToList, moveToModify } = useCustomMove();

  useEffect(() => {
    setFetching(true);
    getOne(eno).then((data) => {
      setEvent(data);
      setFetching(false);
    });
  }, [eno]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}${location.pathname}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // clipboard API 미지원 환경 무시
    }
  };

  const isAdmin =
    Array.isArray(userInfo.roleNames) &&
    (userInfo.roleNames.includes("ADMIN") ||
      userInfo.roleNames.includes("MANAGER"));

  return (
    <div className="bg-white min-h-screen w-full">
      {fetching && <FetchingModal />}

      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
        {/* 헤더 */}
        <div className="border-b border-stone-200 pb-8 mb-8">
          <div className="mb-2">
            <span className="inline-block bg-orange-50 text-orange-600 text-xs font-semibold px-3 py-1 rounded-full">
              이벤트
            </span>
          </div>
          <h1 className="text-2xl font-bold text-stone-900 mt-3 leading-snug">
            {event.title}
          </h1>
          <div className="flex items-center justify-between mt-3">
            <span className="text-sm text-stone-400">
              {formatDate(event.regdate)}
            </span>
            {/* 링크 복사 버튼 */}
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 text-xs text-stone-400 hover:text-orange-500 transition-colors"
            >
              <LinkIcon className="w-4 h-4" />
              {copied ? "복사됨!" : "링크 복사"}
            </button>
          </div>
        </div>

        {/* 본문 텍스트 */}
        {event.content && (
          <div className="mb-10">
            <p className="text-base text-stone-700 leading-8 whitespace-pre-wrap">
              {event.content}
            </p>
          </div>
        )}

        {/* 이벤트 이미지 */}
        {event.uploadFileNames.length > 0 && (
          <div className="flex flex-col items-center gap-4">
            {event.uploadFileNames.map((imgFile, i) => (
              <img
                key={i}
                alt={`이벤트 이미지 ${i + 1}`}
                className="w-full rounded-2xl"
                src={getEventImageUrl(imgFile)}
              />
            ))}
          </div>
        )}

        {/* 버튼 */}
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
              onClick={() => moveToModify(eno)}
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
