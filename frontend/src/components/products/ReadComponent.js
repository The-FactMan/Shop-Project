import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { BsArrowLeftCircleFill, BsArrowRightCircleFill } from "react-icons/bs";
import { getOne, getProductImageUrl } from "../../api/productApi";
import FetchingModal from "../../components/common/FetchingModal";
import useCustomCart from "../../hooks/useCustomCart";
import useCustomLogin from "../../hooks/useCustomLogin";
import useCustomMove from "../../hooks/useCustomMove";
import "./ReadComponent.css";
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

  const { isFetching, data, isError } = useQuery(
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
    window.scrollTo(0, 0);
  }, [products.uploadFileNames]);

  const [slide, setSlide] = useState(0);

  const nextSlide = () => {
    const newIdx = slide === filteredUploadFileNames.length - 1 ? 0 : slide + 1;
    updateSlides(slide, newIdx);
  };

  const prevSlide = () => {
    const newIdx = slide === 0 ? filteredUploadFileNames.length - 1 : slide - 1;
    updateSlides(slide, newIdx);
  };

  const updateSlides = (oldIndex, newIndex) => {
    const slides = document.querySelectorAll(".slide-container");
    slides[oldIndex].classList.add(newIndex > oldIndex ? "left-hidden" : "hidden");
    slides[newIndex].classList.remove("hiddenImg", "left-hidden");
    slides[newIndex].classList.add("activeImg");
    setSlide(newIndex);
  };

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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* 왼쪽: 상품 이미지 슬라이더 */}
          <div className="flex justify-center carousel relative">
            {filteredUploadFileNames.map((imgFile, i) => (
              <div
                key={i}
                className={`slide-container ${slide === i ? "activeImg" : "hiddenImg"}`}
                style={{ width: "100%" }}
              >
                <BsArrowLeftCircleFill
                  className="arrow arrow-left cursor-pointer"
                  onClick={() => prevSlide(i)}
                />
                <img
                  alt="product"
                  className="slide rounded-2xl"
                  src={getProductImageUrl(imgFile)}
                />
                <BsArrowRightCircleFill
                  className="arrow arrow-right cursor-pointer"
                  onClick={() => nextSlide(i)}
                />
              </div>
            ))}
            {filteredUploadFileNames.length > 1 && (
              <span className="indicators absolute bottom-4 w-full flex justify-center gap-2">
                {filteredUploadFileNames.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSlide(idx)}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      slide === idx ? "bg-stone-800" : "bg-stone-300"
                    }`}
                  />
                ))}
              </span>
            )}
          </div>

          {/* 오른쪽: 상품 정보 */}
          <div className="flex flex-col gap-5">
            <div>
              <h1 className="text-2xl font-bold text-stone-900">{products.pname}</h1>
              <p className="mt-2 text-sm text-stone-500 leading-relaxed">{products.pdesc}</p>
            </div>

            <div className="text-2xl font-bold text-stone-900">
              {formatPrice(products.price)}원
            </div>

            <div className="border-t border-stone-100 pt-4 space-y-2 text-sm text-stone-500">
              <div className="flex gap-4">
                <span className="w-20 font-medium text-stone-700">배송방법</span>
                <span>택배</span>
              </div>
              <div className="flex gap-4">
                <span className="w-20 font-medium text-stone-700">배송비</span>
                <span>3,000원 (30,000원 이상 무료)</span>
              </div>
            </div>

            <div className="border-t border-stone-100 pt-4">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-stone-700 w-20">구매 수량</span>
                <div className="flex items-center gap-2">
                  <button
                    className="w-9 h-9 flex items-center justify-center rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-100 transition-colors text-lg"
                    onClick={() => setCount((prev) => Math.max(1, prev - 1))}
                  >
                    −
                  </button>
                  <input
                    type="number"
                    className="w-14 text-center text-sm font-semibold rounded-lg border border-stone-200 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                    value={count}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      setCount(val >= 1 ? val : 1);
                    }}
                    min={1}
                  />
                  <button
                    className="w-9 h-9 flex items-center justify-center rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-100 transition-colors text-lg"
                    onClick={() => setCount((prev) => prev + 1)}
                  >
                    +
                  </button>
                </div>
                <span className="ml-2 text-base font-bold text-stone-900">
                  {formatPrice(totalPrice)}원
                </span>
              </div>
            </div>

            <div className="border-t border-stone-100 pt-4 flex flex-col gap-3">
              {isOnlyUser && (
                <button
                  className="w-full flex items-center justify-center rounded-xl border border-stone-300 bg-white py-3.5 text-sm font-semibold text-stone-800 hover:bg-stone-50 transition-colors"
                  onClick={handleClickaddCart}
                >
                  장바구니 담기
                </button>
              )}
              <button
                className="w-full flex items-center justify-center rounded-xl bg-stone-900 py-3.5 text-sm font-semibold text-white hover:bg-stone-700 transition-colors"
                onClick={handleClickOrder}
              >
                바로 구매하기
              </button>
            </div>

            {/* 배송 안내 배너 */}
            <div className="mt-2 border border-stone-100 rounded-xl overflow-hidden">
              <img
                src="/img/BN.png"
                alt="배송 안내"
                className="cursor-pointer hover:opacity-80 transition-opacity"
                onClick={toggleModal}
              />
            </div>

            {showModal && (
              <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50" onClick={closeModal}>
                <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full mx-4 overflow-hidden" onClick={(e) => e.stopPropagation()}>
                  <img src="/img/modal.png" alt="안내" className="w-full cursor-pointer" onClick={closeModal} />
                </div>
              </div>
            )}

            {canModify && (
              <div className="flex gap-2 mt-2">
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

            {/* 중복 장바구니 확인 모달 */}
            {showDuplicateModal && (
              <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
                <div className="bg-white rounded-2xl shadow-xl p-8 flex flex-col items-center gap-4 max-w-sm w-full mx-4">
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

            {/* 장바구니 추가 확인 모달 */}
            {showAddedModal && (
              <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
                <div className="bg-white rounded-2xl shadow-xl p-8 flex flex-col items-center gap-4 max-w-sm w-full mx-4">
                  <div className="w-14 h-14 rounded-full bg-orange-50 flex items-center justify-center">
                    <svg className="w-7 h-7 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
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
        </div>

        {/* 상세 이미지 */}
        {products.uploadDfileNames.filter((f) => f !== null).length > 0 && (
          <div className="mt-20 border-t border-stone-100 pt-16">
            <h2 className="text-lg font-bold text-stone-800 mb-8 text-center">상품 상세</h2>
            <div className="flex flex-col items-center gap-4">
              {products.uploadDfileNames
                .filter((imgFile) => imgFile !== null)
                .map((imgFile, i) => (
                  <img
                    alt="상품 상세"
                    key={i}
                    className="w-full max-w-2xl rounded-xl"
                    src={getProductImageUrl(imgFile)}
                  />
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
