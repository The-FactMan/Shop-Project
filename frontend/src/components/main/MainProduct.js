import { getListOne, getProductImageUrl } from "../../api/productApi";
import useCustomMove from "../../hooks/useCustomMove";
import { ProductListSkeleton } from "../common/ProductSkeleton";
import { useQuery } from "@tanstack/react-query";
import { useRecoilState } from "recoil";
import { useEffect, useState } from "react";
import { singleProductState } from "../../atoms/productState";
import { Link } from "react-router-dom";

const MainProduct = () => {
  const { page, refresh, moveToReadProduct } = useCustomMove();
  const [product, setProduct] = useRecoilState(singleProductState);
  const [ImageIndex] = useState(0);
  const {
    isFetching: isFetchingOne,
    data: dataOne,
    isError: isErrorOne,
  } = useQuery(
    ["products/listone", { page, size: 12, refresh }],
    () => getListOne({ page, size: 12 }),
    { staleTime: 1000 * 5 }
  );

  useEffect(() => {
    if (dataOne) {
      setProduct((prevData) => ({ ...prevData, ...dataOne }));
    }
  }, [dataOne, setProduct]);

  const formatPrice = (price) =>
    price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  if (isErrorOne) return null;

  const serverData = dataOne || product;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="text-xs font-semibold tracking-[0.25em] text-orange-500 mb-2 uppercase">New Arrivals</p>
          <h2 className="text-2xl font-bold text-stone-900">신상품</h2>
        </div>
        <Link
          to="/products/list"
          className="text-sm font-medium text-stone-500 hover:text-orange-500 transition-colors flex items-center gap-1"
        >
          전체 보기
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>

      {isFetchingOne ? (
        <ProductListSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 xl:gap-x-6">
          {serverData.dtoList.slice(0, 4).map((item) => (
            <div
              key={item.pno}
              className="group cursor-pointer"
              onClick={() => moveToReadProduct(item.pno)}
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
    </section>
  );
};

export default MainProduct;
