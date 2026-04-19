import useCustomMove from "../../hooks/useCustomMove";
import FetchingModal from "../common/FetchingModal";
import PageComponent from "../common/PageComponent";
import { useEffect, useState } from "react";
import { getList } from "../../api/noticeApi";
import { ChevronRightIcon } from "@heroicons/react/20/solid";

const initState = {
  dtoList: [],
  pageNumList: [],
  pageRequestDTO: null,
  prev: false,
  prevPage: 0,
  nextPage: 0,
  next: false,
  totalCount: 0,
  totalPage: 0,
  current: 0,
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = `0${date.getMonth() + 1}`.slice(-2);
  const day = `0${date.getDate()}`.slice(-2);
  return `${year}.${month}.${day}`;
};

const ListComponent = () => {
  const { page, size, refresh, moveToList, moveToRead } = useCustomMove();
  const [serverData, setServerData] = useState(initState);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    setFetching(true);
    getList({ page, size }).then((data) => {
      setServerData(data);
      setFetching(false);
    });
  }, [page, size, refresh]);

  return (
    <div className="bg-white min-h-screen w-full">
      {fetching && <FetchingModal />}
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">

        {serverData.dtoList.length === 0 && !fetching ? (
          <div className="py-20 text-center text-stone-400 text-sm">
            등록된 공지사항이 없습니다.
          </div>
        ) : (
          <>
            {/* ── 데스크탑 테이블 ── */}
            <div className="hidden sm:block rounded-2xl border border-stone-100 overflow-hidden">
              {/* 테이블 헤더 */}
              <div className="grid grid-cols-[64px_1fr_110px] bg-stone-50 border-b border-stone-100 px-5 py-3">
                <span className="text-xs font-semibold text-stone-400 text-center">번호</span>
                <span className="text-xs font-semibold text-stone-400 pl-2">제목</span>
                <span className="text-xs font-semibold text-stone-400 text-right">날짜</span>
              </div>
              {/* 테이블 로우 */}
              {serverData.dtoList.map((notice, index) => (
                <div
                  key={notice.nno}
                  className="grid grid-cols-[64px_1fr_110px] items-center px-5 py-4 border-b border-stone-50 last:border-b-0 hover:bg-orange-50/50 cursor-pointer transition-colors group"
                  onClick={() => moveToRead(notice.nno)}
                >
                  <span className="text-sm text-stone-400 text-center">
                    {serverData.totalCount - (serverData.current - 1) * size - index}
                  </span>
                  <span className="text-sm font-medium text-stone-800 group-hover:text-orange-500 transition-colors truncate pl-2">
                    {notice.ntitle}
                  </span>
                  <span className="text-xs text-stone-400 text-right">
                    {formatDate(notice.regDate)}
                  </span>
                </div>
              ))}
            </div>

            {/* ── 모바일 카드 ── */}
            <div className="sm:hidden divide-y divide-stone-100 border border-stone-100 rounded-2xl overflow-hidden">
              {serverData.dtoList.map((notice) => (
                <div
                  key={notice.nno}
                  className="flex items-center gap-3 px-4 py-4 bg-white hover:bg-orange-50/50 active:bg-orange-50 cursor-pointer transition-colors"
                  onClick={() => moveToRead(notice.nno)}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stone-800 truncate mb-1">
                      {notice.ntitle}
                    </p>
                    <p className="text-xs text-stone-400">{formatDate(notice.regDate)}</p>
                  </div>
                  <ChevronRightIcon className="w-4 h-4 text-stone-300 flex-shrink-0" />
                </div>
              ))}
            </div>
          </>
        )}

        <div className="mt-8">
          <PageComponent serverData={serverData} movePage={moveToList} />
        </div>
      </div>
    </div>
  );
};

export default ListComponent;
