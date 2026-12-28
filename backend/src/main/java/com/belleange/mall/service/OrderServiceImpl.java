package com.belleange.mall.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.belleange.mall.domain.CartItem;
import com.belleange.mall.domain.Member;
import com.belleange.mall.domain.Order;
import com.belleange.mall.domain.OrderItem;
import com.belleange.mall.domain.OrderStatus;
import com.belleange.mall.domain.Product;
import com.belleange.mall.domain.ProductImages;
import com.belleange.mall.dto.CartOrderDTO;
import com.belleange.mall.dto.OrderDTO;
import com.belleange.mall.dto.OrderHistDTO;
import com.belleange.mall.dto.OrderItemDTO;
import com.belleange.mall.dto.OrderReadyDTO;
import com.belleange.mall.dto.PaymentConfirmDTO;
import com.belleange.mall.repository.CartItemRepository;
import com.belleange.mall.repository.MemberRepository;
import com.belleange.mall.repository.OrderRepository;
import com.belleange.mall.repository.ProductRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@Service
@Transactional
@RequiredArgsConstructor
@Log4j2
public class OrderServiceImpl implements OrderService {

    private final ProductRepository productRepository;
    private final MemberRepository memberRepository;
    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;
    private final TossPaymentClient tossPaymentClient;

    @Override
    public OrderReadyDTO order(OrderDTO orderDTO, String email) {
        tossPaymentClient.checkConfigured();

        Product product = productRepository.findById(orderDTO.getProductPno())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "없는 상품입니다."));
        checkOrderable(product, orderDTO.getCount());

        Member member = memberRepository.findByEmail(email);
        List<OrderItem> orderItemList = List.of(OrderItem.createOrderProduct(product, orderDTO.getCount()));
        Order order = orderRepository.save(Order.createOrder(member, orderItemList, orderDTO));

        return new OrderReadyDTO(order.getPaymentOrderId(), order.getTotalOrderPrice());
    }

    @Override
    public OrderReadyDTO orders(List<CartItem> cartItems, String email, CartOrderDTO cartOrderDTO) {
        tossPaymentClient.checkConfigured();

        Member member = memberRepository.findByEmail(email);
        List<OrderItem> orderItemList = new ArrayList<>();

        for (CartItem cartItem : cartItems) {
            checkOrderable(cartItem.getProduct(), cartItem.getCount());

            OrderItem orderItem = OrderItem.createOrderProduct(cartItem.getProduct(), cartItem.getCount());
            orderItem.setCartItemCino(cartItem.getCino());
            orderItemList.add(orderItem);
        }
        Order order = orderRepository.save(Order.createOrder(member, orderItemList, cartOrderDTO));

        return new OrderReadyDTO(order.getPaymentOrderId(), order.getTotalOrderPrice());
    }

    private void checkOrderable(Product product, int count) {
        if (product.isDelFlag()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "판매가 끝난 상품입니다: " + product.getPname());
        }
        if (count < 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "최소 주문 수량은 1개 입니다.");
        }
        if (product.getStockNumber() < count) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "재고가 부족합니다: " + product.getPname());
        }
    }

    @Override
    public void confirmPayment(PaymentConfirmDTO paymentConfirmDTO, String email) {
        Order order = orderRepository.findByPaymentOrderIdForUpdate(paymentConfirmDTO.getOrderId())
                .filter(found -> found.getMember().getEmail().equals(email))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "주문을 찾을 수 없습니다."));

        if (order.getOrderStatus() == OrderStatus.CANCEL) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "취소된 주문입니다.");
        }
        if (!order.getTotalOrderPrice().equals(paymentConfirmDTO.getAmount())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "결제 금액이 주문 금액과 다릅니다.");
        }
        if (Boolean.TRUE.equals(order.getPaid())) {
            // 완료 화면을 새로고침한 경우다
            if (paymentConfirmDTO.getPaymentKey().equals(order.getPaymentKey())) {
                return;
            }
            throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 결제한 주문입니다.");
        }

        lockProducts(order);
        for (OrderItem orderItem : order.getOrderItems()) {
            checkOrderable(orderItem.getProduct(), orderItem.getCount());
            orderItem.getProduct().removeStock(orderItem.getCount());

            if (orderItem.getCartItemCino() != null) {
                cartItemRepository.findById(orderItem.getCartItemCino()).ifPresent(cartItemRepository::delete);
            }
        }
        order.completePayment(paymentConfirmDTO.getPaymentKey());

        // 승인은 맨 마지막에 받는다. 승인에 실패하면 위에서 바꾼 재고와 장바구니가 모두 되돌아간다
        orderRepository.flush();
        tossPaymentClient.confirm(paymentConfirmDTO.getPaymentKey(), order.getPaymentOrderId(), order.getTotalOrderPrice());
    }

    // 여러 사람이 같은 상품을 동시에 주문해도 재고가 틀어지지 않게 잠근다
    private void lockProducts(Order order) {
        productRepository.findAllForUpdate(order.getOrderItems().stream()
                .map(orderItem -> orderItem.getProduct().getPno())
                .toList());
    }

    @Override
    public Page<OrderHistDTO> getOrderList(String email, Pageable pageable) {
        // JOIN FETCH로 orderItems와 product를 한 번에 로딩 (N+1 방지)
        List<Order> orders = orderRepository.findOrders(email, pageable);
        Long totalCount = orderRepository.countOrder(email);

        List<OrderHistDTO> orderHistDTOs = new ArrayList<>();

        for (Order order : orders) {
            OrderHistDTO orderHistDTO = new OrderHistDTO(order);
            List<OrderItem> orderItems = order.getOrderItems();
            for (OrderItem orderItem : orderItems) {
                ProductImages productImages = productRepository.selectOrderImg(
                        orderItem.getProduct().getPno());
                OrderItemDTO orderItemDTO =
                        new OrderItemDTO(orderItem, productImages == null ? null : productImages.getFileName());
                orderHistDTO.addOrderItemDto(orderItemDTO);
            }
            orderHistDTOs.add(orderHistDTO);
        }
        return new PageImpl<>(orderHistDTOs, pageable, totalCount);
    }

    @Override
    public void cancelOrder(Long orderId, String email) {
        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "주문을 찾을 수 없습니다."));

        if (!order.getMember().getEmail().equals(email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "주문 취소를 하실수 없습니다. 관리자에게 문의해주세요");
        }
        if (order.getOrderStatus() == OrderStatus.CANCEL) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "이미 취소된 주문입니다.");
        }
        if (Boolean.FALSE.equals(order.getPaid())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "아직 결제하지 않은 주문입니다.");
        }

        lockProducts(order);
        order.cancelOrder();

        // 결제 취소에 실패하면 주문 취소도 되돌아간다
        orderRepository.flush();
        if (order.getPaymentKey() != null) {
            tossPaymentClient.cancel(order.getPaymentKey(), "고객 주문 취소");
        }
    }
}
