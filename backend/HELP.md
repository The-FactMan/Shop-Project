# BelleAnge 백엔드 (Spring Boot)

> 벨앙주 쇼핑몰의 REST API 서버입니다.
> **포트**: `8081` | **DB**: MariaDB (`bootex`) | **인증**: JWT + Kakao OAuth2

---

## 변경 이력

| 날짜 | 내용 |
|------|------|
| 2026-04-27 | `malldbuser` DB 권한 문제 확인 — `GRANT ALL PRIVILEGES ON bootex.*` 필요 |
| 2024-05-xx | 프로젝트 초기 개발 완료 (상품/회원/주문/리뷰/문의/공지/이벤트 API) |
| 2024-03-xx | Spring Boot 3.2.5 + Spring Security + JWT 기반 프로젝트 세팅 |

---

# Getting Started

### Reference Documentation
For further reference, please consider the following sections:

* [Official Gradle documentation](https://docs.gradle.org)
* [Spring Boot Gradle Plugin Reference Guide](https://docs.spring.io/spring-boot/docs/3.2.5/gradle-plugin/reference/html/)
* [Create an OCI image](https://docs.spring.io/spring-boot/docs/3.2.5/gradle-plugin/reference/html/#build-image)
* [Spring Web](https://docs.spring.io/spring-boot/docs/3.2.5/reference/htmlsingle/index.html#web)
* [Spring Boot DevTools](https://docs.spring.io/spring-boot/docs/3.2.5/reference/htmlsingle/index.html#using.devtools)
* [Spring Data JPA](https://docs.spring.io/spring-boot/docs/3.2.5/reference/htmlsingle/index.html#data.sql.jpa-and-spring-data)

### Guides
The following guides illustrate how to use some features concretely:

* [Building a RESTful Web Service](https://spring.io/guides/gs/rest-service/)
* [Serving Web Content with Spring MVC](https://spring.io/guides/gs/serving-web-content/)
* [Building REST services with Spring](https://spring.io/guides/tutorials/rest/)
* [Accessing Data with JPA](https://spring.io/guides/gs/accessing-data-jpa/)

### Additional Links
These additional references should also help you:

* [Gradle Build Scans – insights for your project's build](https://scans.gradle.com#gradle)

