# BelleAnge (벨앙주) 프로젝트 개발 과정

> Spring Boot + React 를 활용한 반응형 웹 쇼핑몰 구현

---

## 프로젝트 개요

| 항목 | 내용 |
|------|------|
| 프로젝트명 | BelleAnge (벨앙주) |
| 개발 기간 | 2024.03 ~ 2024.05 |
| 개발 인원 | 6명 |
| 개발 목표 | 오픈소스를 활용한 반응형 웹 쇼핑몰 풀스택 구현 |

---

## 개발 환경 및 기술 스택

### 개발 도구

| 도구 | 용도 |
|------|------|
| VS Code | 프론트엔드 코드 작성 |
| IntelliJ IDEA | 백엔드 코드 작성 |
| HeidiSQL | MariaDB 데이터베이스 시각적 관리 |
| Postman | API 테스트 |
| Git / GitHub / SourceTree | 팀 버전 관리 및 협업 |

### 프론트엔드 (Frontend)

| 기술 | 버전 | 역할 |
|------|------|------|
| React.js | 18.3.0 | 컴포넌트 기반 UI 개발 |
| Tailwind CSS | 3.4.3 | 반응형 스타일링 |
| Recoil | 0.7.7 | 전역 상태 관리 (로그인 정보, 장바구니 등) |
| React Query | 4.36.1 | 서버 데이터 fetching 및 캐싱 |
| Axios | 1.6.8 | 백엔드 REST API 통신 |
| React Router DOM | 6.22.3 | 페이지 라우팅 |

### 백엔드 (Backend)

| 기술 | 버전 | 역할 |
|------|------|------|
| Spring Boot | 3.2.5 | 서버 애플리케이션 프레임워크 |
| Spring Security | - | 인증 및 권한 관리 |
| JPA / Hibernate | - | 데이터베이스 ORM |
| MariaDB | - | 데이터베이스 |
| JWT (JJWT) | 0.11.5 | 토큰 기반 인증 |
| Lombok | - | 반복 코드 자동 생성 |
| Java | 17 | 개발 언어 |

---

## 개발 과정

### 1. JPA를 활용한 데이터 모델링 및 연관 관계 설정

**사용 기술**: JPA (`@OneToMany`, `@ManyToOne`, `@EntityGraph`)

쇼핑몰에는 회원, 상품, 주문, 장바구니 등 서로 연결된 데이터가 많습니다.
JPA의 연관 관계 어노테이션으로 테이블 간 관계를 코드로 표현했습니다.

**구현 내용**:
- `@OneToMany` / `@ManyToOne` 으로 `Member`와 `Role`, `Order`와 `OrderItem` 등의 관계 설정
- `@EntityGraph` 어노테이션으로 즉시 로딩(Eager Loading) 처리
  - JPA는 기본적으로 연관 데이터를 나중에 가져오는 **지연 로딩(Lazy Loading)** 방식을 사용
  - 이로 인해 데이터 1개를 불러올 때 연관 데이터를 N번 추가로 조회하는 **N+1 문제** 발생 가능
  - `@EntityGraph`로 필요한 연관 데이터를 한 번의 쿼리로 함께 가져오도록 최적화

---

### 2. Spring Security + JWT 기반 인증 시스템 구현

**사용 기술**: Spring Security, JWT (JSON Web Token)

일반 세션 방식 대신 **JWT 토큰 방식**을 사용하여 서버 부하를 줄이고 확장성을 높였습니다.

**JWT 인증 흐름**:

```
[사용자 로그인]
      ↓
[Spring Security 로그인 처리]
      ↓
[로그인 성공 → JWT 발급]
  - accessToken: 10분 유효 (API 요청에 사용)
  - refreshToken: 24시간 유효 (accessToken 재발급용)
      ↓
[프론트엔드 쿠키에 저장]
      ↓
[이후 모든 API 요청 시 → 헤더에 accessToken 포함]
      ↓
[accessToken 만료 시 → refreshToken으로 자동 재발급]
```

**구현 내용**:
- 로그인 성공/실패 핸들러 구현 (`APILoginSuccessHandler`, `APILoginFailHandler`)
- `JWTCheckFilter` 로 모든 요청에서 토큰 유효성 자동 검사
- `@PreAuthorize` 어노테이션으로 관리자/일반 회원 API 접근 권한 분리
- `APIRefreshController` 로 토큰 자동 갱신 처리

---

### 3. React 기반 UI 개발 및 전역 상태 관리

**사용 기술**: React, Recoil, React Query, Axios, React Router

**상태 관리 구조**:

| 상태 종류 | 사용 기술 | 이유 |
|-----------|-----------|------|
| 로그인 정보, 장바구니 수량 | Recoil (전역 상태) | 여러 페이지에서 공유해야 하는 데이터 |
| 상품 목록, 주문 내역 | React Query (서버 상태) | API에서 받아온 데이터 캐싱 및 자동 갱신 |
| 폼 입력값 | React useState (지역 상태) | 해당 컴포넌트 내에서만 사용하는 데이터 |

**처음에는 `useState`와 `props`로만 상태를 관리**했는데, 컴포넌트 계층이 깊어질수록 데이터를 전달하기가 복잡해졌습니다.
이를 **Recoil 전역 상태**로 개선하여 어느 컴포넌트에서든 직접 로그인 정보에 접근할 수 있도록 했습니다.

**JWT Axios 인터셉터** (`jwtUtil.js`):
- 모든 인증이 필요한 API 요청에 자동으로 토큰을 헤더에 추가
- 서버에서 토큰 만료 응답이 오면 자동으로 새 토큰을 발급받고 요청 재시도

---

## 트러블슈팅

### 문제 1: 사용자 권한에 따른 UI 동적 렌더링

**상황**

관리자는 상품 수정/삭제 버튼이 보여야 하고, 일반 회원에게는 보이지 않아야 하는 상황이 발생했습니다.

**해결 방법**

JWT 토큰 안에 사용자 역할(`roleNames`) 정보를 포함시키고, Recoil 전역 상태에 저장했습니다.
React 컴포넌트에서 이 정보를 꺼내 `&&` 연산자와 삼항 연산자로 조건부 렌더링을 처리했습니다.

```jsx
// 관리자일 때만 버튼 표시 예시
{roleNames.includes("ROLE_ADMIN") && (
  <button>수정하기</button>
)}
```

**결과**: 로그인 상태와 권한에 따라 UI가 자동으로 달라지도록 구현 완료

---

### 문제 2: API 서버 주소 하드코딩 문제

**상황**

개발 초기에 API 서버 주소(`http://localhost:8081`)를 각 파일마다 직접 입력(하드코딩)했습니다.
네트워크 환경이 바뀌거나 배포 시 주소가 달라지면 모든 파일을 일일이 수정해야 했습니다.

**해결 방법**

API 서버 주소를 `productApi.js` 파일의 `API_SERVER_HOST` 변수 하나로 모아서 관리하고,
환경변수(`.env` 파일)에서 값을 읽어오도록 개선했습니다.

```javascript
// productApi.js
export const API_SERVER_HOST =
  process.env.REACT_APP_API_SERVER_HOST || "http://localhost:8081";
```

다른 API 파일들은 이 변수를 import해서 사용하므로, 주소 변경 시 `.env` 파일 한 곳만 수정하면 됩니다.

**결과**: 환경 변경 시 `.env` 파일 하나만 수정하면 전체 적용

---

### 문제 3: JWT 토큰 만료 시 자동 갱신 처리

**상황**

accessToken은 10분 만료로 설정했는데, 사용자가 10분이 지나면 갑자기 로그아웃되거나 오류가 발생했습니다.

**해결 방법**

Axios 응답 인터셉터(`jwtUtil.js`)에서 서버가 `ERROR_ACCESS_TOKEN` 응답을 보내면,
자동으로 refreshToken으로 새 accessToken을 발급받고 원래 요청을 다시 보내도록 처리했습니다.

```
[API 요청] → 서버에서 토큰 만료 응답
      ↓
[refreshToken으로 새 accessToken 발급 요청]
      ↓
[쿠키의 토큰 정보 업데이트]
      ↓
[원래 요청 자동으로 재시도]
```

**결과**: 사용자가 눈치채지 못하게 토큰이 자동 갱신되어 로그인 상태 유지

---

## 주요 배운 점

- **JWT 인증 방식**의 전체 흐름 (발급 → 검증 → 갱신) 이해
- **JPA N+1 문제** 원인과 `@EntityGraph`를 이용한 해결 방법
- **전역 상태 관리**의 필요성과 Recoil을 활용한 구현
- **환경변수**를 이용한 민감 정보 분리 및 배포 환경 대응
- **Axios 인터셉터**를 통한 공통 인증 처리 자동화

---

## 이후 변경 이력

> 초기 개발 이후 추가된 변경사항은 [CHANGELOG.md](./CHANGELOG.md) 에서 관리합니다.

| 날짜 | 버전 | 내용 |
|------|------|------|
| 2026-12-28 | v0.4.0 | 보안 문제와 결제 흐름 수정, 자동 테스트 추가 |
| 2026-04-27 | v0.3.0 | 상품 상세페이지(`ReadComponent`) 캐러셀 리디자인 및 반응형 개선 |
| 2026-04-19 | v0.2.0 | 전체 프론트엔드 디자인 시스템 리팩토링 |
| 2024-05 | v0.1.0 | 프로젝트 초기 개발 완료 ← **이 문서의 내용** |
