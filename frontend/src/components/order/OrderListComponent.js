import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import FetchingModal from "../common/FetchingModal";
import PageComponent from "../common/PageComponent";
import { getOrder, postCancel } from "../../api/orderApi";
import useCustomLogin from "../../hooks/useCustomLogin";
import { getProductImageUrl } from "../../api/productApi";
import { ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/20/solid";

const statusLabel = (status) => {
  const map = {
    ORDER: "주문완료",
    CANCEL: "취소됨",
    SHIPPED: "배송중",
    DELIVERED: "배송완료",
  };
  return map[status] || status;
};

const statusColor = (status) => {
  if (status === "CANCEL") return "text-red-500 bg-red-50";
  if (status === "DELIVERED") return "text-green-600 bg-green-50";
  if (status === "SHIPPED") return "text-blue-600 bg-blue-50";
  return "text-orange-600 bg-orange-50";
};

const formatDate = (dateString) => {
  if (!dateString) return "";
  return dateString.split("T")[0].replace(/-/g, ".");
};

const formatPrice = (price) =>
  Number(price).toLocaleString("ko-KR");

// 서버의 쪽 정보(0부터 시작)를 PageComponent가 쓰는 모양(1부터 시작, 10쪽씩)으로 바꾼다
const toPageData = ({ number, totalPages }) => {
  const start = Math.floor(number / 10) * 10 + 1;
  const end = Math.min(start + 9, totalPages);
  return {
    current: number + 1,
    pageNumList: Array.from({ length: end - start + 1 }, (_, i) => start + i),
    prev: start > 1,
    prevPage: start - 1,
    next: end < totalPages,
    nextPage: end + 1,
  };
};

const OrderListComponent = () => {
  const { isLogin, loginState } = useCustomLogin();
  const [page, setPage] = useState(0);
  const size = 4;
  const queryClient = useQueryClient();
  const [expandedOrders, setExpandedOrders] = useState({});
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const { data, isError, error, isFetching } = useQuery(
    ["order/list", page, size],
    () => getOrder({ page, size }),
    {
      staleTime: 5 * 1000,
      onError: (error) => console.error("Error fetching orders:", error),
    }
  );

  const cancelOrderMutation = useMutation((orderId) => postCancel(orderId), {
    onSuccess: () => {
      queryClient.invalidateQueries(["order/list"]);
      showToast("주문이 취소되었습니다.");
    },
    onError: (error) => {
      showToast(error.response?.data?.msg || "주문을 취소하지 못했습니다. 다시 시도해주세요.", "error");
    },
  });

  const handleCancelOrder = (orderId) => {
    if (window.confirm("주문을 취소하시겠습니까?")) {
      cancelOrderMutation.mutate(orderId);
    }
  };

  const toggleExpand = (orderId) => {
    setExpandedOrders((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  if (isFetching) return <FetchingModal />;
  if (isError) return (
    <div className="py-16 text-center text-stone-400 text-sm">
      오류가 발생했습니다: {error.message}
    </div>
  );

  return (
    <div className="bg-stone-50 min-h-screen">
      {/* 토스트 알림 */}
      {toast && (
        <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium transition-all ${
          toast.type === "error"
            ? "bg-red-600 text-white"
            : "bg-stone-900 text-white"
        }`}>
          {toast.msg}
        </div>
      )}
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="border-b border-stone-200 pb-6 mb-8">
          <h1 className="text-2xl font-bold text-stone-900">주문 내역</h1>
          {isLogin && (
            <p className="mt-1 text-sm text-stone-500">
              {loginState.nickname} 님의 주문 내역입니다.
            </p>
          )}
        </div>

        {(!data || data.content.length === 0) && (
          <div className="py-24 text-center text-stone-400 text-sm">
            주문 내역이 없습니다.
          </div>
        )}

        <div className="space-y-4">
          {data &&
            data.content.map((order) => {
              const isExpanded = expandedOrders[order.orderId];
              const visibleItems = isExpanded
                ? order.orderItemDtoList
                : order.orderItemDtoList.slice(0, 1);

              return (
                <div
                  key={order.orderId}
                  className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden"
                >
                  {/* 주문 헤더 */}
                  <div className="flex items-center justify-between px-6 py-4 bg-stone-50 border-b border-stone-100">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-stone-900">
                        주문 #{order.orderId}
                      </span>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusColor(order.orderStatus)}`}
                      >
                        {statusLabel(order.orderStatus)}
                      </span>
                    </div>
                    {order.orderStatus !== "CANCEL" && (
                      <button
                        className="text-xs font-medium text-stone-400 hover:text-red-500 transition-colors border border-stone-200 rounded-lg px-3 py-1.5 hover:border-red-200"
                        onClick={() => handleCancelOrder(order.orderId)}
                      >
                        주문 취소
                      </button>
                    )}
                  </div>

                  {/* 주문 정보 */}
                  <div className="px-6 py-4 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1.5 text-sm border-b border-stone-50">
                    <div className="flex gap-2">
                      <span className="text-stone-400 w-20 flex-shrink-0">주문일</span>
                      <span className="text-stone-700">{formatDate(order.orderDate)}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-stone-400 w-20 flex-shrink-0">수령인</span>
                      <span className="text-stone-700">{order.dname}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-stone-400 w-20 flex-shrink-0">연락처</span>
                      <span className="text-stone-700">{order.tel}</span>
                    </div>
                    <div className="flex gap-2 sm:col-span-2">
                      <span className="text-stone-400 w-20 flex-shrink-0">배송지</span>
                      <span className="text-stone-700">
                        {order.deliveryAddress} {order.detailAddress}
                      </span>
                    </div>
                    {order.dmemo && (
                      <div className="flex gap-2 sm:col-span-2">
                        <span className="text-stone-400 w-20 flex-shrink-0">배송메모</span>
                        <span className="text-stone-700">{order.dmemo}</span>
                      </div>
                    )}
                  </div>

                  {/* 주문 상품 목록 */}
                  <div className="px-6 py-4 divide-y divide-stone-50">
                    {visibleItems.map((item, index) => (
                      <div key={index} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                        {item.uploadFileNames ? (
                          <img
                            src={getProductImageUrl(item.uploadFileNames)}
                            alt={item.pname}
                            className="h-16 w-16 rounded-xl object-cover bg-stone-100 flex-shrink-0"
                          />
                        ) : (
                          <div className="h-16 w-16 rounded-xl bg-stone-100 flex-shrink-0 flex items-center justify-center text-stone-300 text-xs">
                            이미지 없음
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-stone-800 truncate">{item.pname}</p>
                          <p className="text-xs text-stone-400 mt-0.5">수량: {item.count}개</p>
                        </div>
                        <p className="text-sm font-bold text-stone-900 flex-shrink-0">
                          {formatPrice(item.orderPrice)}원
                        </p>
                      </div>
                    ))}

                    {order.orderItemDtoList.length > 1 && (
                      <button
                        className="w-full pt-3 text-xs text-stone-400 hover:text-stone-600 flex items-center justify-center gap-1 transition-colors"
                        onClick={() => toggleExpand(order.orderId)}
                      >
                        {isExpanded ? (
                          <>접기 <ChevronUpIcon className="w-4 h-4" /></>
                        ) : (
                          <>상품 {order.orderItemDtoList.length - 1}개 더보기 <ChevronDownIcon className="w-4 h-4" /></>
                        )}
                      </button>
                    )}
                  </div>

                  {/* 결제 금액 */}
                  <div className="px-6 py-4 bg-stone-50 border-t border-stone-100 flex justify-between items-center">
                    <span className="text-sm text-stone-500">총 결제 금액</span>
                    <span className="text-base font-bold text-stone-900">
                      {formatPrice(order.totalOrderPrice)}원
                    </span>
                  </div>
                </div>
              );
            })}
        </div>

        {data && data.totalPages > 1 && (
          <PageComponent
            serverData={toPageData(data)}
            movePage={({ page }) => setPage(page - 1)}
          />
        )}
      </div>
    </div>
  );
};

export default OrderListComponent;
