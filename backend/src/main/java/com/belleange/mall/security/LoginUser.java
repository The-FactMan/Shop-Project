package com.belleange.mall.security;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.server.ResponseStatusException;

// 글 작성자 본인이거나 관리자인지 확인한다
public class LoginUser {

    private LoginUser() {
    }

    public static boolean canManage(Authentication authentication, String writerEmail) {
        if (authentication == null) {
            return false;
        }
        return authentication.getName().equals(writerEmail)
                || authentication.getAuthorities().stream().anyMatch(authority ->
                authority.getAuthority().equals("ROLE_MANAGER") || authority.getAuthority().equals("ROLE_ADMIN"));
    }

    public static void checkCanManage(Authentication authentication, String writerEmail) {
        if (!canManage(authentication, writerEmail)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "권한이 없습니다.");
        }
    }
}
