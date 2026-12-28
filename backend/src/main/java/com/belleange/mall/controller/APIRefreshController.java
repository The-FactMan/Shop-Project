package com.belleange.mall.controller;

import java.util.Map;

import com.belleange.mall.util.CustomJWTException;
import com.belleange.mall.util.JWTUtil;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@RestController // 이 클래스는 REST API를 처리하는 컨트롤러입니다.
@RequiredArgsConstructor // Lombok으로 자동으로 생성자 생성
@Log4j2 // Lombok으로 자동으로 로깅 기능을 추가
public class APIRefreshController {

    @RequestMapping("/api/member/refresh") // "/api/member/refresh" 경로로 들어오는 요청을 처리합니다.
    public Map<String, Object> refresh(@RequestHeader("Authorization") String authHeader, String refreshToken) {

        if (refreshToken == null) { // 만약 refreshToken이 없으면
            throw new CustomJWTException("NULL_REFRESH"); // 오류를 발생시킵니다.
        }

        if (authHeader == null || authHeader.length() < 7) { // 만약 authHeader가 없거나, "Bearer " 뒤에 토큰이 없으면
            throw new CustomJWTException("INVALID_STRING"); // 오류를 발생시킵니다.
        }

        String accessToken = authHeader.substring(7); // "Bearer " 뒤에 실제 accessToken만 가져옵니다.

        // Access 토큰이 만료되지 않았다면
        if (!checkExpiredToken(accessToken)) { // accessToken이 만료되지 않았으면
            return Map.of("accessToken", accessToken, "refreshToken", refreshToken); // 그대로 반환합니다.
        }

        // 만약 Access 토큰이 만료됐다면, Refresh 토큰으로 새로운 Access 토큰을 생성해야 합니다.
        Map<String, Object> claims = JWTUtil.validateToken(refreshToken); // Refresh 토큰을 검증하고, 클레임(정보)을 가져옵니다.

        claims.remove("pw"); // 예전에 발급한 토큰에는 비밀번호 해시가 들어 있어, 새 토큰으로 옮기지 않는다

        String newAccessToken = JWTUtil.generateToken(claims, 10); // 새로 Access 토큰을 생성합니다. (10분 유효)

        // 만약 refreshToken의 유효기간이 1시간 미만이면 새로운 refreshToken을 생성하고, 그렇지 않으면 기존의 refreshToken을 그대로 사용합니다.
        String newRefreshToken = checkTime((Integer) claims.get("exp")) ? JWTUtil.generateToken(claims, 60 * 24) : refreshToken;

        return Map.of("accessToken", newAccessToken, "refreshToken", newRefreshToken); // 새로 생성된 Access 토큰과 Refresh 토큰을 반환합니다.
    }

    // refreshToken의 유효기간이 1시간 미만 남았는지 확인하는 메서드
    private boolean checkTime(Integer exp) {

        // exp 값을 날짜로 변환합니다. (exp는 UNIX 시간으로 초 단위로 되어 있음)
        java.util.Date expDate = new java.util.Date((long) exp * (1000)); // 밀리세컨드로 변환해서 날짜 객체 생성

        // 현재 시간과 유효기간의 차이를 계산합니다.
        long gap = expDate.getTime() - System.currentTimeMillis(); // expDate에서 현재 시간을 빼서 차이를 계산

        // 차이를 분 단위로 변환
        long leftMin = gap / (1000 * 60); // 차이를 분으로 계산

        // 1시간 미만 남았다면 true를 반환
        return leftMin < 60; // 만약 1시간 미만이면 true, 그렇지 않으면 false
    }

    // 토큰이 만료됐는지 확인하는 메서드
    private boolean checkExpiredToken(String token) {

        try {
            JWTUtil.validateToken(token); // 토큰을 검증합니다.
        } catch (CustomJWTException ex) { // 토큰 검증에서 예외가 발생하면
            if (ex.getMessage().equals("Expired")) { // 예외 메시지가 "Expired"일 경우
                return true; // 토큰이 만료된 것으로 간주하고 true를 반환
            }
        }
        return false; // 예외가 발생하지 않으면, 토큰이 만료되지 않았다고 간주하고 false 반환
    }
}
