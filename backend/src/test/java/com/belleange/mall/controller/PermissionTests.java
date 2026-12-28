package com.belleange.mall.controller;

import com.belleange.mall.domain.MemberRole;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

public class PermissionTests extends ApiTestSupport {

    // 로그인하지 않았을 때 JWTCheckFilter가 돌려주는 응답
    private static final Map<String, String> LOGIN_REQUIRED = Map.of("error", "ERROR_ACCESS_TOKEN");

    private String owner;
    private String ownerToken;
    private String otherToken;

    @BeforeEach
    void setUp() {
        owner = newMember(MemberRole.USER);
        ownerToken = token(owner);
        otherToken = token(newMember(MemberRole.USER));
    }

    @Test
    @DisplayName("회원 정보는 본인만 보고, 비밀번호는 응답에 없다")
    void readMember() {
        assertEquals(LOGIN_REQUIRED, call(HttpMethod.GET, "/api/member/" + owner, null, null).getBody());
        assertEquals(403, call(HttpMethod.GET, "/api/member/" + owner, null, otherToken).getStatusCode().value());

        Map<?, ?> mine = call(HttpMethod.GET, "/api/member/" + owner, null, ownerToken).getBody();
        assertEquals("시험회원", mine.get("nickname"));
        assertFalse(mine.toString().contains("$2a$"));
        assertFalse(login(owner, PASSWORD).containsKey("pw"));
    }

    @Test
    @DisplayName("남의 비밀번호는 바꿀 수 없다")
    void modifyMember() {
        Map<String, String> body = Map.of("email", owner, "pw", "changed", "nickname", "바뀜");

        assertEquals(LOGIN_REQUIRED, call(HttpMethod.PUT, "/api/member/modify", body, null).getBody());
        assertEquals(403, call(HttpMethod.PUT, "/api/member/modify", body, otherToken).getStatusCode().value());
        assertTrue(login(owner, PASSWORD).containsKey("accessToken"));

        assertEquals(200, call(HttpMethod.PUT, "/api/member/modify", body, ownerToken).getStatusCode().value());
        assertTrue(login(owner, "changed").containsKey("accessToken"));
    }

    @Test
    @DisplayName("이미 있는 이메일로 가입해도 기존 회원이 덮이지 않는다")
    void joinTwice() {
        Map<String, Object> body = Map.of("email", owner, "pw", "stolen", "nickname", "가로채기",
                "social", false, "roleNames", List.of());

        assertEquals(409, call(HttpMethod.POST, "/api/member/join", body, null).getStatusCode().value());
        assertTrue(login(owner, PASSWORD).containsKey("accessToken"));
    }

    @Test
    @DisplayName("비밀글은 작성자와 관리자만 읽는다")
    void secretAsk() {
        Map<String, Object> body = Map.of("title", "비밀", "text", "비밀 내용", "secret", true, "writer", "other@example.com");
        Object ano = call(HttpMethod.POST, "/api/ask/register", body, ownerToken).getBody().get("ANO");
        String path = "/api/ask/" + ano;

        assertEquals(403, call(HttpMethod.GET, path, null, null).getStatusCode().value());
        assertEquals(403, call(HttpMethod.GET, path, null, otherToken).getStatusCode().value());
        assertEquals(owner, call(HttpMethod.GET, path, null, ownerToken).getBody().get("writer"));
        assertEquals("비밀 내용", call(HttpMethod.GET, path, null, token(newMember(MemberRole.ADMIN))).getBody().get("text"));
        assertFalse(restTemplate.getForObject("/api/ask/list", String.class).contains("비밀 내용"));

        assertEquals(403, call(HttpMethod.PUT, path, Map.of("title", "x", "text", "x"), otherToken).getStatusCode().value());
        assertEquals(403, call(HttpMethod.DELETE, path, null, otherToken).getStatusCode().value());
        assertEquals(200, call(HttpMethod.DELETE, path, null, ownerToken).getStatusCode().value());
    }

    @Test
    @DisplayName("문의 작성자 이메일은 본인과 관리자에게만 다 보인다")
    void maskWriter() {
        Object ano = call(HttpMethod.POST, "/api/ask/register", Map.of("title", "공개", "text", "내용"), ownerToken).getBody().get("ANO");
        String path = "/api/ask/" + ano;
        String masked = owner.substring(0, 3) + "***";

        assertFalse(restTemplate.getForObject("/api/ask/list", String.class).contains("@"));
        assertEquals(masked, call(HttpMethod.GET, path, null, null).getBody().get("writer"));
        assertEquals(masked, call(HttpMethod.GET, path, null, otherToken).getBody().get("writer"));
        assertEquals(owner, call(HttpMethod.GET, path, null, ownerToken).getBody().get("writer"));
        assertEquals(owner, call(HttpMethod.GET, path, null, token(newMember(MemberRole.ADMIN))).getBody().get("writer"));
    }

    @Test
    @DisplayName("남의 후기는 고치거나 지울 수 없고, 번호를 넣어 등록해도 덮이지 않는다")
    void review() {
        Map<String, Object> body = new HashMap<>(Map.of("pno", 1, "grade", 5, "reviewContent", "좋아요"));
        Object rno = call(HttpMethod.POST, "/review/add/1", body, ownerToken).getBody().get("rno");

        body.put("rno", rno);
        body.put("reviewContent", "덮어쓰기");
        call(HttpMethod.POST, "/review/add/1", body, otherToken);
        assertEquals(403, call(HttpMethod.PUT, "/review/modify/1/" + rno, body, otherToken).getStatusCode().value());
        assertEquals(403, call(HttpMethod.DELETE, "/review/remove/" + rno, null, otherToken).getStatusCode().value());
        assertEquals("좋아요", call(HttpMethod.GET, "/review/read/" + rno, null, otherToken).getBody().get("reviewContent"));
    }

    @Test
    @DisplayName("일반 회원은 상품을 지울 수 없다")
    void adminOnly() {
        ResponseEntity<Map> response = call(HttpMethod.DELETE, "/api/products/1", null, ownerToken);
        assertEquals(403, response.getStatusCode().value());
    }
}
