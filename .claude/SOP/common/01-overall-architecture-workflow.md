# 전체 아키텍처 및 워크플로우 (MVP)

## 1. 개요

### 1.1 MVP 스코프

고객에게 **통합 API Key**를 발급하고, 우리가 **각 LLM Provider(OpenAI, Anthropic, Google, xAI) 비용을 대신 결제**한 뒤 고객에게 **선불 크레딧 기반으로 재청구**하는 **최소 기능 Reseller MVP**.

### 1.2 지원 범위

- **지원 Provider (MVP)**: OpenAI(GPT), Anthropic(Claude), Google(Gemini), xAI(Grok)
- **결제/정산 방식**: 선불(Prepaid)만 지원
- **주요 기능**:
  - 통합 API Key 발급
  - OpenAI 호환 `/v1/chat/completions` 단일 엔드포인트 (모든 모델 공용)
  - 요청 단위 Usage 기록 + 비용 계산
  - 잔액 차감 및 부족 시 차단
  - 간단한 대시보드 (잔액 + 사용량 + API Key 관리)

---

## 2. 핵심 특징 (MVP 한정)

| 항목 | 내용 |
|------|------|
| **4개 Provider** | OpenAI(GPT), Anthropic(Claude), Google(Gemini), xAI(Grok) |
| **통합 API Key** | 고객은 우리 Key 하나만 사용, 각 Provider Key 불필요 |
| **선불만 지원** | 크레딧 충전 후 사용, 후불/인보이스 없음 |
| **단일 Backend 서비스** | Auth + Billing + Routing 통합 |
| **단순 데이터 모델** | 조직, API Key, 잔액, Usage 로그, 결제 내역, 가격 테이블 |
| **최소 대시보드** | 현재 잔액, 이번 달 사용량, Usage 테이블, API Key 관리 |

---

## 3. 시스템 구성

### 3.1 전체 시스템 아키텍처

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              고객 (Client)                               │
├─────────────────────────────────────────────────────────────────────────┤
│  [OpenAI SDK 호환 코드]          [대시보드 브라우저]                      │
│   - API Key: llm_sk_xxx          - 로그인/회원가입                       │
│   - Base URL: api.서비스.com      - 잔액 확인/충전                        │
│                                   - 사용량 조회                          │
│                                   - API Key 관리                         │
└─────────────────┬───────────────────────────────┬───────────────────────┘
                  │                               │
                  │ POST /v1/chat/completions     │ Dashboard API
                  │ (Authorization: Bearer xxx)   │ (Session/JWT)
                  ▼                               ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           Backend API (단일 서비스)                      │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌─────────────┐ │
│  │ Auth Module  │  │Billing Module│  │Router Module │  │Dashboard API│ │
│  │              │  │              │  │              │  │             │ │
│  │ - API Key    │  │ - 잔액 조회   │  │ - Provider   │  │ - 잔액 조회  │ │
│  │   검증       │  │ - 비용 계산   │  │   라우팅     │  │ - Usage 조회│ │
│  │ - 조직 식별  │  │ - 잔액 차감   │  │ - 응답 변환  │  │ - Key 관리  │ │
│  └──────────────┘  └──────────────┘  └──────────────┘  └─────────────┘ │
│                                                                         │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │
        ┌───────────────────────┼───────────────────────┐
        │                       │                       │
        ▼                       ▼                       ▼
┌───────────────┐      ┌───────────────┐       ┌───────────────┐
│     MySQL     │      │ Redis (선택)  │       │    Stripe     │
│               │      │               │       │               │
│ - organizations│     │ - API Key 캐시 │       │ - Checkout    │
│ - api_keys    │      │ - 잔액 캐시    │       │ - Webhook     │
│ - balances    │      │               │       │               │
│ - usage_logs  │      └───────────────┘       └───────────────┘
│ - payments    │
│ - pricing     │
└───────────────┘
        │
        │ Provider 호출
        ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        LLM Providers                                     │
├─────────────────┬─────────────────┬─────────────────┬───────────────────┤
│     OpenAI      │    Anthropic    │     Google      │       xAI         │
│   (GPT 계열)     │  (Claude 계열)  │  (Gemini 계열)  │   (Grok 계열)     │
└─────────────────┴─────────────────┴─────────────────┴───────────────────┘
```

### 3.2 프론트엔드 관점

- **Dashboard (웹 애플리케이션)**
  - 회원가입/로그인 화면
  - 메인 대시보드 (잔액 + 사용량 요약)
  - Usage 로그 페이지
  - API Key 관리 페이지
  - 크레딧 충전 페이지
  - 온보딩 가이드 페이지

- **통신 대상**
  - Backend Dashboard API (`/api/*`)
  - Stripe Checkout (결제 리디렉션)

### 3.3 백엔드 관점

- **Backend API (단일 서비스)**
  - Auth Module: API Key 검증, 사용자 인증
  - Billing Module: 잔액 확인, 비용 계산, 잔액 차감
  - Router Module: Provider 라우팅, 응답 변환
  - Dashboard API: 대시보드용 Read/Write API

- **외부 연동**
  - LLM Provider API (OpenAI, Anthropic, Google, xAI)
  - Stripe (결제/크레딧 충전)

---

## 4. 요청 흐름

### 4.1 LLM API 요청 흐름 (Backend 관점)

```
1. 고객 → POST /v1/chat/completions
   ├─ Header: Authorization: Bearer llm_sk_고객키
   └─ Body: { model, messages, max_tokens, temperature, ... }

2. Auth Layer
   ├─ API Key 파싱 및 전처리
   ├─ DB/캐시에서 api_keys 조회 → org_id 식별
   └─ 비활성/삭제된 키인지 검증

3. Balance/Quota 체크 (사전 체크)
   ├─ balances (또는 Redis 캐시)에서 현재 잔액 조회
   ├─ 요청 파라미터 기반 대략적 최대 비용 추정
   └─ 잔액 부족 시 → 402 Payment Required 반환

4. Provider 라우팅
   ├─ model 이름 패턴으로 Provider 결정
   │   ├─ gpt-* → OpenAI
   │   ├─ claude-* → Anthropic
   │   ├─ gemini-* → Google
   │   └─ grok-* → xAI
   └─ Provider별 우리 회사 API Key로 요청 전송

5. Provider 응답 처리
   └─ 응답 + usage 정보 (prompt_tokens, completion_tokens) 수신

6. Billing 처리 (DB 트랜잭션)
   ├─ 실제 사용량 기준 정확 비용 계산 (원가 + 마진)
   ├─ SELECT ... FOR UPDATE 로 balances 행 락
   ├─ balances.amount >= total_cost 확인
   ├─ balances.amount -= total_cost
   └─ usage_logs insert

7. 응답 반환
   └─ OpenAI 호환 Response 형식으로 고객에게 반환
```

### 4.2 대시보드 워크플로우 (Frontend ↔ Backend)

```
[회원가입/로그인 플로우]
1. Frontend: 회원가입 폼 제출
2. Backend: POST /auth/signup → organizations 레코드 생성
3. Frontend: 로그인 폼 제출
4. Backend: POST /auth/login → 세션/토큰 발급
5. Frontend: 보호된 페이지 접근 시 세션/토큰 검증

[대시보드 데이터 조회 플로우]
1. Frontend: 메인 대시보드 진입
2. Backend: GET /api/me → 조직 정보 반환
3. Backend: GET /api/balance → 현재 잔액 반환
4. Backend: GET /api/usage → 이번 달 사용량 요약 반환
5. Frontend: 데이터 렌더링

[크레딧 충전 플로우]
1. Frontend: 금액 선택 ($20, $50, $100)
2. Backend: POST /api/payments/checkout → Stripe Checkout 세션 생성
3. Frontend: Stripe Checkout 페이지로 리디렉션
4. Stripe: 결제 처리 후 Webhook 발송
5. Backend: POST /webhook/stripe → payments 레코드 생성, balances.amount 증가
6. Frontend: 성공 페이지로 리디렉션, 잔액 갱신

[API Key 발급 플로우]
1. Frontend: "새 키 생성" 버튼 클릭
2. Backend: POST /api/api-keys → 랜덤 Key 생성, 해시만 DB 저장
3. Backend: 원본 Key를 응답으로 반환 (1회만)
4. Frontend: 모달로 원본 Key 표시 + 복사 버튼
5. Frontend: 모달 닫으면 다시 볼 수 없음 안내
```

---

## 5. 고객 온보딩 플로우 (전체)

### Step 1: 회원가입

**Frontend 역할:**
- 회사명, 이메일, 비밀번호 입력 폼 제공
- 입력값 유효성 검사 (클라이언트)
- 에러 메시지 표시

**Backend 역할:**
- 이메일 중복 체크
- organizations 레코드 생성
- balances 레코드 생성 (초기 잔액 0)
- 세션/토큰 발급

---

### Step 2: 크레딧 충전 (Prepaid Only)

**Frontend 역할:**
- 정해진 금액 티어 버튼 제공 ($20, $50, $100)
- Stripe Checkout 페이지로 리디렉션
- 결제 완료 후 성공 페이지 표시

**Backend 역할:**
- Stripe Checkout 세션 생성
- Webhook 수신 시:
  - payments 레코드 생성 (status = completed)
  - balances.amount += 결제 금액
  - 필요 시 Redis 캐시 갱신

---

### Step 3: API Key 발급

**Frontend 역할:**
- "API Key 생성" 버튼 제공
- 생성된 Key 모달로 1회 노출
- 복사 버튼 + "다시 볼 수 없습니다" 경고

**Backend 역할:**
- 랜덤 Key 생성 (예: `llm_sk_랜덤문자열`)
- 해시(key_hash)만 DB 저장
- 원본 Key는 응답으로 1회만 반환

---

### Step 4: API 사용

**고객 환경 설정:**
```bash
LLM_API_KEY=llm_sk_xxx
LLM_BASE_URL=https://api.서비스도메인.com/v1

# OpenAI SDK 호환 사용 시
OPENAI_API_KEY=llm_sk_xxx
OPENAI_BASE_URL=https://api.서비스도메인.com/v1
```

**Frontend 역할:**
- 온보딩 가이드 페이지에 Python/Node 예시 코드 제공
- curl 예제 제공 (선택)

---

## 6. 빌링 플로우 상세

### 6.1 크레딧 충전 플로우

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│ Frontend │    │ Backend  │    │  Stripe  │    │   DB     │
└────┬─────┘    └────┬─────┘    └────┬─────┘    └────┬─────┘
     │               │               │               │
     │ 1. 금액 선택   │               │               │
     │──────────────>│               │               │
     │               │               │               │
     │               │ 2. Checkout   │               │
     │               │    세션 생성   │               │
     │               │──────────────>│               │
     │               │               │               │
     │               │<──────────────│               │
     │               │  세션 URL     │               │
     │<──────────────│               │               │
     │  리디렉션 URL  │               │               │
     │               │               │               │
     │═══════════════════════════════>│               │
     │          Stripe 결제 페이지     │               │
     │               │               │               │
     │               │ 3. Webhook    │               │
     │               │<══════════════│               │
     │               │  결제 완료     │               │
     │               │               │               │
     │               │ 4. DB 업데이트 │               │
     │               │──────────────────────────────>│
     │               │               │  payments 생성 │
     │               │               │  balance += $  │
     │               │               │               │
     │<══════════════│               │               │
     │  성공 페이지   │               │               │
```

### 6.2 API 호출 과금 플로우

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│  Client  │    │ Backend  │    │ Provider │    │   DB     │
└────┬─────┘    └────┬─────┘    └────┬─────┘    └────┬─────┘
     │               │               │               │
     │ 1. API 요청   │               │               │
     │──────────────>│               │               │
     │               │               │               │
     │               │ 2. Auth + 잔액 체크           │
     │               │──────────────────────────────>│
     │               │<──────────────────────────────│
     │               │               │               │
     │               │ 3. Provider 호출             │
     │               │──────────────>│               │
     │               │<──────────────│               │
     │               │  응답 + usage │               │
     │               │               │               │
     │               │ 4. 트랜잭션 (비용 차감 + 로그) │
     │               │──────────────────────────────>│
     │               │  BEGIN                        │
     │               │  SELECT FOR UPDATE balances   │
     │               │  UPDATE balances SET amount-= │
     │               │  INSERT usage_logs            │
     │               │  COMMIT                       │
     │               │<──────────────────────────────│
     │               │               │               │
     │<──────────────│               │               │
     │ 5. 응답 반환  │               │               │
```

### 6.3 비용 계산 로직

```
Provider Cost = (Input Tokens / 1000) × Input Cost Per 1K
              + (Output Tokens / 1000) × Output Cost Per 1K

Total Cost (고객 청구액) = Provider Cost × (1 + Margin Percent / 100)
```

---

## 7. 데이터 모델 (MVP)

### 7.1 테이블 구조 (MySQL)

```sql
-- 조직 (고객)
CREATE TABLE organizations (
    id CHAR(36) PRIMARY KEY,                -- UUID (애플리케이션에서 생성)
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_organizations_email (email)
);

-- API Keys
CREATE TABLE api_keys (
    id CHAR(36) PRIMARY KEY,                -- UUID
    org_id CHAR(36) NOT NULL,
    key_hash VARCHAR(64) NOT NULL,          -- SHA-256 해시
    key_prefix VARCHAR(15) NOT NULL,        -- 예: llm_sk_abc...
    name VARCHAR(100),                      -- 키 별칭
    is_active TINYINT(1) DEFAULT 1,
    last_used_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_api_keys_key_hash (key_hash),
    INDEX idx_api_keys_org_id (org_id),
    FOREIGN KEY (org_id) REFERENCES organizations(id) ON DELETE CASCADE
);

-- 잔액 (선불)
CREATE TABLE balances (
    org_id CHAR(36) PRIMARY KEY,
    amount DECIMAL(12, 6) NOT NULL DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'USD',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (org_id) REFERENCES organizations(id) ON DELETE CASCADE
);

-- 사용량 로그
CREATE TABLE usage_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    org_id CHAR(36) NOT NULL,
    api_key_id CHAR(36),
    
    provider VARCHAR(50) NOT NULL,          -- 'openai' | 'anthropic' | 'google' | 'xai'
    model VARCHAR(100) NOT NULL,
    endpoint VARCHAR(100) NOT NULL,         -- '/v1/chat/completions'
    
    input_tokens INT NOT NULL,
    output_tokens INT NOT NULL,
    
    provider_cost DECIMAL(10, 6) NOT NULL,  -- 원가
    total_cost DECIMAL(10, 6) NOT NULL,     -- 고객 청구액 (매출)
    
    requested_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_usage_logs_org_id (org_id),
    INDEX idx_usage_logs_requested_at (requested_at DESC),
    FOREIGN KEY (org_id) REFERENCES organizations(id) ON DELETE CASCADE,
    FOREIGN KEY (api_key_id) REFERENCES api_keys(id) ON DELETE SET NULL
);

-- 결제 내역 (크레딧 충전)
CREATE TABLE payments (
    id CHAR(36) PRIMARY KEY,                -- UUID
    org_id CHAR(36) NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    stripe_payment_id VARCHAR(100),
    stripe_session_id VARCHAR(100),
    status ENUM('pending', 'completed', 'failed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_payments_org_id (org_id),
    FOREIGN KEY (org_id) REFERENCES organizations(id) ON DELETE CASCADE
);

-- 가격 테이블
CREATE TABLE pricing (
    id INT AUTO_INCREMENT PRIMARY KEY,
    provider VARCHAR(50) NOT NULL,
    model VARCHAR(100) NOT NULL,
    input_cost_per_1k DECIMAL(10, 6),       -- 원가
    output_cost_per_1k DECIMAL(10, 6),
    margin_percent DECIMAL(5, 2),           -- 마진율 (%)
    effective_date DATE NOT NULL,
    
    UNIQUE KEY unique_pricing (provider, model, effective_date)
);
```

### 7.2 테이블 관계도

```
┌─────────────────┐       ┌─────────────────┐
│  organizations  │───────│    balances     │
│                 │  1:1  │                 │
│  - id (PK)      │       │  - org_id (PK)  │
│  - name         │       │  - amount       │
│  - email        │       │  - currency     │
└────────┬────────┘       └─────────────────┘
         │
         │ 1:N
         │
    ┌────┴────┬────────────────┐
    │         │                │
    ▼         ▼                ▼
┌─────────┐ ┌─────────────┐ ┌─────────────┐
│api_keys │ │ usage_logs  │ │  payments   │
│         │ │             │ │             │
│ - id    │ │ - id        │ │ - id        │
│ - org_id│ │ - org_id    │ │ - org_id    │
│ - hash  │ │ - api_key_id│ │ - amount    │
└─────────┘ │ - provider  │ │ - status    │
            │ - model     │ └─────────────┘
            │ - tokens    │
            │ - cost      │       ┌─────────────┐
            └─────────────┘       │   pricing   │
                                  │             │
                                  │ - provider  │
                                  │ - model     │
                                  │ - cost      │
                                  │ - margin    │
                                  └─────────────┘
```

---

## 8. 지원 모델 (MVP)

| Provider | 모델 ID | 설명 |
|----------|---------|------|
| OpenAI | `gpt-4o` | GPT-4o |
| OpenAI | `gpt-4o-mini` | GPT-4o Mini |
| Anthropic | `claude-3-5-sonnet-20241022` | Claude 3.5 Sonnet |
| Anthropic | `claude-3-5-haiku-20241022` | Claude 3.5 Haiku |
| Google | `gemini-1.5-pro` | Gemini 1.5 Pro |
| Google | `gemini-1.5-flash` | Gemini 1.5 Flash |
| xAI | `grok-beta` | Grok Beta |

---

## 9. 개발 일정 (MVP)

| Phase | 기간 | Frontend 작업 | Backend 작업 |
|-------|------|---------------|--------------|
| **Phase 1** | 1주 | - | Auth, `/v1/chat/completions`, 4개 Provider 연동, 선불 잔액 차감 |
| **Phase 2** | 0.5주 | - | Stripe 결제 연동 + Webhook 처리 |
| **Phase 3** | 0.5주 | 회원가입/로그인, 대시보드 메인, Usage 페이지, API Key 관리, 충전 페이지 | Dashboard API |
| **Phase 4** | 0.5주 | UI 다듬기, 온보딩 가이드 | QA, 로깅/모니터링 세팅, 문서화 |

**총 예상 기간: 2.5주 ~ 3주**

### 병렬 작업 가능 구간

- Phase 1 ~ 2: Backend 개발 진행 중 Frontend 는 UI 컴포넌트/페이지 레이아웃 준비
- Phase 3: Frontend/Backend 동시 진행 (API 스펙 사전 합의 필요)
- Phase 4: 통합 테스트 및 버그 수정

---

## 10. 확장 방향 (Post-MVP)

| 영역 | 확장 내용 |
|------|----------|
| **Provider** | 더 많은 Provider/모델 추가 |
| **결제** | 후불(Postpaid), 인보이스, 신용한도 |
| **기능** | Streaming 지원, 다중 엔드포인트 (`/v1/embeddings` 등) |
| **대시보드** | 상세 리포트, 차트, 팀 멤버 관리 |
| **인프라** | 마이크로서비스 분리, Kafka/Timeseries DB |
