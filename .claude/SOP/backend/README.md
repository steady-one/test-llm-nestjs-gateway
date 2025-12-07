# 백엔드 문서 (Backend)

백엔드 개발자를 위한 문서입니다.

## 문서 목록

| 순서 | 문서 | 설명 |
|------|------|------|
| 1 | `01-backend-architecture.md` | API 명세, DB 스키마, 비즈니스 로직 |
| 2 | `02-llm-provider-compatibility.md` | LLM Provider OpenAI 호환 현황 |

---

## 01-backend-architecture.md

### 포함 내용
- MVP 범위 및 목표
- 시스템 아키텍처 다이어그램
- 모듈 구조 (폴더/파일 트리)
- API 명세 (15+ 엔드포인트)
  - 인증 API (signup, login, logout)
  - API Key 관리 API
  - 과금/결제 API
  - 사용량 조회 API
  - 대시보드 API
  - LLM Proxy API (`/v1/chat/completions`)
- 데이터베이스 스키마 (MySQL, 6개 테이블)
- 핵심 비즈니스 로직
  - LLM 요청 처리 파이프라인
  - Provider 라우팅
  - 비용 계산
  - 원자적 트랜잭션 처리
- 캐시 전략 (Redis)
- 에러 처리 (에러 코드 정의)
- 로깅 및 모니터링
- 보안 고려사항
- 개발 태스크 분류 (Phase 1~6)
- 환경 변수

---

## 02-llm-provider-compatibility.md

### 포함 내용
- Provider별 OpenAI 호환 현황 (2025년 12월 기준)
  - OpenAI: ✅
  - Anthropic: ✅ (2025년 2월 출시)
  - Google Gemini: ✅ (2024년 11월 출시)
  - xAI: ✅
- 공식 발표 내용 및 출처
- OpenAI 호환 엔드포인트 목록
- 사용 예시 (Python, Node.js, cURL)
- MVP 구현 단순화 방안
- 개발 복잡도 비교 (16시간 → 4시간)
- 주의사항 (완전 호환 아닐 수 있는 부분)

### 핵심 결론
> 모든 Provider가 OpenAI 호환 API를 제공하므로,
> 복잡한 형식 변환 어댑터 없이 단순 프록시 방식으로 구현 가능!

---

## 개발 순서 권장

1. **common/** 폴더의 전체 아키텍처 문서 먼저 읽기
2. `02-llm-provider-compatibility.md`로 LLM 연동 방식 확인
3. `01-backend-architecture.md`로 API/DB 구현
