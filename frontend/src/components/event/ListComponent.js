import { useEffect, useState } from "react";
import useCustomMove from "../../hooks/useCustomMove";
import FetchingModal from "../common/FetchingModal";
import PageComponent from "../common/PageComponent";
import { getList, getEventImageUrl } from "../../api/eventApi";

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
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        {serverData.dtoList.length === 0 && !fetching && (
          <div className="py-24 text-center text-stone-400 text-sm">
            진행 중인 이벤트가 없습니다.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {serverData.dtoList.map((event) => (
            <div
              key={event.eno}
              className="group cursor-pointer"
              onClick={() => moveToRead(event.eno)}
            >
              <div className="overflow-hidden rounded-2xl aspect-video bg-stone-100">
                <img
                  alt={event.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  src={getEventImageUrl(event.uploadFileNames[0])}
                />
              </div>
              {event.title && (
                <div className="mt-3 px-1">
                  <h3 className="text-sm font-semibold text-stone-800 truncate group-hover:text-orange-500 transition-colors">
                    {event.title}
                  </h3>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-10">
          <PageComponent serverData={serverData} movePage={moveToList} />
        </div>
      </div>
    </div>
  );
};

export default ListComponent;
