# BelleAnge 프론트엔드 (React)

> 벨앙주 쇼핑몰의 React SPA 프론트엔드입니다.
> **포트**: `3000` | **스택**: React 18 + Tailwind CSS + Recoil + React Query

---

## 변경 이력

| 날짜 | 버전 | 내용 |
|------|------|------|
| 2026-12-28 | v0.4.0 | 결제 승인 화면, 문의 비밀글, 주문 내역 쪽 넘기기, 오류 안내 |
| 2026-04-27 | v0.3.0 | 상품 상세페이지(`ReadComponent`) 전면 개선 |
| | | - 캐러셀: DOM 직접 조작 → CSS `translateX` 방식으로 교체 (dot 클릭 버그 수정) |
| | | - 이미지 영역: `aspect-square` 고정 비율 적용 (레이아웃 흔들림 제거) |
| | | - 썸네일 네비게이션 추가 (이미지 2장 이상 시 하단 표시) |
| | | - 모바일/태블릿/데스크탑 3단계 반응형 여백·타이포 세분화 |
| | | - 구매 버튼 인터랙션 개선 (호버 시 오렌지 전환) |
| | | - `ReadComponent.css` Tailwind로 대체 정리 |
| 2026-04-19 | v0.2.0 | 전체 디자인 시스템 리팩토링 — 브랜드 컬러(orange/stone) Tailwind 통일 |
| 2024-05 | v0.1.0 | 프로젝트 초기 개발 완료 |

---

## 실행 방법

백엔드를 먼저 켜야 상품 목록과 로그인이 동작합니다. DB와 백엔드 준비는 [루트 README](../README.md)를 봅니다.

```bash
cp .env.example .env   # 복사한 뒤 카카오와 토스 키 채우기
npm install
npm start              # http://localhost:3000
```

환경변수 설명은 [.env.example](.env.example)과 루트 README의 "환경변수 안내"에 있습니다.

## 명령어

| 명령어 | 하는 일 |
|--------|---------|
| `npm start` | 개발 서버 실행. 코드를 고치면 화면이 바로 바뀝니다 |
| `npm run build` | 배포용 파일을 `build/` 폴더에 만듭니다 |

화면 자동 테스트는 아직 없습니다. `src/App.test.js`는 Create React App이 만든 예제 그대로라서 `npm test`를 실행하면 실패합니다.
