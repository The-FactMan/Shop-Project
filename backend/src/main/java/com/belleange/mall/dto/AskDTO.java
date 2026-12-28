package com.belleange.mall.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@ToString
public class AskDTO {

    private Long ano;
    private String title;
    private String text;
    private boolean secret; // 비밀글이면 작성자와 관리자만 본문을 볼 수 있다
    private String writer;


    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime regDate;


    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime modDate;


//    private int view;

    // 작성자 이메일을 abc***처럼 앞부분만 남긴다. 짧은 아이디가 다 드러나지 않게 절반까지만 보여 준다
    public void maskWriter() {
        String id = writer.split("@")[0];
        writer = id.substring(0, Math.min(3, id.length() / 2)) + "***";
    }

}