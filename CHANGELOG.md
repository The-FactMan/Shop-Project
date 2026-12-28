# CHANGELOG

BelleAnge(벨앙주) 쇼핑몰 프로젝트의 전체 변경 이력입니다.

> 형식: `[버전] - YYYY-MM-DD`
> 항목 분류: `Added` 추가 / `Changed` 변경 / `Fixed` 버그수정 / `Removed` 제거

---

## [v0.4.0] - 2026-12-28

### Fixed: 회원과 권한
- 회원 정보 조회와 수정은 본인만 할 수 있다. 전에는 로그인하지 않아도 남의 비밀번호를 바꿀 수 있었다
- 이미 있는 이메일로 가입하면 거절한다. 전에는 기존 계정이 덮였다
- 비밀번호 해시를 응답, 토큰, 쿠키, 로그에서 뺐다
- 문의, 후기, 장바구니는 주인만 고치거나 지울 수 있다
- 문의 비밀글은 서버가 작성자와 관리자에게만 내용을 보낸다. 글 비밀번호 대신 "비밀글" 체크를 쓴다
- 카카오 로그인은 이 앱이 받은 토큰인지 확인한다 (`KAKAO_APP_ID` 필요)
- 문의 작성자의 이메일은 본인과 관리자에게만 보내고, 다른 사람에게는 `abc***`처럼 가린다

### Fixed: 주문과 결제
- 금액과 배송비를 서버가 계산하고, 토스가 승인해야 주문이 확정된다 (`TOSS_SECRET_KEY` 필요)
- 재고와 장바구니는 결제가 끝났을 때만 바뀐다
- 취소는 한 번만 되고, 토스 결제도 함께 취소한다
- 삭제한 상품은 검색과 주문에서 뺐다
- `orders` 테이블에 결제 정보, `order_item` 테이블에 장바구니 번호 칸이 늘었다. 서버가 시작할 때 자동으로 추가된다

### Fixed: 화면
- 상품 목록의 전체 개수와 쪽 수가 사진 수만큼 부풀던 것
- 주문 내역이 최근 4건만 보이던 것
- 가입과 회원 정보 수정에 실패해도 안내가 없던 것
- `.info`처럼 끝이 네 글자 이상인 이메일로 가입할 수 없던 것
- 사진 없는 상품을 주문하면 주문 내역이 열리지 않던 것
- 사진 없는 상품이 장바구니에 보이지 않던 것
- 휴대폰 주문 내역에서 주문일과 수령인이 겹치던 것
- 동작하지 않는 "비밀번호 찾기" 링크를 숨겼다

### Added
- 권한과 결제 자동 테스트. 테스트는 메모리 DB(H2)를 쓴다

### Changed
- 큰 버전을 올리지 않는 범위에서 프론트엔드 의존성을 업데이트했다

---

## [v0.3.0] - 2026-04-27

### Changed — 프론트엔드 상품 상세페이지 리디자인

**파일**: `frontend/src/components/products/ReadComponent.js`

#### 캐러셀 (이미지 슬라이더)
- **기존**: DOM 직접 조작 (`document.querySelectorAll`) + React state 혼용 방식
  - dot(인디케이터) 클릭 시 `setSlide(idx)`만 호출하고 CSS 클래스는 업데이트되지 않는 버그 존재
  - `hiddenImg` / `activeImg` / `left-hidden` CSS 클래스를 직접 조작
- **변경**: CSS `translateX(-${slide * 100}%)` 기반 슬라이드 트랙 방식으로 전면 교체
  - React state(`slide`) 하나로 이미지 위치 제어 → dot 클릭 버그 완전 해결
  - 불필요한 DOM 조작 코드 제거

#### 이미지 영역
- **기존**: 이미지 컨테이너 고정 높이 없음 → 이미지 크기마다 레이아웃 흔들림(layout shift) 발생
- **변경**: `aspect-square` 고정 비율 + `object-contain` 적용 → 안정적인 레이아웃

#### 썸네일 네비게이션 (신규 추가)
- 이미지 2장 이상 시 메인 이미지 하단에 썸네일 스트립 자동 표시
- 현재 슬라이드 썸네일: 테두리 강조 / 비활성: 투명도 처리
- 가로 스크롤(`overflow-x-auto`) 지원

#### 반응형 개선
- 이미지/정보 영역 여백: 모바일(`py-8`) → 태블릿(`sm:py-12`) → 데스크탑(`lg:gap-16`) 3단계 세분화
- 상품명 타이포: 모바일 `text-2xl` → 데스크탑 `sm:text-3xl`

#### 구매 UI 개선
- 배송정보: 배경 박스(`bg-stone-50 rounded-xl`) 적용, 무료배송 조건 오렌지 강조
- 수량 선택: 박스 내부에 합계 금액 우측 정렬로 동시 표시
- 장바구니 버튼: 호버 시 테두리 → 채워지는 인터랙션 (`border-2 border-stone-800` → fill)
- 구매 버튼: 호버 시 `stone-900` → `orange-500` 전환
- 상세 이미지 구분선: 양쪽 라인 + 중앙 텍스트 구분자로 개선

**파일**: `frontend/src/components/products/ReadComponent.css`
- 기존 CSS 클래스 전부 Tailwind로 대체 → 파일 내용 정리

---

## [v0.2.0] - 2026-04-19

### Changed — 전체 프론트엔드 디자인 시스템 리팩토링

- 브랜드 컬러 체계 통일: `orange-500` (#f97316) 액센트, `stone-900` CTA, `stone-50` 배경
- 공통 버튼 클래스 정립: `btn-primary`(stone-900), `btn-secondary`(흰 테두리), `btn-orange`
- 상품 카드 스타일 통일: `rounded-2xl`, `aspect-square`, `group-hover:scale-105 transition`
- 헤더: `sticky top-0 z-50`, 스크롤 시 `shadow-md` 적용
- `tailwind.config.js`에 커스텀 애니메이션 키프레임 등록
  - `animate-slide-up`, `animate-shimmer`
- 페이지네이션: `orange-500` active 상태, `rounded-lg` 버튼 스타일 통일

---

## [v0.1.0] - 2024-05 (초기 개발 완료)

### Added — 풀스택 이커머스 기본 기능 구현

#### 프론트엔드
- React 18 + Tailwind CSS + Recoil + React Query 기반 SPA 구성
- 페이지: 메인 / 상품목록 / 상품상세 / 장바구니 / 주문 / 회원가입·로그인 / 마이페이지
- 상품 검색 모달
- 카카오 소셜 로그인 UI
- Toss Payments 결제 연동 UI
- 공지사항 / 이벤트 / 리뷰 / 문의 페이지

#### 백엔드
- Spring Boot 3.2.5 + Spring Security + JWT 인증 구조 세팅
- REST API 구현:
  - `/api/products` — 상품 CRUD, 이미지 업로드(./upload/)
  - `/api/carts` — 장바구니
  - `/api/orders` — 주문 / Toss Payments 연동
  - `/api/member` — 회원가입, 로그인, 정보수정
  - `/api/reviews` — 상품 리뷰
  - `/api/ask` — 문의(Q&A)
  - `/api/notice` — 공지사항
  - `/api/event` — 이벤트
  - `/api/search` — 상품 검색
- Kakao OAuth2 소셜 로그인 연동
- 카카오 주소 API 연동
- MariaDB 스키마 설계 (상품/회원/주문/리뷰/문의/공지/이벤트)

#### 인프라 / 기타
- 파일 업로드: 로컬 `./upload/` 폴더 저장 (최대 30MB)
- CORS 설정: 프론트엔드(3000) ↔ 백엔드(8081) 통신
- JWT AccessToken / RefreshToken 구조
- 역할 기반 접근 제어: `USER` / `ADMIN`

---

> 앞으로 변경사항이 생기면 이 파일 최상단에 새 버전을 추가해 주세요.
