import { Link } from "react-router-dom";
import { getProductImageUrl } from "../../api/productApi";

const SearchDataList = ({ results, loading, onClose }) => {
  if (loading) {
    return (
      <div className="py-10 flex justify-center">
        <div className="w-6 h-6 border-2 border-stone-200 border-t-orange-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!results || results.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-stone-400">
        검색결과가 없습니다.
      </div>
    );
  }

  return (
    <div className="max-h-96 overflow-y-auto divide-y divide-stone-50">
      {results.map((data) => (
        <Link
          key={data.pno}
          to={`/products/read/${data.pno}`}
          onClick={onClose}
          className="flex items-center gap-4 px-4 py-3 hover:bg-orange-50/60 transition-colors group"
        >
          <div className="w-14 h-14 flex-shrink-0 rounded-xl overflow-hidden bg-stone-100">
            <img
              src={
                data.imageList?.length > 0
                  ? getProductImageUrl(data.imageList[0].fileName)
                  : "/img/no-image.jpg"
              }
              alt={data.pname}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-stone-800 group-hover:text-orange-500 transition-colors truncate">
              {data.pname}
            </p>
            {data.price && (
              <p className="text-xs text-stone-400 mt-0.5">
                {Number(data.price).toLocaleString("ko-KR")}원
              </p>
            )}
          </div>
        </Link>
      ))}
    </div>
  );
};

export default SearchDataList;
