import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useRecoilValue } from "recoil";
import { orderState } from "../../atoms/orderState";
import { API_SERVER_HOST } from "../../api/productApi";

export function OrderSuccessComponent() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const orders = useRecoilValue(orderState);

  // URL 파라미터에서 결제 결과 정보 추출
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

    // 토스페이먼츠 결제 확인 요청 - 백엔드 서버로 전송
    async function confirm() {
      const response = await fetch(`${API_SERVER_HOST}/confirm`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      });

      const json = await response.json();

      if (!response.ok) {
        // 결제 실패 처리
        navigate(`/fail?message=${json.message}&code=${json.code}`);
        return;
      }
    }
    confirm();
  }, []);

  return (
    <div className="w-full flex justify-center items-center p-2 border-2">
      <div className="result wrapper">
        <div className="box_section">
          <main className="grid min-h-full place-items-center bg-white px-6 py-24 sm:py-32 lg:px-8">
            <div className="text-center">
              <p className="text-base font-semibold">결제 완료</p>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-900 sm:text-5xl">
                주문이 완료되었습니다
              </h1>
              <p className="mt-6 text-base leading-7 text-gray-600">{`주문번호: ${orderId || "-"}`}</p>
              <p className="text-gray-600">{`결제 금액: ${Number(amount).toLocaleString()}원`}</p>
              <p className="text-gray-600">{`결제 번호(paymentKey): ${paymentKey}`}</p>
              <p className="text-gray-600">{`결제 상태(status): 결제 완료`}</p>
              <div className="mt-10 flex flex-col items-center justify-center gap-y-4">
                <a
                  href="/products/list"
                  className="flex items-center justify-center rounded-md border border-transparent bg-orange-100 px-6 py-3 text-base font-medium text-gray-600 shadow-sm hover:bg-orange-200 h-12"
                >
                  쇼핑 계속하기
                </a>
                <a href="/" className="text-sm font-semibold text-gray-900">
                  메인 페이지로 <span aria-hidden="true">&rarr;</span>
                </a>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
