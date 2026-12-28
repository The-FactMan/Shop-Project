package com.belleange.mall.controller;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.belleange.mall.dto.OrderDTO;
import com.belleange.mall.dto.OrderHistDTO;
import com.belleange.mall.dto.OrderReadyDTO;
import com.belleange.mall.dto.PaymentConfirmDTO;
import com.belleange.mall.service.OrderService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
public class OrderController {
    private final OrderService orderService;

    @PostMapping(value = "/api/order")
    public ResponseEntity<OrderReadyDTO> order(@RequestBody @Valid OrderDTO orderDTO
            , BindingResult bindingResult, Principal principal) {

        if (bindingResult.hasErrors()) {
            StringBuilder sb = new StringBuilder();
            List<FieldError> fieldErrors = bindingResult.getFieldErrors();

            for (FieldError fieldError : fieldErrors) {
                sb.append(fieldError.getDefaultMessage());
            }
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, sb.toString());
        }

        return ResponseEntity.ok(orderService.order(orderDTO, principal.getName()));
    }

    // 결제창이 끝난 뒤 부른다. 여기서 승인돼야 실제로 결제된다
    @PostMapping("/api/order/confirm")
    public Map<String, String> confirmPayment(@RequestBody @Valid PaymentConfirmDTO paymentConfirmDTO, Principal principal) {

        orderService.confirmPayment(paymentConfirmDTO, principal.getName());
        return Map.of("result", "success");
    }

    @GetMapping(value = {"/api/orders", "/orders/{page}"})
    @ResponseBody
    public ResponseEntity<Page<OrderHistDTO>> orderHist(@PathVariable("page") Optional<Integer> page,
                                                        @RequestParam(name = "page", defaultValue = "0") int pageParam,
                                                        Principal principal) {

        Pageable pageable = PageRequest.of(Math.max(page.orElse(pageParam), 0), 4);
        Page<OrderHistDTO> orderHistDTOList = orderService.getOrderList(principal.getName(), pageable);

        return ResponseEntity.ok().body(orderHistDTOList);
    }

    @PostMapping("/api/order/{orderId}/cancel")
    public @ResponseBody ResponseEntity cancelOrder(@PathVariable("orderId") Long orderId, Principal principal) {

        orderService.cancelOrder(orderId, principal.getName());
        return new ResponseEntity<Long>(orderId, HttpStatus.OK);
    }
}
