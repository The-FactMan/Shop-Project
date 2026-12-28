import { postAddOrder, postCartOrder } from "../api/orderApi";

// 서버에 결제 대기 주문을 만들고 { orderId, amount }를 돌려받는다
const useCustomOrder = () => {
  //단일상품 주문
  const addOrder = (param) => postAddOrder(param);

  //장바구니 주문
  const cartOrder = (param) => postCartOrder(param);

  return { addOrder, cartOrder };
};

export default useCustomOrder;
