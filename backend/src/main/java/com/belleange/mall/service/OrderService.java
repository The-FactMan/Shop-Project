package com.belleange.mall.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.jaxb.SpringDataJaxb.OrderDto;

import com.belleange.mall.domain.CartItem;
import com.belleange.mall.dto.CartOrderDTO;
import com.belleange.mall.dto.OrderDTO;
import com.belleange.mall.dto.OrderHistDTO;
import com.belleange.mall.dto.OrderReadyDTO;
import com.belleange.mall.dto.PaymentConfirmDTO;

import jakarta.transaction.Transactional;
import jakarta.validation.Valid;

@Transactional
public interface OrderService {
    // 결제 대기 주문을 만든다
    public OrderReadyDTO order(OrderDTO orderDTO, String email);

    public Page<OrderHistDTO> getOrderList(String email, Pageable pageable);

    // 토스 승인을 받아 주문을 확정한다
    public void confirmPayment(PaymentConfirmDTO paymentConfirmDTO, String email);

    public void cancelOrder(Long orderId, String email);

    public OrderReadyDTO orders(List<CartItem> cartItems, String email, CartOrderDTO cartOrderDTO);


}
