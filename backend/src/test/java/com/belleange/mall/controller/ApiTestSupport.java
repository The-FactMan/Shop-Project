package com.belleange.mall.controller;

import com.belleange.mall.domain.Member;
import com.belleange.mall.domain.MemberRole;
import com.belleange.mall.repository.MemberRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;

import java.util.Map;
import java.util.UUID;

// 화면처럼 실제 주소로 요청을 보내 로그인 검사까지 함께 확인한다
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
abstract class ApiTestSupport {

    static final String PASSWORD = "test-password";

    @Autowired
    TestRestTemplate restTemplate;
    @Autowired
    MemberRepository memberRepository;
    @Autowired
    PasswordEncoder passwordEncoder;

    String newMember(MemberRole role) {
        Member member = Member.builder()
                .email(UUID.randomUUID() + "@example.com")
                .pw(passwordEncoder.encode(PASSWORD))
                .nickname("시험회원")
                .build();
        member.addRole(role);
        return memberRepository.save(member).getEmail();
    }

    Map<String, Object> login(String email, String password) {
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("username", email);
        form.add("password", password);
        return restTemplate.postForObject("/api/member/login", form, Map.class);
    }

    String token(String email) {
        return (String) login(email, PASSWORD).get("accessToken");
    }

    ResponseEntity<Map> call(HttpMethod method, String path, Object body, String token) {
        HttpHeaders headers = new HttpHeaders();
        if (token != null) {
            headers.setBearerAuth(token);
        }
        return restTemplate.exchange(path, method, new HttpEntity<>(body, headers), Map.class);
    }
}
