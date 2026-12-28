import { useNavigate, Link } from "react-router-dom";
import { useRecoilState, useRecoilValue } from "recoil";
import { getProductImageUrl } from "../../api/productApi";
import { cartTotalState } from "../../atoms/cartState";
import { orderState } from "../../atoms/orderState";
import useCustomCart from "../../hooks/useCustomCart";
import useCustomLogin from "../../hooks/useCustomLogin";
import { ShoppingBagIcon, TrashIcon } from "@heroicons/react/24/outline";

const CartComponent = () => {
  const { isLogin, loginState } = useCustomLogin();
  const { cartItems, changeCart } = useCustomCart();
  const totalValue = useRecoilValue(cartTotalState);
  const [, setOrder] = useRecoilState(orderState);
  const deliveryFee = totalValue === 0 || totalValue >= 30000 ? 0 : 3000;
  const navigate = useNavigate();

  const handleClickCount = (item, amount, chprice) => {
    changeCart({
      email: loginState.email,
      cino: item.cino,
      pno: item.pno,
      count: item.count + amount,
      price: item.price + chprice,
    });
  };

  const handleClickOrder = () => {
    setOrder(
      cartItems.map((item) => ({
        productPno: item.pno,
        pname: item.pname,
        price: item.price,
        count: item.count,
        images: item.imageFile ? [item.imageFile] : [],
        cino: item.cino,
      }))
    );
    navigate("/order");
  };

  if (!isLogin) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4">
        <ShoppingBagIcon className="w-16 h-16 text-stone-300" />
        <p className="text-stone-600 font-medium text-lg">로그인이 필요한 서비스입니다</p>
        <Link
          to="/member/login"
          className="mt-2 inline-flex items-center rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white hover:bg-stone-700 transition-colors"
        >
          로그인하기
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-stone-900 mb-2">장바구니</h1>
      {loginState.nickname && (
        <p className="text-sm text-stone-400 mb-8">{loginState.nickname}님의 장바구니</p>
      )}

      {cartItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-5">
          <ShoppingBagIcon className="w-20 h-20 text-stone-200" />
          <p className="text-stone-500 font-medium">장바구니가 비어있습니다</p>
          <Link
            to="/products/list"
            className="inline-flex items-center rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white hover:bg-stone-700 transition-colors"
          >
            쇼핑 계속하기
          </Link>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8">
          {/* 상품 목록 */}
          <div className="flex-1 space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.cino}
                className="flex gap-4 p-4 bg-white border border-stone-100 rounded-2xl shadow-sm"
              >
                <div
                  className="w-24 h-24 flex-shrink-0 rounded-xl overflow-hidden bg-stone-100 cursor-pointer"
                  onClick={() => navigate(`/products/read/${item.pno}`)}
                >
                  {item.imageFile ? (
                    <img
                      src={getProductImageUrl(item.imageFile)}
                      alt={item.pname}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-stone-300 text-xs">
                      이미지 없음
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h3
                    className="text-sm font-semibold text-stone-800 truncate cursor-pointer hover:text-orange-500 transition-colors"
                    onClick={() => navigate(`/products/read/${item.pno}`)}
                  >
                    {item.pname}
                  </h3>
                  <p className="text-sm font-bold text-stone-900 mt-1">
                    {item.price.toLocaleString()}원
                  </p>

                  <div className="flex items-center gap-2 mt-3">
                    <button
                      className="w-8 h-8 flex items-center justify-center rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-100 transition-colors text-lg font-medium"
                      onClick={() => handleClickCount(item, -1, -item.price / item.count)}
                      disabled={item.count <= 1}
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm font-semibold text-stone-700">
                      {item.count}
                    </span>
                    <button
                      className="w-8 h-8 flex items-center justify-center rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-100 transition-colors text-lg font-medium"
                      onClick={() => handleClickCount(item, 1, item.price / item.count)}
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  className="p-2 text-stone-300 hover:text-red-400 transition-colors self-start"
                  onClick={() => handleClickCount(item, -item.count, -item.price)}
                  title="삭제"
                >
                  <TrashIcon className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>

          {/* 주문 요약 */}
          <div className="lg:w-72 flex-shrink-0">
            <div className="sticky top-24 bg-stone-50 rounded-2xl p-6 border border-stone-100">
              <h2 className="text-base font-bold text-stone-800 mb-5">주문 요약</h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>상품금액</span>
                  <span>{totalValue.toLocaleString()}원</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>배송비</span>
                  <span className={deliveryFee === 0 ? "text-orange-500 font-medium" : ""}>
                    {deliveryFee === 0 ? "무료" : `${deliveryFee.toLocaleString()}원`}
                  </span>
                </div>
                {deliveryFee > 0 && (
                  <p className="text-xs text-stone-400">
                    {(30000 - totalValue).toLocaleString()}원 더 구매 시 무료배송
                  </p>
                )}
                <div className="border-t border-stone-200 pt-3 flex justify-between font-bold text-stone-900 text-base">
                  <span>결제금액</span>
                  <span>{(totalValue + deliveryFee).toLocaleString()}원</span>
                </div>
              </div>

              <button
                className="mt-6 w-full flex items-center justify-center rounded-xl bg-stone-900 py-3.5 text-sm font-semibold text-white hover:bg-stone-700 transition-colors"
                onClick={handleClickOrder}
              >
                주문하기
              </button>
              <Link
                to="/products/list"
                className="mt-3 w-full flex items-center justify-center rounded-xl border border-stone-200 bg-white py-3.5 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
              >
                쇼핑 계속하기
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartComponent;
