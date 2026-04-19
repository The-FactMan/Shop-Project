import { useEffect, useState } from "react";
import useCustomMove from "../../hooks/useCustomMove";
import { getList, getEventImageUrl } from "../../api/eventApi";
import { Link } from "react-router-dom";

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

const MainEventList = () => {
  const { page, size, refresh, moveToReadEvent } = useCustomMove();
  const [serverData, setServerData] = useState(initState);

  useEffect(() => {
    getList({ page, size }).then((data) => {
      setServerData(data);
    });
  }, [page, size, refresh]);

  if (serverData.dtoList.length === 0) return null;

  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-bold text-stone-900">이벤트</h2>
          <Link
            to="/event"
            className="text-sm font-medium text-stone-500 hover:text-orange-500 transition-colors"
          >
            전체보기 →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {serverData.dtoList.slice(0, 3).map((event) => (
            <div
              key={event.eno}
              className="group cursor-pointer"
              onClick={() => moveToReadEvent(event.eno)}
            >
              <div className="overflow-hidden rounded-2xl aspect-video bg-stone-100">
                <img
                  src={getEventImageUrl(event.uploadFileNames[0])}
                  alt={event.title}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              {event.title && (
                <div className="mt-3 px-1">
                  <h3 className="text-sm font-semibold text-stone-800 truncate group-hover:text-orange-500 transition-colors">
                    {event.title}
                  </h3>
                  {event.content && (
                    <p className="mt-1 text-xs text-stone-400 truncate">{event.content}</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MainEventList;
