package com.belleange.mall.dto;


import java.util.*;
import java.util.stream.Collectors;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString(exclude = "pw")
public class MemberDTO extends User {

    private String email;
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY) // 가입 때 받기만 하고 응답에는 넣지 않는다
    private String pw;
    private String nickname;
    private String phone;
    private String birth;
    private String useraddress;
    private String detailaddress;
    private boolean social;
    private List<String> roleNames = new ArrayList<>();



    public MemberDTO(String email, String pw, String nickname, String phone, String birth, String useraddress, String detailaddress, boolean social, List<String> roleNames) {

        // super는 회원가입 로직에서는 쓰이지 않음
        super(
                email, pw, roleNames.stream().map(str -> new SimpleGrantedAuthority("ROLE_" + str)).collect(Collectors.toList())); // SimpleGrantedAuthority 권한을 나타낸단다.

        this.email = email;
        this.pw = pw;
        this.nickname = nickname;
        this.phone = phone;
        this.birth = birth;
        this.useraddress = useraddress;
        this.detailaddress = detailaddress;
        this.social = social;
        this.roleNames = roleNames;
    }

    // 부모 클래스(User)의 비밀번호가 응답에 섞여 나가지 않게 막는다
    @Override
    @JsonIgnore
    public String getPassword() {
        return super.getPassword();
    }

    @JsonIgnore
    public Map<String, Object> getClaims() {

        Map<String, Object> dataMap = new HashMap<>();


        dataMap.put("email", email);
        dataMap.put("nickname", nickname);
        dataMap.put("phone", phone);
        dataMap.put("birth", birth);
        dataMap.put("useraddress", useraddress);
        dataMap.put("detailaddress", detailaddress);
        dataMap.put("social", social);
        dataMap.put("roleNames", roleNames);

        return dataMap;
    }

}
