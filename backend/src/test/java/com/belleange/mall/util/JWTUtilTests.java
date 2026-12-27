package com.belleange.mall.util;

import io.jsonwebtoken.security.WeakKeyException;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class JWTUtilTests {

  private static final String KEY = "test-only-key-0123456789-abcdefghij";
  // 예전에 코드에 적혀 공개됐던 키
  private static final String OLD_KEY = "1234567890".repeat(4);

  @Test
  void 같은_키로_만든_토큰은_통과한다() {
    new JWTUtil(KEY);
    String token = JWTUtil.generateToken(Map.of("email", "test@example.com"), 10);
    assertEquals("test@example.com", JWTUtil.validateToken(token).get("email"));
  }

  @Test
  void 옛_키로_만든_토큰은_거부한다() {
    new JWTUtil(OLD_KEY);
    String oldToken = JWTUtil.generateToken(Map.of("email", "test@example.com"), 10);
    new JWTUtil(KEY);
    assertThrows(CustomJWTException.class, () -> JWTUtil.validateToken(oldToken));
  }

  @Test
  void 짧은_키는_만들_때_실패한다() {
    assertThrows(WeakKeyException.class, () -> new JWTUtil("short"));
  }
}
