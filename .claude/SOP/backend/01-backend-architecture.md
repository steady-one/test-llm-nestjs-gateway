# 백엔드 아키텍처 - LLM Reseller MVP

## 1. 개요

### 1.1 목표
- **통합 LLM API 제공**: 단일 엔드포인트로 다양한 LLM 프로바이더 접근
- **선불 크레딧 기반 과금**: 실시간 잔액 차감 및 사용량 기록
- **대시보드 API 제공**: 프론트엔드에서 필요한 모든 데이터 API 제공
- **확장 가능한 구조**: MVP 이후 기능 추가가 용이한 모듈화 설계

### 1.2 MVP 범위
| 포함 | 미포함 (Post-MVP) |
|------|-------------------|
| 회원가입/로그인 API | OAuth/SSO |
| API Key 발급/관리 | Rate Limiting |
| 선불 크레딧 충전 (Stripe) | 후불 결제 |
| LLM API 프록시 (/v1/chat/completions) | Streaming 최적화 |
| 사용량 로깅 | 상세 분석/리포트 |
| 기본 대시보드 API | 관리자 대시보드 |

---

## 2. 시스템 아키텍처

### 2.1 아키텍처 다이어그램

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              BACKEND SERVICE                                │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                         API Gateway Layer                            │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐   │   │
│  │  │ Auth Routes  │  │ Dashboard    │  │ LLM Proxy Routes         │   │   │
│  │  │ /auth/*      │  │ Routes /api/*│  │ /v1/chat/completions     │   │   │
│  │  └──────────────┘  └──────────────┘  └──────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                        │
│  ┌─────────────────────────────────▼───────────────────────────────────┐   │
│  │                         Core Modules                                 │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌─────────┐  │   │
│  │  │ Auth Module  │  │Billing Module│  │Router Module │  │Dashboard│  │   │
│  │  │              │  │              │  │              │  │ Module  │  │   │
│  │  │ - Signup     │  │ - Balance    │  │ - Provider   │  │- Stats  │  │   │
│  │  │ - Login      │  │   Check      │  │   Selection  │  │- Usage  │  │   │
│  │  │ - Session    │  │ - Cost Calc  │  │ - Request    │  │- Keys   │  │   │
│  │  │ - API Key    │  │ - Deduction  │  │   Forward    │  │- Billing│  │   │
│  │  │   Validation │  │ - Usage Log  │  │ - Response   │  │         │  │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  └─────────┘  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                        │
│  ┌─────────────────────────────────▼───────────────────────────────────┐   │
│  │                         Data Layer                                   │   │
│  │  ┌──────────────────────────┐  ┌────────────────────────────────┐   │   │
│  │  │        MySQL             │  │           Redis                │   │   │
│  │  │                          │  │                                │   │   │
│  │  │ - organizations          │  │ - API Key → Org 매핑 캐시      │   │   │
│  │  │ - api_keys               │  │ - Balance 캐시 (선택)          │   │   │
│  │  │ - balances               │  │ - Session 토큰                 │   │   │
│  │  │ - usage_logs             │  │                                │   │   │
│  │  │ - payments               │  │                                │   │   │
│  │  │ - pricing                │  │                                │   │   │
│  │  └──────────────────────────┘  └────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
          ┌─────────────────────────┼─────────────────────────┐
          ▼                         ▼                         ▼
   ┌─────────────┐          ┌─────────────┐          ┌─────────────┐
   │   OpenAI    │          │  Anthropic  │          │   Google    │
   │   API       │          │   API       │          │   API       │
   └─────────────┘          └─────────────┘          └─────────────┘
```

### 2.2 모듈 구조

```
src/
├── main.ts                    # 애플리케이션 엔트리포인트
├── app.module.ts              # 루트 모듈
│
├── common/                    # 공통 유틸리티
│   ├── guards/                # 인증 가드
│   │   ├── jwt.guard.ts
│   │   └── api-key.guard.ts
│   ├── filters/               # 예외 필터
│   │   └── http-exception.filter.ts
│   ├── interceptors/          # 인터셉터
│   │   └── logging.interceptor.ts
│   └── utils/
│       ├── crypto.util.ts     # 해시, 암호화
│       └── token.util.ts      # 토큰 생성
│
├── auth/                      # 인증 모듈
│   ├── auth.module.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   └── dto/
│       ├── signup.dto.ts
│       └── login.dto.ts
│
├── api-keys/                  # API Key 관리 모듈
│   ├── api-keys.module.ts
│   ├── api-keys.controller.ts
│   ├── api-keys.service.ts
│   └── dto/
│       └── create-key.dto.ts
│
├── billing/                   # 과금 모듈
│   ├── billing.module.ts
│   ├── billing.controller.ts
│   ├── billing.service.ts
│   ├── stripe.service.ts      # Stripe 연동
│   └── dto/
│       └── topup.dto.ts
│
├── llm-proxy/                 # LLM 프록시 모듈
│   ├── llm-proxy.module.ts
│   ├── llm-proxy.controller.ts
│   ├── llm-proxy.service.ts
│   ├── providers/             # LLM 프로바이더 어댑터
│   │   ├── provider.interface.ts
│   │   ├── openai.provider.ts
│   │   ├── anthropic.provider.ts
│   │   └── google.provider.ts
│   └── cost-calculator.service.ts
│
├── dashboard/                 # 대시보드 API 모듈
│   ├── dashboard.module.ts
│   ├── dashboard.controller.ts
│   └── dashboard.service.ts
│
├── usage/                     # 사용량 로깅 모듈
│   ├── usage.module.ts
│   ├── usage.service.ts
│   └── usage.repository.ts
│
└── database/                  # 데이터베이스
    ├── database.module.ts
    ├── entities/              # Entity 정의
    │   ├── organization.entity.ts
    │   ├── api-key.entity.ts
    │   ├── balance.entity.ts
    │   ├── usage-log.entity.ts
    │   ├── payment.entity.ts
    │   └── pricing.entity.ts
    └── migrations/            # DB 마이그레이션
```

---

## 3. API 명세

### 3.1 인증 API (Auth)

#### POST /auth/signup
회원가입

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "Company Name"
}
```

**Response (201 Created):**
```json
{
  "id": "org_uuid",
  "email": "user@example.com",
  "name": "Company Name",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

**Errors:**
- `400`: 유효성 검사 실패 (이메일 형식, 비밀번호 요구사항)
- `409`: 이미 존재하는 이메일

---

#### POST /auth/login
로그인

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (200 OK):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 86400,
  "organization": {
    "id": "org_uuid",
    "email": "user@example.com",
    "name": "Company Name"
  }
}
```

**Errors:**
- `401`: 잘못된 이메일 또는 비밀번호

---

#### POST /auth/logout
로그아웃 (토큰 무효화)

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Response (200 OK):**
```json
{
  "message": "Successfully logged out"
}
```

---

### 3.2 API Key 관리 API

#### GET /api/keys
API Key 목록 조회

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Response (200 OK):**
```json
{
  "keys": [
    {
      "id": "key_uuid",
      "name": "Production Key",
      "prefix": "llm_sk_abc1",
      "status": "active",
      "createdAt": "2024-01-01T00:00:00Z",
      "lastUsedAt": "2024-01-15T12:30:00Z"
    }
  ]
}
```

---

#### POST /api/keys
새 API Key 발급

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Request Body:**
```json
{
  "name": "Production Key"
}
```

**Response (201 Created):**
```json
{
  "id": "key_uuid",
  "name": "Production Key",
  "key": "llm_sk_abc123xyz789...",
  "prefix": "llm_sk_abc1",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

> ⚠️ **중요**: `key` 필드는 이 응답에서만 반환됩니다. 이후에는 조회 불가.

---

#### DELETE /api/keys/:keyId
API Key 삭제 (비활성화)

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Response (200 OK):**
```json
{
  "message": "API Key deleted successfully"
}
```

**Errors:**
- `404`: Key를 찾을 수 없음

---

### 3.3 과금/결제 API

#### GET /api/billing/balance
현재 잔액 조회

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Response (200 OK):**
```json
{
  "balance": 45.50,
  "currency": "USD",
  "lastUpdated": "2024-01-15T12:30:00Z"
}
```

---

#### POST /api/billing/topup
크레딧 충전 (Stripe Checkout 세션 생성)

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Request Body:**
```json
{
  "amount": 50,
  "currency": "USD"
}
```

**Response (200 OK):**
```json
{
  "checkoutUrl": "https://checkout.stripe.com/pay/cs_xxx",
  "sessionId": "cs_xxx"
}
```

---

#### POST /api/billing/webhook (Internal - Stripe)
Stripe 웹훅 처리

**Headers:**
```
Stripe-Signature: <signature>
```

**Webhook 처리 플로우:**
1. Signature 검증
2. `checkout.session.completed` 이벤트 처리
3. `payments` 테이블에 기록
4. `balances` 테이블 업데이트 (잔액 추가)

---

### 3.4 사용량 조회 API

#### GET /api/usage
사용량 로그 조회

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| startDate | string | 조회 시작일 (ISO 8601) |
| endDate | string | 조회 종료일 (ISO 8601) |
| model | string | 모델 필터 (optional) |
| page | number | 페이지 번호 (default: 1) |
| limit | number | 페이지당 항목 수 (default: 20) |

**Response (200 OK):**
```json
{
  "logs": [
    {
      "id": "log_uuid",
      "model": "gpt-4o",
      "provider": "openai",
      "inputTokens": 150,
      "outputTokens": 250,
      "cost": 0.0125,
      "createdAt": "2024-01-15T12:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  },
  "summary": {
    "totalCost": 45.50,
    "totalRequests": 150
  }
}
```

---

### 3.5 대시보드 API

#### GET /api/dashboard
대시보드 메인 데이터

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Response (200 OK):**
```json
{
  "balance": {
    "current": 45.50,
    "currency": "USD"
  },
  "usage": {
    "thisMonth": {
      "cost": 125.30,
      "requests": 1250,
      "tokens": {
        "input": 250000,
        "output": 180000
      }
    },
    "lastMonth": {
      "cost": 98.50,
      "requests": 980
    }
  },
  "recentActivity": [
    {
      "model": "gpt-4o",
      "cost": 0.0125,
      "createdAt": "2024-01-15T12:30:00Z"
    }
  ],
  "topModels": [
    {
      "model": "gpt-4o",
      "requests": 450,
      "cost": 55.20
    }
  ]
}
```

---

### 3.6 LLM Proxy API

#### POST /v1/chat/completions
LLM 요청 프록시 (OpenAI 호환)

**Headers:**
```
Authorization: Bearer llm_sk_xxx...
Content-Type: application/json
```

**Request Body:**
```json
{
  "model": "gpt-4o",
  "messages": [
    {"role": "system", "content": "You are a helpful assistant."},
    {"role": "user", "content": "Hello!"}
  ],
  "temperature": 0.7,
  "max_tokens": 1000,
  "stream": false
}
```

**Response (200 OK):**
```json
{
  "id": "chatcmpl-xxx",
  "object": "chat.completion",
  "created": 1705312200,
  "model": "gpt-4o",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Hello! How can I help you today?"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 20,
    "completion_tokens": 10,
    "total_tokens": 30
  }
}
```

**지원 모델:**
| 모델명 | 프로바이더 |
|--------|-----------|
| gpt-4o | OpenAI |
| gpt-4o-mini | OpenAI |
| gpt-4-turbo | OpenAI |
| gpt-3.5-turbo | OpenAI |
| claude-3-5-sonnet | Anthropic |
| claude-3-5-haiku | Anthropic |
| claude-3-opus | Anthropic |
| gemini-1.5-pro | Google |
| gemini-1.5-flash | Google |

**Errors:**
- `401`: 유효하지 않은 API Key
- `402`: 잔액 부족
- `400`: 잘못된 요청 형식
- `404`: 지원하지 않는 모델
- `502`: LLM 프로바이더 오류
- `503`: 서비스 일시 불가

---

## 4. 데이터베이스 스키마

### 4.1 ERD (Entity Relationship Diagram)

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│  organizations  │       │    api_keys     │       │    balances     │
├─────────────────┤       ├─────────────────┤       ├─────────────────┤
│ id (PK)         │───┐   │ id (PK)         │       │ id (PK)         │
│ name            │   │   │ organization_id │───────│ organization_id │
│ email           │   └──▶│ key_hash        │       │ balance         │
│ password_hash   │       │ prefix          │       │ currency        │
│ created_at      │       │ name            │       │ updated_at      │
└─────────────────┘       │ status          │       └─────────────────┘
        │                 │ created_at      │
        │                 │ last_used_at    │
        │                 └─────────────────┘
        │
        │         ┌─────────────────┐       ┌─────────────────┐
        │         │   usage_logs    │       │    payments     │
        │         ├─────────────────┤       ├─────────────────┤
        └────────▶│ id (PK)         │       │ id (PK)         │
                  │ organization_id │◀──────│ organization_id │
                  │ api_key_id      │       │ amount          │
                  │ model           │       │ currency        │
                  │ provider        │       │ stripe_session  │
                  │ input_tokens    │       │ status          │
                  │ output_tokens   │       │ created_at      │
                  │ cost            │       └─────────────────┘
                  │ created_at      │
                  └─────────────────┘

┌─────────────────┐
│     pricing     │
├─────────────────┤
│ id (PK)         │
│ model           │
│ provider        │
│ input_price     │
│ output_price    │
│ margin_percent  │
│ is_active       │
│ updated_at      │
└─────────────────┘
```

### 4.2 테이블 정의 (MySQL)

```sql
-- 조직 (고객)
CREATE TABLE organizations (
    id CHAR(36) PRIMARY KEY,                    -- UUID (애플리케이션에서 생성)
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_organizations_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- API Keys
CREATE TABLE api_keys (
    id CHAR(36) PRIMARY KEY,                    -- UUID
    organization_id CHAR(36) NOT NULL,
    key_hash VARCHAR(255) NOT NULL,             -- SHA-256 해시
    prefix VARCHAR(20) NOT NULL,                -- "llm_sk_abc1" 앞 12자
    name VARCHAR(100) NOT NULL,
    status ENUM('active', 'revoked') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_used_at TIMESTAMP NULL,
    
    INDEX idx_api_keys_key_hash (key_hash),
    INDEX idx_api_keys_org_id (organization_id),
    FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 잔액
CREATE TABLE balances (
    id CHAR(36) PRIMARY KEY,                    -- UUID
    organization_id CHAR(36) UNIQUE NOT NULL,
    balance DECIMAL(12, 6) NOT NULL DEFAULT 0.00,
    currency VARCHAR(3) DEFAULT 'USD',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_balances_org_id (organization_id),
    FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 사용 로그
CREATE TABLE usage_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,       -- Auto Increment (대용량 로그)
    organization_id CHAR(36) NOT NULL,
    api_key_id CHAR(36),
    model VARCHAR(100) NOT NULL,
    provider VARCHAR(50) NOT NULL,
    input_tokens INT NOT NULL,
    output_tokens INT NOT NULL,
    cost DECIMAL(12, 6) NOT NULL,
    request_id VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_usage_logs_org_id (organization_id),
    INDEX idx_usage_logs_created_at (created_at DESC),
    INDEX idx_usage_logs_org_created (organization_id, created_at DESC),
    FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
    FOREIGN KEY (api_key_id) REFERENCES api_keys(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 결제
CREATE TABLE payments (
    id CHAR(36) PRIMARY KEY,                    -- UUID
    organization_id CHAR(36) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    stripe_session_id VARCHAR(255) UNIQUE,
    stripe_payment_intent VARCHAR(255),
    status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    
    INDEX idx_payments_org_id (organization_id),
    INDEX idx_payments_stripe_session (stripe_session_id),
    FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 가격 정책
CREATE TABLE pricing (
    id INT AUTO_INCREMENT PRIMARY KEY,
    model VARCHAR(100) NOT NULL,
    provider VARCHAR(50) NOT NULL,
    input_price_per_1m DECIMAL(10, 6) NOT NULL,   -- 1M 토큰당 가격
    output_price_per_1m DECIMAL(10, 6) NOT NULL,
    margin_percent DECIMAL(5, 2) DEFAULT 20.00,    -- 마진율 (%)
    is_active TINYINT(1) DEFAULT 1,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_model_provider (model, provider),
    INDEX idx_pricing_model (model)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 4.3 초기 가격 데이터

```sql
INSERT INTO pricing (model, provider, input_price_per_1m, output_price_per_1m, margin_percent) VALUES
-- OpenAI
('gpt-4o', 'openai', 2.50, 10.00, 20.00),
('gpt-4o-mini', 'openai', 0.15, 0.60, 20.00),
('gpt-4-turbo', 'openai', 10.00, 30.00, 20.00),
('gpt-3.5-turbo', 'openai', 0.50, 1.50, 20.00),
-- Anthropic
('claude-3-5-sonnet', 'anthropic', 3.00, 15.00, 20.00),
('claude-3-5-haiku', 'anthropic', 0.80, 4.00, 20.00),
('claude-3-opus', 'anthropic', 15.00, 75.00, 20.00),
-- Google
('gemini-1.5-pro', 'google', 1.25, 5.00, 20.00),
('gemini-1.5-flash', 'google', 0.075, 0.30, 20.00);
```

---

## 5. 핵심 비즈니스 로직

### 5.1 LLM 요청 처리 플로우

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                         LLM 요청 처리 파이프라인                               │
└──────────────────────────────────────────────────────────────────────────────┘

[Client Request]
       │
       ▼
┌──────────────────┐
│ 1. API Key 검증   │ ─── 실패 ───▶ 401 Unauthorized
│                  │
│ - Header 파싱    │
│ - Hash 조회      │
│ - 상태 확인      │
└────────┬─────────┘
         │ 성공
         ▼
┌──────────────────┐
│ 2. 모델 매핑      │ ─── 실패 ───▶ 404 Model Not Found
│                  │
│ - model → provider│
│ - pricing 조회   │
└────────┬─────────┘
         │ 성공
         ▼
┌──────────────────┐
│ 3. 잔액 사전 검사 │ ─── 실패 ───▶ 402 Payment Required
│                  │
│ - 최소 잔액 확인  │
│   (예: $0.01)    │
└────────┬─────────┘
         │ 충분
         ▼
┌──────────────────┐
│ 4. LLM 요청 전송  │ ─── 실패 ───▶ 502 Bad Gateway
│                  │
│ - Provider API   │
│ - Response 수신  │
└────────┬─────────┘
         │ 성공
         ▼
┌──────────────────┐
│ 5. 비용 계산      │
│                  │
│ - 토큰 수 추출    │
│ - 단가 × 토큰    │
│ - 마진 적용      │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ 6. 트랜잭션 처리  │ ─── 실패 ───▶ 402 Payment Required
│                  │                (잔액 부족 시)
│ BEGIN TRANSACTION│
│ - 잔액 차감      │
│ - 사용량 기록    │
│ COMMIT           │
└────────┬─────────┘
         │ 성공
         ▼
┌──────────────────┐
│ 7. 응답 반환      │
│                  │
│ - OpenAI 형식    │
│   응답 반환      │
└──────────────────┘
```

### 5.2 Provider 라우팅 로직

```typescript
// provider.interface.ts
interface LLMProvider {
  name: string;
  models: string[];
  chat(request: ChatRequest): Promise<ChatResponse>;
}

// model-router.service.ts
class ModelRouterService {
  private providers: Map<string, LLMProvider>;
  private modelToProvider: Map<string, string>;
  
  constructor() {
    this.modelToProvider = new Map([
      // OpenAI
      ['gpt-4o', 'openai'],
      ['gpt-4o-mini', 'openai'],
      ['gpt-4-turbo', 'openai'],
      ['gpt-3.5-turbo', 'openai'],
      // Anthropic
      ['claude-3-5-sonnet', 'anthropic'],
      ['claude-3-5-haiku', 'anthropic'],
      ['claude-3-opus', 'anthropic'],
      // Google
      ['gemini-1.5-pro', 'google'],
      ['gemini-1.5-flash', 'google'],
    ]);
  }
  
  getProvider(model: string): LLMProvider {
    const providerName = this.modelToProvider.get(model);
    if (!providerName) {
      throw new NotFoundException(`Model '${model}' is not supported`);
    }
    return this.providers.get(providerName);
  }
  
  async routeRequest(request: ChatRequest): Promise<ChatResponse> {
    const provider = this.getProvider(request.model);
    return provider.chat(request);
  }
}
```

### 5.3 비용 계산 로직

```typescript
// cost-calculator.service.ts
interface CostCalculation {
  inputCost: number;
  outputCost: number;
  totalCost: number;
  margin: number;
  finalCost: number;
}

class CostCalculatorService {
  async calculateCost(
    model: string,
    inputTokens: number,
    outputTokens: number
  ): Promise<CostCalculation> {
    // 1. 가격 정보 조회
    const pricing = await this.pricingRepository.findByModel(model);
    
    if (!pricing || !pricing.is_active) {
      throw new BadRequestException(`Pricing not found for model: ${model}`);
    }
    
    // 2. 기본 비용 계산 (1M 토큰 기준 가격 → 실제 토큰 수)
    const inputCost = (inputTokens / 1_000_000) * pricing.input_price_per_1m;
    const outputCost = (outputTokens / 1_000_000) * pricing.output_price_per_1m;
    const totalCost = inputCost + outputCost;
    
    // 3. 마진 적용
    const marginRate = pricing.margin_percent / 100;
    const margin = totalCost * marginRate;
    const finalCost = totalCost + margin;
    
    return {
      inputCost: Number(inputCost.toFixed(6)),
      outputCost: Number(outputCost.toFixed(6)),
      totalCost: Number(totalCost.toFixed(6)),
      margin: Number(margin.toFixed(6)),
      finalCost: Number(finalCost.toFixed(6)),
    };
  }
}

// 예시 계산
// GPT-4o: input $2.50/1M, output $10.00/1M, margin 20%
// Request: 1000 input tokens, 500 output tokens
// 
// inputCost  = (1000 / 1,000,000) × 2.50 = $0.0025
// outputCost = (500 / 1,000,000) × 10.00 = $0.005
// totalCost  = $0.0075
// margin     = $0.0075 × 0.20 = $0.0015
// finalCost  = $0.009 (고객 청구 금액)
```

### 5.4 원자적 트랜잭션 처리

```typescript
// billing.service.ts
class BillingService {
  async processUsage(
    organizationId: string,
    apiKeyId: string,
    model: string,
    provider: string,
    inputTokens: number,
    outputTokens: number,
    cost: number
  ): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    
    try {
      // 1. 현재 잔액 조회 (FOR UPDATE로 락 - MySQL 지원)
      const [balance] = await queryRunner.manager.query(`
        SELECT balance FROM balances 
        WHERE organization_id = ? 
        FOR UPDATE
      `, [organizationId]);
      
      if (!balance || balance.balance < cost) {
        throw new PaymentRequiredException('Insufficient balance');
      }
      
      // 2. 잔액 차감
      await queryRunner.manager.query(`
        UPDATE balances 
        SET balance = balance - ? 
        WHERE organization_id = ?
      `, [cost, organizationId]);
      
      // 3. 사용량 로그 기록 (id는 AUTO_INCREMENT)
      await queryRunner.manager.query(`
        INSERT INTO usage_logs 
        (organization_id, api_key_id, model, provider, input_tokens, output_tokens, cost)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [organizationId, apiKeyId, model, provider, inputTokens, outputTokens, cost]);
      
      // 4. 커밋
      await queryRunner.commitTransaction();
      
    } catch (error) {
      // 롤백
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
```

---

## 6. 캐시 전략 (Redis)

### 6.1 캐시 구조

```
┌─────────────────────────────────────────────────────────────────┐
│                        Redis Cache 구조                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  API Key 캐시 (필수)                                             │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Key: apikey:{key_hash}                                   │   │
│  │ Value: {                                                 │   │
│  │   "organizationId": "org_uuid",                          │   │
│  │   "keyId": "key_uuid",                                   │   │
│  │   "status": "active"                                     │   │
│  │ }                                                        │   │
│  │ TTL: 5분                                                 │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  잔액 캐시 (선택 - 읽기 최적화용)                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Key: balance:{org_id}                                    │   │
│  │ Value: "45.50"                                           │   │
│  │ TTL: 30초                                                │   │
│  │ 참고: 쓰기 시 즉시 무효화 필요                              │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  세션 토큰 (대시보드 인증)                                        │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Key: session:{token}                                     │   │
│  │ Value: {                                                 │   │
│  │   "organizationId": "org_uuid",                          │   │
│  │   "email": "user@example.com"                            │   │
│  │ }                                                        │   │
│  │ TTL: 24시간                                              │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 6.2 캐시 서비스 구현

```typescript
// cache.service.ts
class CacheService {
  constructor(private redis: Redis) {}
  
  // API Key 캐시
  async getApiKeyInfo(keyHash: string): Promise<ApiKeyInfo | null> {
    const cached = await this.redis.get(`apikey:${keyHash}`);
    return cached ? JSON.parse(cached) : null;
  }
  
  async setApiKeyInfo(keyHash: string, info: ApiKeyInfo): Promise<void> {
    await this.redis.set(
      `apikey:${keyHash}`,
      JSON.stringify(info),
      'EX',
      300 // 5분
    );
  }
  
  async invalidateApiKey(keyHash: string): Promise<void> {
    await this.redis.del(`apikey:${keyHash}`);
  }
  
  // 잔액 캐시 (선택적)
  async getBalance(orgId: string): Promise<number | null> {
    const cached = await this.redis.get(`balance:${orgId}`);
    return cached ? parseFloat(cached) : null;
  }
  
  async setBalance(orgId: string, balance: number): Promise<void> {
    await this.redis.set(
      `balance:${orgId}`,
      balance.toString(),
      'EX',
      30 // 30초
    );
  }
  
  async invalidateBalance(orgId: string): Promise<void> {
    await this.redis.del(`balance:${orgId}`);
  }
}
```

---

## 7. 에러 처리

### 7.1 에러 코드 정의

| HTTP 상태 | 에러 코드 | 설명 |
|-----------|----------|------|
| 400 | `INVALID_REQUEST` | 요청 형식 오류 |
| 400 | `INVALID_MODEL` | 지원하지 않는 모델 |
| 401 | `INVALID_API_KEY` | 유효하지 않은 API Key |
| 401 | `EXPIRED_API_KEY` | 비활성화된 API Key |
| 401 | `INVALID_TOKEN` | 유효하지 않은 JWT |
| 402 | `INSUFFICIENT_BALANCE` | 잔액 부족 |
| 404 | `NOT_FOUND` | 리소스를 찾을 수 없음 |
| 409 | `DUPLICATE_EMAIL` | 이미 존재하는 이메일 |
| 422 | `VALIDATION_ERROR` | 유효성 검사 실패 |
| 429 | `RATE_LIMIT_EXCEEDED` | 요청 제한 초과 (Post-MVP) |
| 500 | `INTERNAL_ERROR` | 서버 내부 오류 |
| 502 | `PROVIDER_ERROR` | LLM 프로바이더 오류 |
| 503 | `SERVICE_UNAVAILABLE` | 서비스 일시 불가 |

### 7.2 에러 응답 형식

```json
{
  "error": {
    "code": "INSUFFICIENT_BALANCE",
    "message": "Your account balance is too low. Please add credits to continue.",
    "details": {
      "currentBalance": 0.001,
      "requiredMinimum": 0.01
    }
  }
}
```

### 7.3 글로벌 예외 필터

```typescript
// http-exception.filter.ts
@Catch()
class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();
    
    let status = 500;
    let errorResponse = {
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred',
      },
    };
    
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      
      if (typeof exceptionResponse === 'object') {
        errorResponse = {
          error: {
            code: exceptionResponse['code'] || this.getErrorCode(status),
            message: exceptionResponse['message'] || exception.message,
            details: exceptionResponse['details'],
          },
        };
      }
    }
    
    // 로깅
    this.logger.error({
      path: request.url,
      method: request.method,
      status,
      error: errorResponse,
      timestamp: new Date().toISOString(),
    });
    
    response.status(status).json(errorResponse);
  }
}
```

---

## 8. 로깅 및 모니터링

### 8.1 로깅 전략

```
┌─────────────────────────────────────────────────────────────────┐
│                          로깅 레벨                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ERROR (항상 기록)                                               │
│  ├── 인증 실패                                                  │
│  ├── 결제 실패                                                  │
│  ├── LLM 프로바이더 오류                                        │
│  └── 예상치 못한 서버 오류                                       │
│                                                                 │
│  WARN (항상 기록)                                                │
│  ├── 잔액 부족                                                  │
│  ├── Rate Limit 근접                                            │
│  └── 비정상적인 요청 패턴                                        │
│                                                                 │
│  INFO (운영 환경에서 선택적)                                      │
│  ├── LLM API 요청/응답                                          │
│  ├── 결제 완료                                                  │
│  └── API Key 생성/삭제                                          │
│                                                                 │
│  DEBUG (개발 환경에서만)                                         │
│  ├── 캐시 히트/미스                                              │
│  ├── DB 쿼리                                                    │
│  └── 상세 요청 데이터                                            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 8.2 로그 구조

```typescript
// LLM 요청 로그
{
  "level": "info",
  "timestamp": "2024-01-15T12:30:00.000Z",
  "service": "llm-proxy",
  "event": "llm_request",
  "data": {
    "requestId": "req_xxx",
    "organizationId": "org_xxx",
    "model": "gpt-4o",
    "provider": "openai",
    "inputTokens": 150,
    "outputTokens": 250,
    "cost": 0.009,
    "latencyMs": 1250,
    "status": "success"
  }
}

// 에러 로그
{
  "level": "error",
  "timestamp": "2024-01-15T12:30:00.000Z",
  "service": "llm-proxy",
  "event": "provider_error",
  "data": {
    "requestId": "req_xxx",
    "organizationId": "org_xxx",
    "model": "gpt-4o",
    "provider": "openai",
    "errorCode": "rate_limit_exceeded",
    "errorMessage": "Rate limit exceeded",
    "retryAfter": 60
  }
}
```

### 8.3 헬스체크 엔드포인트

```typescript
// GET /health
{
  "status": "healthy",
  "timestamp": "2024-01-15T12:30:00.000Z",
  "checks": {
    "database": {
      "status": "up",
      "latencyMs": 5
    },
    "redis": {
      "status": "up",
      "latencyMs": 1
    },
    "providers": {
      "openai": "up",
      "anthropic": "up",
      "google": "up"
    }
  }
}
```

---

## 9. 보안 고려사항

### 9.1 인증 및 권한

| 항목 | 구현 방식 |
|------|----------|
| 비밀번호 저장 | bcrypt (cost factor 12+) |
| API Key 저장 | SHA-256 해시 (원본 저장 안함) |
| JWT 서명 | RS256 또는 HS256 |
| JWT 만료 | 24시간 (설정 가능) |

### 9.2 API Key 생성 및 관리

```typescript
class ApiKeyService {
  generateApiKey(): { key: string; hash: string; prefix: string } {
    // 1. 랜덤 32바이트 생성
    const randomBytes = crypto.randomBytes(32);
    
    // 2. Base64 인코딩 후 prefix 추가
    const keyBody = randomBytes.toString('base64url');
    const key = `llm_sk_${keyBody}`;
    
    // 3. SHA-256 해시 생성 (저장용)
    const hash = crypto
      .createHash('sha256')
      .update(key)
      .digest('hex');
    
    // 4. Prefix 추출 (표시용)
    const prefix = key.substring(0, 12);
    
    return { key, hash, prefix };
  }
  
  validateApiKey(providedKey: string): string {
    const hash = crypto
      .createHash('sha256')
      .update(providedKey)
      .digest('hex');
    return hash;
  }
}
```

### 9.3 입력 검증

```typescript
// signup.dto.ts
class SignupDto {
  @IsEmail()
  @MaxLength(255)
  email: string;
  
  @IsString()
  @MinLength(8)
  @MaxLength(100)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'Password must contain uppercase, lowercase, and number',
  })
  password: string;
  
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  name: string;
}

// chat-completion.dto.ts
class ChatCompletionDto {
  @IsString()
  @MaxLength(100)
  model: string;
  
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => MessageDto)
  messages: MessageDto[];
  
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(2)
  temperature?: number;
  
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(128000)
  max_tokens?: number;
}
```

---

## 10. 개발 태스크 분류

### 10.1 Phase 1: 기본 인프라 (Week 1)

| 태스크 | 우선순위 | 예상 시간 |
|--------|---------|----------|
| 프로젝트 초기 설정 (프레임워크, 린터, 포맷터) | P0 | 2h |
| 데이터베이스 스키마 및 마이그레이션 | P0 | 4h |
| Redis 연결 및 캐시 서비스 | P0 | 2h |
| 공통 예외 필터 및 로깅 | P0 | 3h |
| 환경 변수 및 설정 관리 | P0 | 2h |

### 10.2 Phase 2: 인증 모듈 (Week 1-2)

| 태스크 | 우선순위 | 예상 시간 |
|--------|---------|----------|
| 회원가입 API | P0 | 3h |
| 로그인 API (JWT 발급) | P0 | 3h |
| JWT 가드 구현 | P0 | 2h |
| API Key 발급 API | P0 | 3h |
| API Key 검증 가드 | P0 | 3h |
| API Key 목록/삭제 API | P1 | 2h |

### 10.3 Phase 3: 과금 모듈 (Week 2)

| 태스크 | 우선순위 | 예상 시간 |
|--------|---------|----------|
| 잔액 조회 API | P0 | 1h |
| Stripe Checkout 세션 생성 | P0 | 4h |
| Stripe Webhook 처리 | P0 | 4h |
| 잔액 업데이트 트랜잭션 | P0 | 3h |
| 결제 내역 조회 API | P1 | 2h |

### 10.4 Phase 4: LLM 프록시 모듈 (Week 2-3)

| 태스크 | 우선순위 | 예상 시간 |
|--------|---------|----------|
| OpenAI Provider 어댑터 | P0 | 4h |
| Anthropic Provider 어댑터 | P0 | 4h |
| Google Provider 어댑터 | P1 | 4h |
| 모델 라우팅 서비스 | P0 | 3h |
| 비용 계산 서비스 | P0 | 3h |
| 사용량 기록 및 잔액 차감 | P0 | 4h |
| /v1/chat/completions 엔드포인트 | P0 | 3h |

### 10.5 Phase 5: 대시보드 API (Week 3)

| 태스크 | 우선순위 | 예상 시간 |
|--------|---------|----------|
| 대시보드 메인 데이터 API | P0 | 3h |
| 사용량 로그 조회 API (페이지네이션) | P0 | 3h |
| 사용량 통계 집계 | P1 | 3h |

### 10.6 Phase 6: 테스트 및 문서화 (Week 3-4)

| 태스크 | 우선순위 | 예상 시간 |
|--------|---------|----------|
| 단위 테스트 (핵심 서비스) | P0 | 8h |
| 통합 테스트 (API 엔드포인트) | P1 | 6h |
| API 문서화 (Swagger/OpenAPI) | P1 | 4h |
| 배포 스크립트 및 환경 설정 | P0 | 4h |

---

## 11. 환경 변수

```bash
# 서버
PORT=3000
NODE_ENV=development

# 데이터베이스 (MySQL)
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_USER=root
DATABASE_PASSWORD=password
DATABASE_NAME=llm_mvp
# 또는 Connection URL 형식
DATABASE_URL=mysql://user:password@localhost:3306/llm_mvp

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-super-secret-key
JWT_EXPIRES_IN=86400

# Stripe
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# LLM Providers
OPENAI_API_KEY=sk-xxx
ANTHROPIC_API_KEY=sk-ant-xxx
GOOGLE_API_KEY=xxx

# 로깅
LOG_LEVEL=info
```

---

## 12. 참고: Post-MVP 확장 방향

### 12.1 기능 확장
- **Streaming 지원**: Server-Sent Events (SSE) 기반 스트리밍
- **Rate Limiting**: 조직별/API Key별 요청 제한
- **Embeddings API**: `/v1/embeddings` 엔드포인트 추가
- **Image Generation**: DALL-E, Stable Diffusion 지원
- **후불 결제**: 월별 청구 옵션

### 12.2 인프라 확장
- **마이크로서비스 분리**: Auth, Billing, LLM Proxy 분리
- **메시지 큐**: 비동기 사용량 처리 (RabbitMQ, Kafka)
- **모니터링 강화**: Prometheus, Grafana, Sentry
- **Auto-scaling**: Kubernetes 기반 확장

### 12.3 비즈니스 기능
- **관리자 대시보드**: 전체 사용자/결제 관리
- **티어별 요금제**: 볼륨 디스카운트, 프리미엄 지원
- **Team 기능**: 조직 내 멀티 유저
- **상세 분석**: 사용량 트렌드, 비용 예측
