package com.belleange.mall.controller;

import com.belleange.mall.domain.MemberRole;
import com.belleange.mall.domain.Product;
import com.belleange.mall.repository.ProductRepository;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

import java.io.IOException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;

import static org.junit.jupiter.api.Assertions.*;

public class PaymentTests extends ApiTestSupport {

    // 토스 대신 응답하는 가짜 서버. 결제 번호에 reject가 있으면 거절하고, vbank가 있으면 가상계좌로 답한다
    private static final HttpServer TOSS = startFakeToss();
    private static final List<String> TOSS_CALLS = new CopyOnWriteArrayList<>();

    @Autowired
    ProductRepository productRepository;

    private Long pno;
    private String token;

    @DynamicPropertySource
    static void useFakeToss(DynamicPropertyRegistry registry) {
        registry.add("com.belleange.toss.api-url", () -> "http://127.0.0.1:" + TOSS.getAddress().getPort());
    }

    private static HttpServer startFakeToss() {
        try {
            HttpServer server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
            server.createContext("/", exchange -> {
                String request = exchange.getRequestURI().getPath()
                        + " " + new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                TOSS_CALLS.add(request);

                boolean reject = request.contains("reject");
                String body = reject ? "{\"code\":\"REJECT\",\"message\":\"잔액 부족\"}"
                        : request.contains("vbank") ? "{\"status\":\"WAITING_FOR_DEPOSIT\"}" : "{\"status\":\"DONE\"}";
                byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
                exchange.getResponseHeaders().add("Content-Type", "application/json");
                exchange.sendResponseHeaders(reject ? 400 : 200, bytes.length);
                exchange.getResponseBody().write(bytes);
                exchange.close();
            });
            server.start();
            return server;
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }

    @AfterAll
    static void stopFakeToss() {
        TOSS.stop(0);
    }

    @BeforeEach
    void setUp() {
        Product product = Product.builder().pname("시험 상품").price(10000).stockNumber(10).build();
        product.addImageString("a.jpg");
        pno = productRepository.save(product).getPno();
        token = token(newMember(MemberRole.USER));
        TOSS_CALLS.clear();
    }

    private ResponseEntity<Map> order(int count) {
        return call(HttpMethod.POST, "/api/order", Map.of("productPno", pno, "count", count, "totalOrderPrice", 1), token);
    }

    private int confirm(Map<?, ?> ready, Object amount, String paymentKey, String token) {
        Map<String, Object> body = Map.of("orderId", ready.get("orderId"), "amount", amount, "paymentKey", paymentKey);
        return call(HttpMethod.POST, "/api/order/confirm", body, token).getStatusCode().value();
    }

    private int stock() {
        return productRepository.findById(pno).orElseThrow().getStockNumber();
    }

    private List<Map<String, Object>> orders() {
        return (List<Map<String, Object>>) call(HttpMethod.GET, "/api/orders", null, token).getBody().get("content");
    }

    @Test
    @DisplayName("금액은 서버가 계산하고, 결제 전에는 재고와 주문 내역이 그대로다")
    void orderBeforePayment() {
        assertEquals(13000, order(1).getBody().get("amount")); // 3만 원 미만은 배송비 3천 원
        assertEquals(30000, order(3).getBody().get("amount"));
        assertEquals(10, stock());
        assertTrue(orders().isEmpty());
    }

    @Test
    @DisplayName("금액이 다르거나 남의 주문이면 토스에 승인을 요청하지 않는다")
    void rejectForgedConfirm() {
        Map<?, ?> ready = order(1).getBody();

        assertEquals(400, confirm(ready, 1, "key-forged", token));
        assertEquals(404, confirm(ready, 13000, "key-forged", token(newMember(MemberRole.USER))));
        assertTrue(TOSS_CALLS.isEmpty());
    }

    @Test
    @DisplayName("토스가 거절하거나 가상계좌면 주문이 확정되지 않는다")
    void rejectedByToss() {
        Map<?, ?> ready = order(1).getBody();

        assertEquals(400, confirm(ready, 13000, "key-reject", token));
        assertEquals(400, confirm(ready, 13000, "key-vbank", token));
        assertTrue(TOSS_CALLS.get(TOSS_CALLS.size() - 1).startsWith("/v1/payments/key-vbank/cancel"));
        assertEquals(10, stock());
        assertTrue(orders().isEmpty());
    }

    @Test
    @DisplayName("승인되면 재고가 한 번만 줄고, 취소도 한 번만 된다")
    void confirmAndCancelOnce() {
        Map<?, ?> ready = order(2).getBody();

        assertEquals(200, confirm(ready, 23000, "key-ok", token));
        assertEquals(200, confirm(ready, 23000, "key-ok", token)); // 완료 화면 새로고침
        assertEquals(8, stock());
        assertEquals(1, TOSS_CALLS.size());

        String cancelPath = "/api/order/" + orders().get(0).get("orderId") + "/cancel";
        HttpMethod post = HttpMethod.POST;
        assertEquals(403, restTemplate.exchange(cancelPath, post, bearer(token(newMember(MemberRole.USER))), String.class).getStatusCode().value());
        assertEquals(200, restTemplate.exchange(cancelPath, post, bearer(token), String.class).getStatusCode().value());
        assertEquals(400, restTemplate.exchange(cancelPath, post, bearer(token), String.class).getStatusCode().value());
        assertEquals(10, stock());
        assertEquals("CANCEL", orders().get(0).get("orderStatus"));
    }

    private HttpEntity<Void> bearer(String token) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);
        return new HttpEntity<>(headers);
    }

    @Test
    @DisplayName("사진 없는 상품을 주문해도 주문 내역이 열린다")
    void orderWithoutImage() {
        pno = productRepository.save(Product.builder().pname("사진 없음").price(10000).stockNumber(10).build()).getPno();
        assertEquals(200, confirm(order(1).getBody(), 13000, "key-noimage", token));
        assertEquals(1, orders().size());
    }

    @Test
    @DisplayName("사진 없는 상품도 장바구니에 보이고 뺄 수 있다")
    void cartWithoutImage() {
        String email = newMember(MemberRole.USER);
        token = token(email);
        Long noImagePno = productRepository.save(Product.builder().pname("사진 없음").price(10000).stockNumber(10).build()).getPno();
        changeCart(email, pno);
        List<Map<String, Object>> items = changeCart(email, noImagePno);

        assertEquals(2, items.size());
        assertEquals("사진 없음", items.get(0).get("pname"));
        assertNull(items.get(0).get("imageFile"));
        assertEquals("a.jpg", items.get(1).get("imageFile"));

        List<?> left = restTemplate.exchange("/api/cart/" + items.get(1).get("cino"), HttpMethod.GET, bearer(token), List.class).getBody();
        assertEquals(1, left.size());
    }

    private List<Map<String, Object>> changeCart(String email, Long pno) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);
        return restTemplate.exchange("/api/cart/change", HttpMethod.POST,
                new HttpEntity<>(Map.of("email", email, "pno", pno, "count", 1), headers), List.class).getBody();
    }

    @Test
    @DisplayName("재고보다 많거나 0개 이하면 주문할 수 없다")
    void invalidCount() {
        assertEquals(400, order(11).getStatusCode().value());
        assertEquals(400, order(0).getStatusCode().value());
        assertEquals(400, order(-1).getStatusCode().value());
    }
}
