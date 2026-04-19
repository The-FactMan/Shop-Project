const PageComponent = ({ serverData, movePage }) => {
  return (
    <div className="flex justify-center items-center gap-1 my-10">
      {serverData.prev && (
        <button
          className="px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-200 rounded-lg hover:bg-orange-50 hover:text-orange-600 hover:border-orange-300 transition-colors cursor-pointer"
          onClick={() => movePage({ page: serverData.prevPage })}
        >
          ← 이전
        </button>
      )}

      {serverData.pageNumList.map((pageNum) => (
        <button
          key={pageNum}
          className={`w-10 h-10 text-sm font-medium rounded-lg transition-colors cursor-pointer
            ${serverData.current === pageNum
              ? "bg-orange-500 text-white shadow-sm"
              : "bg-white text-gray-600 border border-gray-200 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-300"
            }`}
          onClick={() => movePage({ page: pageNum })}
        >
          {pageNum}
        </button>
      ))}

      {serverData.next && (
        <button
          className="px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-200 rounded-lg hover:bg-orange-50 hover:text-orange-600 hover:border-orange-300 transition-colors cursor-pointer"
          onClick={() => movePage({ page: serverData.nextPage })}
        >
          다음 →
        </button>
      )}
    </div>
  );
};

export default PageComponent;
