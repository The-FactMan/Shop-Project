package com.belleange.mall.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

// 결제창이 끝난 뒤 토스가 주소에 붙여 돌려주는 값
@Getter
@Setter
public class PaymentConfirmDTO {
    @NotBlank
    private String paymentKey;

    @NotBlank
    private String orderId;

    @NotNull
    private Long amount;
}
