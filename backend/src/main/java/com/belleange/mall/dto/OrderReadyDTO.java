package com.belleange.mall.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

// 결제창을 여는 데 필요한 값
@Getter
@AllArgsConstructor
public class OrderReadyDTO {
    private String orderId;
    private Long amount;
}
