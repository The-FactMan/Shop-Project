import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { postConfirmPayment } from "../../api/orderApi";
import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/outline";

export function OrderSuccessComponent() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("loading");
  const [errorMsg, setErrorMsg] = useState("");

  const orderId = searchParams.get("orderId");
  const amount = searchParams.get("amount");
  const paymentKey = searchParams.get("paymentKey");

  useEffect(() => {
    // 서버가 토스 승인을 받아야 결제가 끝난다. 이미 승인된 주문이면 서버가 그대로 성공을 돌려준다
    postConfirmPayment({ orderId, paymentKey, amount: Number(amount) })
      .then(() => setStatus("success"))
      .catch((error) => {
        setErrorMsg(
          error.response?.data?.msg || "결제 결과를 확인하지 못했습니다. 이 화면을 새로고침해 주세요."
        );
        setStatus("fail");
      });
  }, [orderId, paymentKey, amount]);

  if (status === "loading") {
    return (
      <div className="bg-white min-h-screen flex flex-col items-center justify-center px-4 py-16">
        <div className="w-12 h-12 border-4 border-stone-200 border-t-orange-500 rounded-full animate-spin mb-4" />
        <p className="text-sm text-stone-500">결제를 확인하고 있습니다. 창을 닫지 말아주세요.</p>
      </div>
    );
  }

  if (status === "fail") {
    return (
      <div className="bg-white min-h-screen flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mb-6">
          <XCircleIcon className="w-10 h-10 text-red-400" />
        </div>
        <h1 className="text-2xl font-bold text-stone-900 mb-2">결제가 완료되지 않았습니다</h1>
        <p role="alert" className="text-sm text-stone-500 mb-8">{errorMsg}</p>
        <Link
          to="/order/list"
          className="text-sm font-semibold text-orange-500 hover:text-orange-400 transition-colors"
        >
          주문 내역 확인하기
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen flex flex-col items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center">

        {/* 성공 아이콘 */}
        <div className="mx-auto w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mb-6">
          <CheckCircleIcon className="w-10 h-10 text-green-500" />
        </div>

        <h1 className="text-2xl font-bold text-stone-900 mb-2">주문이 완료되었습니다</h1>
        <p className="text-sm text-stone-500 mb-8">주문해 주셔서 감사합니다 🎉</p>

        {/* 주문 정보 */}
        <div className="bg-stone-50 rounded-2xl border border-stone-100 p-6 text-left space-y-3 mb-8">
          <div className="flex justify-between text-sm">
            <span className="text-stone-500">주문번호</span>
            <span className="font-medium text-stone-900">{orderId || "-"}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-stone-500">결제금액</span>
            <span className="font-bold text-stone-900">
              {Number(amount).toLocaleString("ko-KR")}원
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-stone-500">결제상태</span>
            <span className="font-medium text-green-600">결제 완료</span>
          </div>
        </div>

        {/* 버튼 */}
        <div className="flex flex-col gap-3">
          <Link
            to="/products/list"
            className="w-full flex items-center justify-center rounded-xl bg-stone-900 py-3.5 text-sm font-semibold text-white hover:bg-stone-700 transition-colors"
          >
            쇼핑 계속하기
          </Link>
          <Link
            to="/"
            className="text-sm text-stone-400 hover:text-stone-600 transition-colors"
          >
            홈으로 돌아가기 →
          </Link>
        </div>

      </div>
    </div>
  );
}
