import { loadPaymentWidget } from "@tosspayments/payment-widget-sdk";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useRecoilValue, useRecoilState } from "recoil";
import { getProductImageUrl } from "../../api/productApi";
import { orderState } from "../../atoms/orderState";
import signinState from "../../atoms/signinState";
import useCustomLogin from "../../hooks/useCustomLogin";
import useCustomOrder from "../../hooks/useCustomOrder";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";

const OrderComponent = () => {
  const { isLogin, loginState } = useCustomLogin();
  const orders = useRecoilValue(orderState);
  const navigate = useNavigate();
  const { addOrder, cartOrder } = useCustomOrder();
  const [member] = useRecoilState(signinState);

  const [localAddress, setLocalAddress] = useState(member.useraddress || "");
  const [localDetailAddress, setLocalDetailAddress] = useState(member.detailaddress || "");
  const [localPhone, setLocalPhone] = useState(member.phone || "");
  const [dname, setDname] = useState("");
  const [deliveryMemo, setDeliveryMemo] = useState("빠른배송 부탁드립니다");
  const [directInput, setDirectInput] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [ordering, setOrdering] = useState(false);

  const formatPrice = (price) => {
    if (price === undefined) return "";
    return Number(price).toLocaleString("ko-KR");
  };

  useEffect(() => {
    setLocalAddress(member.useraddress || "");
    setLocalDetailAddress(member.detailaddress || "");
    setLocalPhone(member.phone || "");
  }, [member.useraddress, member.detailaddress, member.phone]);

  const totalPrice = useMemo(
    () => orders.reduce((sum, order) => sum + order.price * order.count, 0),
    [orders]
  );

  const deliveryFee = totalPrice === 0 || totalPrice >= 30000 ? 0 : 3000;

  const handleDeliveryMemoChange = (e) => {
    const value = e.target.value;
    if (value === "직접입력하기") {
      setDirectInput(true);
      setDeliveryMemo("");
    } else {
      setDirectInput(false);
      setDeliveryMemo(value);
    }
  };

  // 화면에 드러나도 되는 공개 키. 서버의 TOSS_SECRET_KEY와 한 쌍이어야 한다
  const widgetClientKey =
    process.env.REACT_APP_TOSS_CLIENT_KEY || "test_gck_docs_Ovk5rk1EwkEbP0W43n07xlzm";
  const customerKey = loginState.email;
  const [paymentWidget, setPaymentWidget] = useState(null);
  const paymentMethodsWidgetRef = useRef(null);

  useEffect(() => {
    const fetchPaymentWidget = async () => {
      try {
        const loadedWidget = await loadPaymentWidget(widgetClientKey, customerKey);
        setPaymentWidget(loadedWidget);
      } catch (error) {
        console.error("Error fetching payment widget:", error);
        setErrorMsg("결제창을 불러오지 못했습니다. 새로고침 후 다시 시도해주세요.");
      }
    };
    fetchPaymentWidget();
  }, []);

  useEffect(() => {
    if (paymentWidget == null) return;
    const paymentMethodsWidget = paymentWidget.renderPaymentMethods(
      "#payment-widget",
      { value: totalPrice + deliveryFee },
      { variantKey: "DEFAULT" }
    );
    paymentWidget.renderAgreement("#agreement", { variantKey: "AGREEMENT" });
    paymentMethodsWidgetRef.current = paymentMethodsWidget;
  }, [paymentWidget]);

  useEffect(() => {
    const paymentMethodsWidget = paymentMethodsWidgetRef.current;
    if (paymentMethodsWidget == null) return;
    paymentMethodsWidget.updateAmount(totalPrice + deliveryFee);
  }, [totalPrice, deliveryFee]);

  const handleAddressSearch = () => {
    new window.daum.Postcode({
      oncomplete: function (data) {
        setLocalAddress(data.address);
        document.querySelector("input[name='detailAddress']").focus();
      },
    }).open();
  };

  const handleClickOrder = async () => {
    if (orders.length === 0) {
      setErrorMsg("주문할 상품이 없습니다.");
      return;
    }
    if (!dname.trim() || !localAddress || !localDetailAddress || !localPhone) {
      setErrorMsg("받는 사람, 주소, 상세주소, 전화번호를 모두 입력해주세요.");
      return;
    }
    if (!paymentWidget) {
      setErrorMsg("결제창을 불러오는 중입니다. 잠시 후 다시 눌러주세요.");
      return;
    }

    setErrorMsg("");
    setOrdering(true);
    try {
      const delivery = {
        dname,
        deliveryAddress: localAddress,
        detailAddress: localDetailAddress,
        tel: localPhone,
        dmemo: deliveryMemo,
      };
      // 장바구니에서 온 상품에는 장바구니 번호(cino)가 있다
      const ready = orders[0].cino
        ? await cartOrder({
            ...delivery,
            cartOrderDTOList: orders.map((order) => ({ cino: order.cino })),
          })
        : await addOrder({
            ...delivery,
            productPno: orders[0].productPno,
            count: orders[0].count,
          });

      if (ready.amount !== totalPrice + deliveryFee) {
        setErrorMsg("상품 가격이나 수량이 바뀌었습니다. 상품을 다시 확인하고 주문해주세요.");
        return;
      }

      // 실제 결제는 여기가 아니라 완료 화면에서 서버가 승인할 때 이루어진다
      await paymentWidget.requestPayment({
        orderId: ready.orderId,
        orderName:
          orders.length === 1
            ? orders[0].pname
            : `${orders[0].pname} 외 ${orders.length - 1}건`,
        customerName: loginState.nickname || dname,
        customerEmail: loginState.email,
        customerMobilePhone: localPhone,
        successUrl: `${window.location.origin}/order/success`,
        failUrl: `${window.location.origin}/order/fail`,
      });
    } catch (error) {
      console.error("Order processing failed:", error);
      setErrorMsg(
        error.response?.data?.msg || error.message || "주문을 처리하지 못했습니다. 다시 시도해주세요."
      );
    } finally {
      setOrdering(false);
    }
  };

  const inputClass =
    "block w-full rounded-xl border border-stone-200 px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400 transition-colors bg-white";

  if (!isLogin) {
    return (
      <div className="bg-white min-h-screen flex flex-col items-center justify-center gap-4 px-4">
        <p className="text-stone-600 font-medium">로그인이 필요한 서비스입니다.</p>
        <Link
          to="/member/login"
          className="rounded-xl bg-stone-900 px-6 py-3 text-sm font-semibold text-white hover:bg-stone-700 transition-colors"
        >
          로그인하기
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-stone-50 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {/* 헤더 */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-stone-900">주문하기</h1>
          {loginState.nickname && (
            <p className="mt-1 text-sm text-stone-500">{loginState.nickname} 님의 주문정보입니다.</p>
          )}
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">

          {/* ── 왼쪽: 배송지 + 상품 + 결제 위젯 ── */}
          <div className="flex-1 min-w-0 space-y-6">

            {/* 배송지 정보 */}
            <div className="bg-white rounded-2xl border border-stone-100 p-6 space-y-5">
              <h2 className="text-base font-bold text-stone-900">배송지 정보</h2>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1.5">
                  받는 사람 <span className="text-red-400">*</span>
                </label>
                <input
                  name="dname"
                  type="text"
                  value={dname}
                  placeholder="수령인 이름을 입력해주세요"
                  onChange={(e) => setDname(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1.5">
                  주소 <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <input
                    name="address"
                    type="text"
                    onClick={handleAddressSearch}
                    onChange={(e) => setLocalAddress(e.target.value)}
                    value={localAddress}
                    readOnly
                    placeholder="클릭하여 주소를 검색하세요"
                    className={`${inputClass} cursor-pointer pr-10`}
                  />
                  <MagnifyingGlassIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1.5">
                  상세주소 <span className="text-red-400">*</span>
                </label>
                <input
                  name="detailAddress"
                  type="text"
                  onChange={(e) => setLocalDetailAddress(e.target.value)}
                  value={localDetailAddress}
                  placeholder="상세주소를 입력해주세요"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1.5">
                  전화번호 <span className="text-red-400">*</span>
                </label>
                <input
                  name="tel"
                  type="text"
                  onChange={(e) => setLocalPhone(e.target.value)}
                  value={localPhone}
                  placeholder="전화번호를 입력해주세요"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1.5">배송 메모</label>
                <select
                  name="deliveryMemo"
                  value={directInput ? "직접입력하기" : deliveryMemo}
                  onChange={handleDeliveryMemoChange}
                  className={inputClass}
                >
                  <option value="">메모를 선택하세요</option>
                  <option value="빠른배송 부탁드립니다">빠른배송 부탁드립니다</option>
                  <option value="부재시 문 앞에 놓아주세요">부재시 문 앞에 놓아주세요</option>
                  <option value="배송 전 연락 바랍니다">배송 전 연락 바랍니다</option>
                  <option value="택배함에 보관해주세요">택배함에 보관해주세요</option>
                  <option value="직접 받겠습니다">직접 받겠습니다</option>
                  <option value="직접입력하기">직접 입력하기</option>
                </select>
                {directInput && (
                  <input
                    className={`${inputClass} mt-2`}
                    type="text"
                    placeholder="배송 메모를 직접 입력해주세요"
                    value={deliveryMemo}
                    onChange={(e) => setDeliveryMemo(e.target.value)}
                  />
                )}
              </div>
            </div>

            {/* 주문 상품 */}
            <div className="bg-white rounded-2xl border border-stone-100 p-6">
              <h2 className="text-base font-bold text-stone-900 mb-5">주문 상품</h2>
              <div className="divide-y divide-stone-50">
                {orders.map((order, index) => (
                  <div key={index} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                    <div
                      className="w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden bg-stone-100 cursor-pointer"
                      onClick={() => navigate(`/products/read/${order.productPno}`)}
                    >
                      {order.images && order.images.length > 0 ? (
                        <img
                          src={getProductImageUrl(order.images[0])}
                          alt={order.pname}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-stone-300 text-xs">
                          이미지 없음
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className="text-sm font-semibold text-stone-800 truncate cursor-pointer hover:text-orange-500 transition-colors"
                        onClick={() => navigate(`/products/read/${order.productPno}`)}
                      >
                        {order.pname}
                      </p>
                      <p className="text-xs text-stone-400 mt-0.5">수량: {order.count}개</p>
                    </div>
                    <p className="text-sm font-bold text-stone-900 flex-shrink-0">
                      {formatPrice(order.price * order.count)}원
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 결제 방법 */}
            <div className="bg-white rounded-2xl border border-stone-100 p-6">
              <h2 className="text-base font-bold text-stone-900 mb-5">결제 방법</h2>
              <div id="payment-widget" />
              <div id="agreement" />
            </div>

          </div>

          {/* ── 오른쪽: 주문 요약 (sticky) ── */}
          <div className="w-full lg:w-80 flex-shrink-0">
            <div className="sticky top-24 bg-white rounded-2xl border border-stone-100 p-6">
              <h2 className="text-base font-bold text-stone-900 mb-5">주문 요약</h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>상품금액</span>
                  <span>{formatPrice(totalPrice)}원</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>배송비</span>
                  <span className={deliveryFee === 0 ? "text-orange-500 font-medium" : ""}>
                    {deliveryFee === 0 ? "무료" : `${formatPrice(deliveryFee)}원`}
                  </span>
                </div>
                {deliveryFee > 0 && (
                  <p className="text-xs text-stone-400">
                    {formatPrice(30000 - totalPrice)}원 더 구매 시 무료배송
                  </p>
                )}
                <div className="border-t border-stone-100 pt-3 flex justify-between font-bold text-stone-900 text-base">
                  <span>총 결제금액</span>
                  <span>{formatPrice(totalPrice + deliveryFee)}원</span>
                </div>
              </div>

              {errorMsg && (
                <p role="alert" className="mt-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
                  {errorMsg}
                </p>
              )}

              <button
                onClick={handleClickOrder}
                disabled={ordering}
                className="mt-6 w-full rounded-xl bg-stone-900 py-3.5 text-sm font-semibold text-white hover:bg-stone-700 transition-colors"
              >
                주문하기
              </button>
              <Link
                to="/products/list"
                className="mt-3 w-full flex items-center justify-center rounded-xl border border-stone-200 py-3.5 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
              >
                쇼핑 계속하기
              </Link>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default OrderComponent;
