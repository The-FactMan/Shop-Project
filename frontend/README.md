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

# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
