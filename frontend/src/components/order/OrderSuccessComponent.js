import { useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useRecoilValue } from "recoil";
import { orderState } from "../../atoms/orderState";
import { API_SERVER_HOST } from "../../api/productApi";
import { CheckCircleIcon } from "@heroicons/react/24/outline";

export function OrderSuccessComponent() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const orders = useRecoilValue(orderState);

  const orderId = searchParams.get("orderId");
  const amount = searchParams.get("amount");
  const paymentKey = searchParams.get("paymentKey");

  useEffect(() => {
    const requestData = {
      orderId,
      customerEmail: searchParams.get("customerEmail"),
      amount,
      paymentKey,
      status: searchParams.get("status"),
    };

    async function confirm() {
      const response = await fetch(`${API_SERVER_HOST}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      });
      const json = await response.json();
      if (!response.ok) {
        navigate(`/fail?message=${json.message}&code=${json.code}`);
      }
    }
    confirm();
  }, []);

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
