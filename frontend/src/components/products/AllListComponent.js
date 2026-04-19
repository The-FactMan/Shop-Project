import { getListAll, getProductImageUrl } from "../../api/productApi";
import useCustomMove from "../../hooks/useCustomMove";
import PageComponent from "../common/PageComponent";
import { useQuery } from "@tanstack/react-query";
import { useRecoilState } from "recoil";
import { useEffect } from "react";
import { singleProductState } from "../../atoms/productState";
import { ProductListSkeleton } from "../common/ProductSkeleton";

const AllListComponent = () => {
  const { page, size, refresh, moveToListOne, moveToRead } = useCustomMove();
  const [product, setProduct] = useRecoilState(singleProductState);

  const {
    isFetching: isFetchingAll,
    data: dataAll,
    isError: isErrorAll,
  } = useQuery(
    ["products/listall", { page, size: 24, refresh }],
    () => getListAll({ page, size: 24 }),
    { staleTime: 1000 * 5 }
  );

  useEffect(() => {
    if (dataAll) {
      setProduct((prevData) => ({ ...prevData, ...dataAll }));
    }
  }, [dataAll, setProduct]);

  const handleClickPage = (pageParam) => {
    moveToListOne(pageParam);
    window.scrollTo(0, 0);
  };

  const formatPrice = (price) =>
    price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  if (isErrorAll) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-stone-500">
        <p className="text-lg font-medium">상품을 불러오는 중 오류가 발생했습니다.</p>
        <p className="text-sm mt-2">잠시 후 다시 시도해주세요.</p>
      </div>
    );
  }

  const serverData = dataAll || product;

  return (
    <>
      <div className="bg-white min-h-screen">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="border-b border-stone-200 pb-6 mb-8">
            <h1 className="text-2xl font-bold text-stone-900">전체상품</h1>
            <p className="mt-1 text-sm text-stone-500">
              {serverData.totalCount > 0 ? `총 ${serverData.totalCount}개 상품` : ""}
            </p>
          </div>

          {isFetchingAll ? (
            <ProductListSkeleton count={8} />
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-6">
              {serverData.dtoList.map((item) => (
                <div
                  key={item.pno}
                  className="group cursor-pointer"
                  onClick={() => moveToRead(item.pno)}
                >
                  <div className="aspect-square w-full overflow-hidden rounded-2xl bg-stone-100">
                    <img
                      src={getProductImageUrl(item.uploadFileNames[0])}
                      alt={item.pname}
                      className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="mt-4 space-y-1">
                    <h3 className="text-sm font-semibold text-stone-800 truncate">
                      {item.pname}
                    </h3>
                    <p className="text-xs text-stone-400 truncate">{item.pdesc}</p>
                    <p className="text-sm font-bold text-stone-900 pt-1">
                      {formatPrice(item.price)}원
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <PageComponent serverData={serverData} movePage={handleClickPage} />
    </>
  );
};

export default AllListComponent;
