package com.belleange.mall.service;

import java.time.Duration;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.BufferingClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import lombok.extern.log4j.Log4j2;

// 토스페이먼츠 결제 승인·취소 (https://docs.tosspayments.com/reference)
@Component
@Log4j2
public class TossPaymentClient {

    private final RestTemplate restTemplate;
    private final String apiUrl;
    private final String secretKey;

    public TossPaymentClient(RestTemplateBuilder builder,
                             @Value("${com.belleange.toss.api-url}") String apiUrl,
                             @Value("${com.belleange.toss.secret-key}") String secretKey) {
        this.restTemplate = builder.setConnectTimeout(Duration.ofSeconds(5)).setReadTimeout(Duration.ofSeconds(30)).build();
        // 이렇게 감싸지 않으면 본문 길이(Content-Length) 없이 보내서, 받는 서버에 따라 거절될 수 있다
        this.restTemplate.setRequestFactory(new BufferingClientHttpRequestFactory(this.restTemplate.getRequestFactory()));
        this.apiUrl = apiUrl;
        this.secretKey = secretKey;
    }

    public void checkConfigured() {
        if (secretKey.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "결제가 설정되지 않아 주문할 수 없습니다. (TOSS_SECRET_KEY)");
        }
    }

    public void confirm(String paymentKey, String orderId, Long amount) {
        HttpHeaders headers = createHeaders();
        // 응답을 못 받아 다시 요청해도 두 번 결제되지 않고 처음 결과를 돌려받는다
        headers.set("Idempotency-Key", paymentKey);

        Map<?, ?> payment;
        try {
            payment = post("/v1/payments/confirm", headers,
                    Map.of("paymentKey", paymentKey, "orderId", orderId, "amount", amount));
        } catch (HttpClientErrorException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "결제가 승인되지 않았습니다. " + getError(e, "message"), e);
        } catch (RestClientException e) {
            log.error("토스 결제 승인 실패: {}", e.getMessage());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "결제 결과를 확인하지 못했습니다. 이 화면을 새로고침해 주세요.", e);
        }

        // 가상계좌는 승인돼도 아직 입금 전이다. 입금 확인 기능이 없으니 받지 않는다
        if (!"DONE".equals(payment.get("status"))) {
            cancel(paymentKey, "지원하지 않는 결제 수단");
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "바로 결제되는 수단만 쓸 수 있습니다. 다른 결제 수단을 골라 주세요.");
        }
    }

    public void cancel(String paymentKey, String reason) {
        checkConfigured();
        try {
            post("/v1/payments/{paymentKey}/cancel", createHeaders(), Map.of("cancelReason", reason), paymentKey);
        } catch (HttpClientErrorException e) {
            // 지난번에 토스에서는 취소됐는데 응답만 못 받은 경우다
            if ("ALREADY_CANCELED_PAYMENT".equals(getError(e, "code"))) {
                return;
            }
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "결제를 취소하지 못했습니다. " + getError(e, "message"), e);
        } catch (RestClientException e) {
            log.error("토스 결제 취소 실패: {}", e.getMessage());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "결제를 취소하지 못했습니다. 잠시 후 다시 시도해 주세요.", e);
        }
    }

    private HttpHeaders createHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.setBasicAuth(secretKey, "");
        return headers;
    }

    private Map<?, ?> post(String path, HttpHeaders headers, Map<String, Object> body, Object... pathVariables) {
        return restTemplate.postForObject(apiUrl + path, new HttpEntity<>(body, headers), Map.class, pathVariables);
    }

    private String getError(HttpClientErrorException e, String field) {
        Map<?, ?> body = e.getResponseBodyAs(Map.class);
        return body == null ? "" : String.valueOf(body.get(field));
    }
}
