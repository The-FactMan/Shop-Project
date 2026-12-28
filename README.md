# BelleAnge (벨앙주)

> Spring Boot + React 를 활용한 반응형 웹 쇼핑몰 구현

---

## 프로젝트 소개

PM 가족의 온라인 쇼핑몰 디자인과 사진을 활용하여, **사용자 경험과 기능 구현**에 중점을 두고 개발한 반응형 웹 쇼핑몰입니다.

- **개발 기간**: 2024.03 ~ 2024.05
- **개발 인원**: 6명
- **목표**: 오픈소스를 활용한 반응형 쇼핑몰 풀스택 구현

---

## 주요 기능

| 기능 | 설명 |
|------|------|
| 상품 관리 | 상품 목록, 상세 페이지, 검색 |
| 장바구니 | 상품 담기, 수량 변경, 삭제 |
| 주문 / 결제 | 주문, Toss Payments 결제 승인과 취소, 주문 내역 |
| 회원 관리 | 회원가입, 로그인, 정보 수정 |
| 소셜 로그인 | 카카오 OAuth 2.0 로그인 |
| 주소 검색 | 카카오 주소 자동완성 API |
| 문의 | 문의 등록, 작성자와 관리자만 읽는 비밀글 |
| 후기 | 서버 API만 있고 화면에는 아직 연결하지 않음 |
| 공지 / 이벤트 | 관리자 공지사항 및 이벤트 관리 |
| 권한 관리 | 일반 회원 / 관리자 역할 구분 |

---

## 기술 스택

### 프론트엔드 (Frontend)

| 기술 | 설명 |
|------|------|
| React.js 18 | 화면을 컴포넌트 단위로 구성하는 UI 라이브러리 |
| Tailwind CSS | 유틸리티 클래스 기반 CSS 프레임워크 (반응형 디자인) |
| Recoil | 전역 상태 관리 (로그인 상태 등) |
| React Query | 서버 데이터 fetching 및 캐싱 |
| Axios | 백엔드 API와 통신하는 HTTP 클라이언트 |
| React Router | 페이지 간 이동 및 라우팅 처리 |

### 백엔드 (Backend)

| 기술 | 설명 |
|------|------|
| Spring Boot 3.2 | Java 기반 서버 애플리케이션 프레임워크 |
| Spring Security | 인증(로그인) 및 권한(접근 제어) 관리 |
| JPA / Hibernate | 객체와 데이터베이스를 자동으로 연결해주는 ORM |
| MariaDB | 데이터베이스 (MySQL 계열) |
| JWT | 로그인 상태를 토큰으로 유지하는 인증 방식 |

### 외부 API 및 도구

| 기술 | 설명 |
|------|------|
| 카카오 OAuth 2.0 | 카카오 소셜 로그인 |
| 카카오 주소 API | 주소 검색 자동완성 |
| Toss Payments | 결제 모듈 연동 |
| GitHub / SourceTree | 버전 관리 |

---

## 프로젝트 구조

```
Shop-Project/
├── frontend/                  # React 프론트엔드
│   ├── src/
│   │   ├── api/               # 백엔드 API 호출 함수들
│   │   ├── atoms/             # Recoil 전역 상태
│   │   ├── components/        # 재사용 가능한 UI 컴포넌트
│   │   ├── hooks/             # 커스텀 훅
│   │   ├── pages/             # 각 페이지 컴포넌트
│   │   ├── router/            # 라우팅 설정
│   │   └── util/              # JWT, 쿠키 등 유틸 함수
│   ├── .env                   # 환경변수 (API 키 등, git에 포함 안 됨)
│   └── .env.example           # 환경변수 예시 파일
│
└── backend/                   # Spring Boot 백엔드
    └── src/main/java/com/belleange/mall/
        ├── config/            # 보안, CORS 등 설정
        ├── controller/        # API 엔드포인트 (요청 처리)
        ├── domain/            # JPA 엔티티 (데이터 모델)
        ├── dto/               # 데이터 전송 객체
        ├── repository/        # 데이터베이스 접근 인터페이스
        ├── service/           # 비즈니스 로직
        ├── security/          # JWT 필터, 로그인 핸들러
        └── util/              # JWT 생성/검증, 파일 처리
```

---

## 실행 방법 (로컬 환경 기준)

### 사전 준비

- **Java 17** 이상 설치
- **Node.js 18** 이상 설치
- **MariaDB** 설치 및 실행

### 1. 데이터베이스 설정

MariaDB에서 아래와 같이 데이터베이스와 사용자를 생성합니다.

```sql
CREATE DATABASE finalpj;
CREATE USER 'malldbuser'@'localhost' IDENTIFIED BY '사용할_비밀번호';
GRANT ALL PRIVILEGES ON finalpj.* TO 'malldbuser'@'localhost';
FLUSH PRIVILEGES;
```

### 2. 백엔드 실행

먼저 환경변수 세 개를 넣습니다. 없으면 서버가 시작되지 않습니다.

| 변수명 | 설명 |
|--------|------|
| `DB_USERNAME` | 위에서 만든 DB 계정 |
| `DB_PASSWORD` | 위에서 정한 DB 비밀번호 |
| `JWT_SECRET` | 로그인 토큰 서명 키. 32자 이상의 임의 문자열 (예: `openssl rand -base64 32`로 생성) |

아래 두 개는 없어도 서버가 시작됩니다. 대신 그 기능을 쓰려고 하면 이유를 알려 주고 막습니다.

| 변수명 | 없으면 막히는 기능 | 값을 얻는 곳 |
|--------|------|------|
| `TOSS_SECRET_KEY` | 주문과 결제 | [토스페이먼츠 개발자센터](https://developers.tosspayments.com)의 결제위젯 시크릿 키. 화면의 `REACT_APP_TOSS_CLIENT_KEY`와 한 쌍이어야 합니다. 그 값을 비워 두었다면 토스 문서에 함께 공개된 시험용 시크릿 키를 씁니다 |
| `KAKAO_APP_ID` | 카카오 로그인 | [카카오 개발자 콘솔](https://developers.kakao.com)의 앱 ID(숫자) |

```bash
export DB_USERNAME=malldbuser
export DB_PASSWORD='사용할_비밀번호'
export JWT_SECRET='생성한_키'
export TOSS_SECRET_KEY='토스_시크릿_키'   # 선택
export KAKAO_APP_ID='카카오_앱_ID'          # 선택

cd backend
./gradlew bootRun
# 서버가 http://localhost:8081 에서 실행됩니다
```

테이블은 서버가 시작할 때 자동으로 만들어지지만 상품 데이터는 들어 있지 않습니다. 서버는 상품 사진을 `backend/upload/`에 저장하고 읽습니다. 저장소의 `upload/`에는 개발할 때 쓰던 사진이 있는데, 상품 데이터와 이어져 있지 않아 화면에 저절로 나오지는 않습니다.

### 3. 프론트엔드 환경변수 설정

```bash
cd frontend
cp .env.example .env
# .env 파일을 열어서 카카오와 토스 키를 입력합니다
```

### 4. 프론트엔드 실행

```bash
cd frontend
npm install
npm start
# 브라우저에서 http://localhost:3000 으로 접속
```

### 5. 테스트

```bash
cd backend
./gradlew test
```

메모리 DB(H2)와 가짜 토스 서버를 쓰므로 MariaDB나 환경변수가 없어도 됩니다.

---

## 환경변수 안내

백엔드 환경변수는 위 "백엔드 실행"에 있습니다. 프론트엔드는 `.env` 파일로 민감한 정보를 관리합니다.

| 변수명 | 설명 | 예시 |
|--------|------|------|
| `REACT_APP_API_SERVER_HOST` | 백엔드 서버 주소 | `http://localhost:8081` |
| `REACT_APP_KAKAO_REST_API_KEY` | 카카오 REST API 키 | 카카오 개발자 콘솔에서 발급 |
| `REACT_APP_KAKAO_REDIRECT_URI` | 카카오 로그인 리디렉션 주소 | `http://localhost:3000/member/kakao` |
| `REACT_APP_TOSS_CLIENT_KEY` | 토스 결제위젯 클라이언트 키 | 비우면 토스 문서에 공개된 시험 키를 사용 |

> `.env` 파일은 보안상 GitHub에 올리지 않습니다. `.env.example` 파일을 참고해서 만들어 주세요.

---

## 개발 과정 및 트러블슈팅

개발하면서 겪은 문제들과 해결 방법은 아래 문서에서 확인할 수 있습니다.

[개발 과정 및 트러블슈팅 자세히 보기](./project-overview.md)

---

## 변경 이력

> 전체 변경 이력은 [CHANGELOG.md](./CHANGELOG.md) 에서 확인할 수 있습니다.

### 최근 변경 요약

| 날짜 | 버전 | 변경 내용 |
|------|------|----------|
| 2026-12-28 | v0.4.0 | 보안 문제와 결제 흐름 수정, 자동 테스트 추가 |
| 2026-04-27 | v0.3.0 | 상품 상세페이지 캐러셀 리디자인 + 반응형 개선 |
| 2026-04-19 | v0.2.0 | 전체 디자인 시스템 리팩토링 (Tailwind 통일) |
| 2024-05 | v0.1.0 | 프로젝트 초기 개발 완료 |
