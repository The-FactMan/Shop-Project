import useCustomMove from "../../hooks/useCustomMove";
import PageComponent from "../common/PageComponent";
import PasswordCheckModal from "../common/PasswordCheckModal";
import signinState from "../../atoms/signinState";
import { useRecoilValue } from "recoil";
import { useEffect, useState } from "react";
import { getList } from "../../api/askApi";
import { LockClosedIcon, ChevronRightIcon } from "@heroicons/react/20/solid";

const initState = {
  dtoList: [],
  pageNumList: [],
  pageRequestDTO: null,
  prev: false,
  next: false,
  totalCount: 0,
  prevPage: 0,
  nextPage: 0,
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
  const [listData, setListData] = useState(initState);
  const [selectAno, setSelectAno] = useState(null);
  const [show, setShow] = useState(false);
  const userInfo = useRecoilValue(signinState);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    getList({ page, size }).then((data) => {
      setServerData(data);
      setListData(data);
    });
  }, [page, size, refresh]);

  const isAdminOrManager =
    Array.isArray(userInfo.roleNames) &&
    (userInfo.roleNames.includes("ADMIN") || userInfo.roleNames.includes("MANAGER"));

  const handleClickAsk = (ano) => {
    const selectPost = serverData.dtoList.find((post) => post.ano === ano);
    if ((selectPost && !selectPost.password) || isAdminOrManager) {
      moveToRead(ano);
    } else {
      setSelectAno(ano);
      setShow(true);
    }
  };

  const onClose = () => setShow(false);

  return (
    <div className="bg-white min-h-screen w-full">
      {show && (
        <PasswordCheckModal
          moveToRead={moveToRead}
          listData={listData}
          selectAno={selectAno}
          show={show}
          onClose={onClose}
        />
      )}

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">

        {serverData.dtoList.length === 0 ? (
          <div className="py-20 text-center text-stone-400 text-sm">
            등록된 문의사항이 없습니다.
          </div>
        ) : (
          <>
            {/* ── 데스크탑 테이블 ── */}
            <div className="hidden sm:block rounded-2xl border border-stone-100 overflow-hidden">
              {/* 테이블 헤더 */}
              <div className="grid grid-cols-[64px_1fr_120px_100px] bg-stone-50 border-b border-stone-100 px-5 py-3">
                <span className="text-xs font-semibold text-stone-400 text-center">번호</span>
                <span className="text-xs font-semibold text-stone-400 pl-2">제목</span>
                <span className="text-xs font-semibold text-stone-400 text-center">작성자</span>
                <span className="text-xs font-semibold text-stone-400 text-right">날짜</span>
              </div>
              {/* 테이블 로우 */}
              {serverData.dtoList.map((ask) => (
                <div
                  key={ask.ano}
                  className="grid grid-cols-[64px_1fr_120px_100px] items-center px-5 py-4 border-b border-stone-50 last:border-b-0 hover:bg-orange-50/50 cursor-pointer transition-colors group"
                  onClick={() => handleClickAsk(ask.ano)}
                >
                  <span className="text-sm text-stone-400 text-center">{ask.ano}</span>
                  <span className="text-sm font-medium text-stone-800 group-hover:text-orange-500 transition-colors flex items-center gap-2 pl-2 min-w-0">
                    {ask.password && (
                      <LockClosedIcon className="w-3.5 h-3.5 text-stone-400 flex-shrink-0" />
                    )}
                    <span className="truncate">{ask.title}</span>
                  </span>
                  <span className="text-xs text-stone-400 text-center truncate px-2">
                    {ask.writer.split("@")[0]}
                  </span>
                  <span className="text-xs text-stone-400 text-right">
                    {formatDate(ask.regDate)}
                  </span>
                </div>
              ))}
            </div>

            {/* ── 모바일 카드 ── */}
            <div className="sm:hidden divide-y divide-stone-100 border border-stone-100 rounded-2xl overflow-hidden">
              {serverData.dtoList.map((ask) => (
                <div
                  key={ask.ano}
                  className="flex items-center gap-3 px-4 py-4 bg-white hover:bg-orange-50/50 active:bg-orange-50 cursor-pointer transition-colors"
                  onClick={() => handleClickAsk(ask.ano)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      {ask.password && (
                        <LockClosedIcon className="w-3.5 h-3.5 text-stone-400 flex-shrink-0" />
                      )}
                      <span className="text-sm font-medium text-stone-800 truncate">
                        {ask.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-stone-400">
                      <span>{ask.writer.split("@")[0]}</span>
                      <span>·</span>
                      <span>{formatDate(ask.regDate)}</span>
                    </div>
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
