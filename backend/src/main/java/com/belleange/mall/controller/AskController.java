package com.belleange.mall.controller;

import com.belleange.mall.dto.AskDTO;
import com.belleange.mall.dto.PageRequestDTO;
import com.belleange.mall.dto.PageResponseDTO;
import com.belleange.mall.security.LoginUser;
import com.belleange.mall.service.AskService;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.util.Map;

@RestController
@Log4j2
@RequiredArgsConstructor
@RequestMapping("/api/ask")
public class AskController {

    private final AskService askService;


    @PostMapping(value = "/register", consumes = "application/json")
    public Map<String, Long> register(@RequestBody AskDTO askDTO, Principal principal) {

        askDTO.setWriter(principal.getName());
        Long ano = askService.register(askDTO);
        return Map.of("ANO", ano);
    }

    @GetMapping("/list")
    public PageResponseDTO<AskDTO> list(PageRequestDTO pageRequestDTO) {
        return askService.askList(pageRequestDTO);
    }

    @GetMapping("/{ano}")
    public AskDTO get(@PathVariable(name = "ano") Long ano, Authentication authentication) {
        AskDTO askDTO = askService.get(ano);
        if (!LoginUser.canManage(authentication, askDTO.getWriter())) {
            if (askDTO.isSecret()) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "비밀글은 작성자와 관리자만 볼 수 있습니다.");
            }
            askDTO.maskWriter();
        }
        return askDTO;
    }


    @PreAuthorize("hasAnyRole('USER','MANAGER','ADMIN')")
    @PutMapping("/{ano}")
    public Map<String, String> modify(@PathVariable(name = "ano") Long ano,
                                      @RequestBody AskDTO askDTO, Authentication authentication) {
        LoginUser.checkCanManage(authentication, askService.get(ano).getWriter());
        askDTO.setAno(ano);
        askService.modify(askDTO);
        return Map.of("result", "success");
    }


    @PreAuthorize("hasAnyRole('USER','MANAGER','ADMIN')")
    @DeleteMapping("/{ano}")
    public Map<String, String> remove(@PathVariable(name = "ano") Long ano, Authentication authentication) {
        LoginUser.checkCanManage(authentication, askService.get(ano).getWriter());
        askService.remove(ano);
        return Map.of("result", "success");
    }
//
//    @PostMapping("/pwCheck")
//    public String pwCheck(@RequestBody AskDTO askDTO) {
//        String same = askService.PasswordCheck(askDTO);
//        return same;
//    }
}