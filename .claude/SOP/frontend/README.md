# 프론트엔드 문서 (Frontend)

프론트엔드 개발자를 위한 문서입니다.

## 문서 목록

| 순서 | 문서 | 설명 |
|------|------|------|
| 1 | `01-frontend-architecture.md` | 페이지 구조, 화면별 기능, API 연동 |
| 2 | `02-design-system.md` | Mantine 테마, 색상, 컴포넌트 예시 |

---

## 01-frontend-architecture.md

### 포함 내용
- 페이지 구조 및 라우팅 (7개 화면)
- 레이아웃 구조 (사이드바, 헤더)
- 화면별 상세 기능 명세
  - 회원가입/로그인
  - 대시보드 메인
  - Usage 로그
  - API Key 관리
  - 충전 페이지
  - 온보딩 가이드
- 상태 관리 전략 (서버 상태 vs 클라이언트 상태)
- Backend API 연동 (엔드포인트 목록)
- 에러/로딩/권한 처리 전략
- UI/UX 고려사항
- 개발 태스크 목록

---

## 02-design-system.md

### 포함 내용
- 색상 팔레트 (Primary, 시맨틱, Provider별)
- Mantine v7 테마 설정 (`theme.ts`)
- Next.js App Router 레이아웃 설정
- 필요 패키지 목록
- 컴포넌트 사용 예시
  - 잔액 카드
  - API Key 테이블
  - 충전 버튼
  - Provider 뱃지
  - 로그인 폼
  - 알림
- 대시보드 레이아웃 (AppShell)
- 아이콘 가이드 (Tabler Icons)
- 폰트 설정 (Pretendard)
- 반응형 브레이크포인트

---

## 개발 순서 권장

1. **common/** 폴더의 전체 아키텍처 문서 먼저 읽기
2. `01-frontend-architecture.md`로 화면/기능 파악
3. `02-design-system.md`로 테마 설정 및 컴포넌트 구현
