import { getListOne, getProductImageUrl } from "../../api/productApi";
import useCustomMove from "../../hooks/useCustomMove";
import { ProductListSkeleton } from "../common/ProductSkeleton";
import PageComponent from "../common/PageComponent";
import { useQuery } from "@tanstack/react-query";
import { useRecoilState } from "recoil";
import { useEffect, useState } from "react";
import { singleProductState } from "../../atoms/productState";

const ListComponent = () => {
  const { page, refresh, moveToListOne, moveToRead } = useCustomMove();
  const [product, setProduct] = useRecoilState(singleProductState);
  const [ImageIndex] = useState(0);
  const {
    isFetching: isFetchingOne,
    data: dataOne,
    isError: isErrorOne,
  } = useQuery(
    ["products/listone", { page, size: 24, refresh }],
    () => getListOne({ page, size: 24 }),
    { staleTime: 1000 * 5 }
  );

  useEffect(() => {
    if (dataOne) {
      setProduct((prevData) => ({ ...prevData, ...dataOne }));
    }
  }, [dataOne, setProduct]);

  const handleClickPage = (pageParam) => {
    moveToListOne(pageParam);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const formatPrice = (price) =>
    price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  if (isErrorOne) {
    return (
      <div className="text-center py-24 text-stone-500">
        <p className="text-lg font-medium mb-2">상품을 불러오지 못했습니다</p>
        <p className="text-sm text-stone-400">잠시 후 다시 시도해 주세요.</p>
      </div>
    );
  }

  const serverData = dataOne || product;

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-stone-900">단일 상품</h2>
          {!isFetchingOne && serverData?.totalCount && (
            <span className="text-sm text-stone-400">
              총 {serverData.totalCount}개 상품
            </span>
          )}
        </div>

        {isFetchingOne ? (
          <ProductListSkeleton count={12} />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-6">
            {serverData.dtoList.map((item) => (
              <div
                key={item.pno}
                className="group cursor-pointer"
                onClick={() => moveToRead(item.pno)}
              >
                <div className="aspect-square w-full overflow-hidden rounded-2xl bg-stone-100">
                  <img
                    src={getProductImageUrl(item.uploadFileNames[ImageIndex])}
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

      <PageComponent serverData={serverData} movePage={handleClickPage} />
    </>
  );
};

export default ListComponent;
