import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { BsArrowLeftCircleFill, BsArrowRightCircleFill } from "react-icons/bs";
import { getOne, getProductImageUrl } from "../../api/productApi";
import FetchingModal from "../../components/common/FetchingModal";
import useCustomCart from "../../hooks/useCustomCart";
import useCustomLogin from "../../hooks/useCustomLogin";
import useCustomMove from "../../hooks/useCustomMove";
import { orderState } from "../../atoms/orderState";
import { useRecoilState } from "recoil";
import { useNavigate } from "react-router-dom";

const initState = {
  pno: 0,
  pname: "",
  pdesc: "",
  price: 0,
  uploadFileNames: [],
  uploadDfileNames: [],
};

export default function ReadComponent({ pno }) {
  const navigate = useNavigate();
  const [count, setCount] = useState(1);
  const [, setOrder] = useRecoilState(orderState);
  const [totalPrice, setTotalPrice] = useState(0);
  const { moveToList, moveToModify } = useCustomMove();

  const formatPrice = (price) =>
    price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  const { isFetching, data } = useQuery(
    ["products", pno],
    () => getOne(pno),
    { staleTime: 1000 * 10 * 60, retry: 1 }
  );

  const products = data || initState;

  useEffect(() => {
    setTotalPrice(count * products.price);
  }, [count, products.price]);

  const [showModal, setShowModal] = useState(false);
  const [filteredUploadFileNames, setFilteredUploadFileNames] = useState([]);
  const [showAddedModal, setShowAddedModal] = useState(false);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [slide, setSlide] = useState(0);

  const { loginState } = useCustomLogin();

  const toggleModal = () => setShowModal(!showModal);
  const closeModal = () => {
    setShowModal(false);
    setShowAddedModal(false);
  };

  const isOnlyUser =
    Array.isArray(loginState.roleNames) &&
    loginState.roleNames.length === 1 &&
    loginState.roleNames.includes("USER");
  const canModify =
    Array.isArray(loginState.roleNames) &&
    loginState.roleNames.includes("ADMIN");

  useEffect(() => {
    setFilteredUploadFileNames(
      products.uploadFileNames.filter((imgFile) => imgFile !== null)
    );
    setSlide(0);
    window.scrollTo(0, 0);
  }, [products.uploadFileNames]);

  const nextSlide = () =>
    setSlide((prev) =>
      prev === filteredUploadFileNames.length - 1 ? 0 : prev + 1
    );

  const prevSlide = () =>
    setSlide((prev) =>
      prev === 0 ? filteredUploadFileNames.length - 1 : prev - 1
    );

  const { changeCart, cartItems } = useCustomCart();

  const handleClickaddCart = () => {
    const addedItem = cartItems.find((item) => item.pno === parseInt(pno));
    if (addedItem) {
      setShowDuplicateModal(true);
    } else {
      changeCart({ email: loginState.email, pno: pno, count: count });
      setShowAddedModal(true);
    }
  };

  const handleConfirmDuplicate = () => {
    changeCart({ email: loginState.email, pno: pno, count: count });
    setShowDuplicateModal(false);
    navigate("/cart");
  };

  const handleClickOrder = () => {
    const orderData = {
      productPno: parseInt(pno),
      count: count,
      price: products.price,
      pname: products.pname,
      images: products.uploadFileNames,
    };
    setOrder(() => [orderData]);
    navigate("/order");
  };

  return (
    <div className="bg-white min-h-screen">
      {isFetching && <FetchingModal />}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">

          {/* 왼쪽: 이미지 캐러셀 */}
          <div className="w-full">
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-stone-50">
              {/* 슬라이드 트랙 */}
              <div
                className="flex h-full transition-transform duration-300 ease-in-out"
                style={{ transform: `translateX(-${slide * 100}%)` }}
              >
                {filteredUploadFileNames.map((imgFile, i) => (
                  <div
                    key={i}
                    className="w-full h-full flex-shrink-0 flex items-center justify-center"
                  >
                    <img
                      alt="product"
                      className="w-full h-full object-contain"
                      src={getProductImageUrl(imgFile)}
                    />
                  </div>
                ))}
              </div>

              {filteredUploadFileNames.length > 1 && (
                <>
                  <button
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-10 text-white drop-shadow hover:scale-110 transition-transform"
                    onClick={prevSlide}
                  >
                    <BsArrowLeftCircleFill className="w-8 h-8" />
                  </button>
                  <button
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-10 text-white drop-shadow hover:scale-110 transition-transform"
                    onClick={nextSlide}
                  >
                    <BsArrowRightCircleFill className="w-8 h-8" />
                  </button>
                  <div className="absolute bottom-3 w-full flex justify-center gap-2 z-10">
                    {filteredUploadFileNames.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSlide(idx)}
                        className={`h-2 rounded-full transition-all duration-200 ${
                          slide === idx
                            ? "bg-stone-800 w-5"
                            : "bg-white/70 w-2 hover:bg-white"
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* 썸네일 (이미지 2장 이상) */}
            {filteredUploadFileNames.length > 1 && (
              <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                {filteredUploadFileNames.map((imgFile, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSlide(idx)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                      slide === idx
                        ? "border-stone-800"
                        : "border-transparent opacity-50 hover:opacity-80"
                    }`}
                  >
                    <img
                      src={getProductImageUrl(imgFile)}
                      alt={`썸네일 ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 오른쪽: 상품 정보 */}
          <div className="flex flex-col gap-5 lg:pt-2">

            {/* 상품명 + 설명 */}
            <div className="border-b border-stone-100 pb-5">
              <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 leading-tight">
                {products.pname}
              </h1>
              <p className="mt-3 text-sm text-stone-500 leading-relaxed whitespace-pre-line">
                {products.pdesc}
              </p>
            </div>

            {/* 가격 */}
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold text-stone-900">
                {formatPrice(products.price)}
              </span>
              <span className="text-lg font-medium text-stone-700">원</span>
            </div>

            {/* 배송 정보 */}
            <div className="bg-stone-50 rounded-xl p-4 space-y-2 text-sm">
              <div className="flex gap-4">
                <span className="w-20 flex-shrink-0 font-medium text-stone-600">배송방법</span>
                <span className="text-stone-700">택배</span>
              </div>
              <div className="flex gap-4">
                <span className="w-20 flex-shrink-0 font-medium text-stone-600">배송비</span>
                <span className="text-stone-700">
                  3,000원{" "}
                  <span className="text-orange-500 font-medium">(30,000원 이상 무료)</span>
                </span>
              </div>
            </div>

            {/* 수량 선택 */}
            <div className="border border-stone-100 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-stone-600">수량</span>
                  <div className="flex items-center border border-stone-200 rounded-lg overflow-hidden">
                    <button
                      className="w-9 h-9 flex items-center justify-center text-stone-600 hover:bg-stone-100 transition-colors text-lg font-light"
                      onClick={() => setCount((prev) => Math.max(1, prev - 1))}
                    >
                      −
                    </button>
                    <input
                      type="number"
                      className="w-12 text-center text-sm font-semibold py-2 focus:outline-none border-x border-stone-200"
                      value={count}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        setCount(val >= 1 ? val : 1);
                      }}
                      min={1}
                    />
                    <button
                      className="w-9 h-9 flex items-center justify-center text-stone-600 hover:bg-stone-100 transition-colors text-lg font-light"
                      onClick={() => setCount((prev) => prev + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-stone-400">합계</p>
                  <p className="text-lg font-bold text-stone-900">
                    {formatPrice(totalPrice)}
                    <span className="text-sm font-medium ml-0.5">원</span>
                  </p>
                </div>
              </div>
            </div>

            {/* 구매 버튼 */}
            <div className="flex flex-col gap-2.5">
              {isOnlyUser && (
                <button
                  className="w-full rounded-xl border-2 border-stone-800 bg-white py-3.5 text-sm font-semibold text-stone-800 hover:bg-stone-800 hover:text-white transition-all duration-200"
                  onClick={handleClickaddCart}
                >
                  장바구니 담기
                </button>
              )}
              <button
                className="w-full rounded-xl bg-stone-900 py-3.5 text-sm font-semibold text-white hover:bg-orange-500 transition-all duration-200"
                onClick={handleClickOrder}
              >
                바로 구매하기
              </button>
            </div>

            {/* 배송 안내 배너 */}
            <div className="rounded-xl overflow-hidden border border-stone-100">
              <img
                src="/img/BN.png"
                alt="배송 안내"
                className="w-full cursor-pointer hover:opacity-90 transition-opacity"
                onClick={toggleModal}
              />
            </div>

            {/* 어드민 버튼 */}
            {canModify && (
              <div className="flex gap-2">
                <button
                  className="flex-1 rounded-xl bg-stone-100 px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-200 transition-colors"
                  onClick={() => moveToModify(pno)}
                >
                  상품 수정
                </button>
                <button
                  className="flex-1 rounded-xl bg-stone-100 px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-200 transition-colors"
                  onClick={moveToList}
                >
                  목록으로
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 상세 이미지 */}
        {products.uploadDfileNames.filter((f) => f !== null).length > 0 && (
          <div className="mt-20 pt-12 border-t border-stone-100">
            <div className="flex items-center justify-center mb-10">
              <div className="flex-1 h-px bg-stone-100" />
              <h2 className="text-sm font-bold text-stone-500 mx-6 tracking-widest uppercase">
                상 품 상 세
              </h2>
              <div className="flex-1 h-px bg-stone-100" />
            </div>
            <div className="flex flex-col items-center">
              {products.uploadDfileNames
                .filter((imgFile) => imgFile !== null)
                .map((imgFile, i) => (
                  <img
                    alt="상품 상세"
                    key={i}
                    className="w-full max-w-2xl"
                    src={getProductImageUrl(imgFile)}
                  />
                ))}
            </div>
          </div>
        )}
      </div>

      {/* 배송 모달 */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/60 flex justify-center items-center z-50 p-4"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src="/img/modal.png"
              alt="배송 안내"
              className="w-full cursor-pointer"
              onClick={closeModal}
            />
          </div>
        </div>
      )}

      {/* 중복 장바구니 모달 */}
      {showDuplicateModal && (
        <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 flex flex-col items-center gap-4 max-w-sm w-full">
            <p className="text-base font-bold text-stone-800 text-center">
              이미 장바구니에 담긴 상품입니다
            </p>
            <p className="text-sm text-stone-500 text-center">추가로 담으시겠습니까?</p>
            <div className="flex gap-3 w-full">
              <button
                className="flex-1 rounded-xl border border-stone-200 py-3 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
                onClick={() => setShowDuplicateModal(false)}
              >
                취소
              </button>
              <button
                className="flex-1 rounded-xl bg-stone-900 py-3 text-sm font-semibold text-white hover:bg-stone-700 transition-colors"
                onClick={handleConfirmDuplicate}
              >
                장바구니로 이동
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 장바구니 추가 완료 모달 */}
      {showAddedModal && (
        <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 flex flex-col items-center gap-4 max-w-sm w-full">
            <div className="w-14 h-14 rounded-full bg-orange-50 flex items-center justify-center">
              <svg
                className="w-7 h-7 text-orange-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <p className="text-base font-bold text-stone-800">장바구니에 추가되었습니다</p>
            <div className="flex gap-3 w-full">
              <button
                className="flex-1 rounded-xl border border-stone-200 py-3 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
                onClick={closeModal}
              >
                계속 쇼핑
              </button>
              <button
                className="flex-1 rounded-xl bg-stone-900 py-3 text-sm font-semibold text-white hover:bg-stone-700 transition-colors"
                onClick={() => navigate("/cart")}
              >
                장바구니 보기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
