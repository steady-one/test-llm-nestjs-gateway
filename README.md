# LLM Gateway API

LLM 테스트를 위한 NestJS 기반 Gateway API입니다.
4개의 LLM Provider (OpenAI, Anthropic, Google, xAI)를 단일 엔드포인트로 통합하여 테스트할 수 있습니다.

## 주요 기능

- **API Key 발급 및 관리**: 메모리 기반 API Key 발급
- **통합 LLM 프록시**: 단일 엔드포인트로 4개 Provider 지원
- **실시간 콘솔 모니터링**: 요청/응답 상세 로그 출력
- **사용량 추적**: Key별 요청 통계

## 지원 모델 (2025년 12월 기준)

| Provider | 모델 |
|----------|------|
| **OpenAI** | gpt-4.1, gpt-4.1-mini, o3, o3-pro, o4-mini, gpt-4o, gpt-4o-mini |
| **Anthropic** | claude-opus-4.5, claude-sonnet-4.5, claude-haiku-4.5, claude-opus-4, claude-sonnet-4 |
| **Google** | gemini-3.0-pro, gemini-3.0-flash, gemini-2.5-pro, gemini-2.5-flash |
| **xAI** | grok-3, grok-3-mini, grok-4 |

## 설치 및 실행

```bash
# 의존성 설치
npm install

# 환경변수 설정
cp .env.example .env
# .env 파일에 LLM Provider API 키 입력

# 개발 모드 실행
npm run start:dev

# 프로덕션 빌드
npm run build
npm run start:prod
```

## 환경변수

```env
PORT=3000
OPENAI_API_KEY=sk-your-openai-api-key
ANTHROPIC_API_KEY=sk-ant-your-anthropic-api-key
GOOGLE_API_KEY=your-google-api-key
XAI_API_KEY=xai-your-xai-api-key
```

## API 사용법

### 1. API Key 발급

```bash
curl -X POST http://localhost:3000/api/keys \
  -H "Content-Type: application/json" \
  -d '{"name": "테스트 키"}'
```

**응답:**
```json
{
  "message": "API Key created successfully. Save this key - it will not be shown again!",
  "id": "uuid",
  "name": "테스트 키",
  "key": "llm_sk_abc123...",
  "prefix": "llm_sk_abc1"
}
```

### 2. Chat Completions (API Key 필요)

```bash
curl -X POST http://localhost:3000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer llm_sk_your-api-key" \
  -d '{
    "model": "gpt-4.1",
    "messages": [
      {"role": "user", "content": "Hello!"}
    ]
  }'
```

### 3. API Key 목록 조회

```bash
curl http://localhost:3000/api/keys
```

### 4. 사용량 로그 조회

```bash
curl http://localhost:3000/api/keys/usage
```

### 5. 통계 조회

```bash
curl http://localhost:3000/api/keys/stats
```

### 6. 지원 모델 목록

```bash
curl http://localhost:3000/v1/models
```

### 7. 헬스체크

```bash
curl http://localhost:3000/health
```

## 콘솔 로그 예시

서버 실행 시 콘솔에서 다음과 같은 상세 로그를 확인할 수 있습니다:

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📤 REQUEST
   Key: 테스트 키 (llm_sk_abc1...)
   Provider: OPENAI
   Model: gpt-4.1
   Messages: 1
   URL: https://api.openai.com/v1/chat/completions
📥 RESPONSE (SUCCESS)
   Input Tokens: 15
   Output Tokens: 28
   Total Tokens: 43
   Latency: 892ms
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ [테스트 키] openai/gpt-4.1 | 15 → 28 tokens | 892ms
```

## OpenAI SDK 사용법

발급받은 API Key로 OpenAI SDK를 사용할 수 있습니다:

### Python

```python
from openai import OpenAI

client = OpenAI(
    api_key="llm_sk_your-api-key",
    base_url="http://localhost:3000/v1"
)

response = client.chat.completions.create(
    model="gpt-4.1",  # 또는 claude-sonnet-4.5, gemini-3.0-flash, grok-3
    messages=[
        {"role": "user", "content": "Hello!"}
    ]
)

print(response.choices[0].message.content)
```

### Node.js

```javascript
import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: 'llm_sk_your-api-key',
  baseURL: 'http://localhost:3000/v1',
});

const response = await client.chat.completions.create({
  model: 'claude-sonnet-4.5',
  messages: [{ role: 'user', content: 'Hello!' }],
});

console.log(response.choices[0].message.content);
```

## 프로젝트 구조

```
src/
├── main.ts                      # 엔트리포인트
├── app.module.ts                # 루트 모듈
├── app.controller.ts            # 헬스체크
├── config/
│   └── configuration.ts         # 환경변수 설정
├── common/
│   ├── filters/
│   │   └── http-exception.filter.ts
│   └── guards/
│       └── api-key.guard.ts     # API Key 인증
├── api-keys/                    # API Key 관리 모듈
│   ├── api-keys.module.ts
│   ├── api-keys.controller.ts
│   ├── api-keys.service.ts
│   └── dto/
│       └── create-key.dto.ts
└── llm-proxy/                   # LLM 프록시 모듈
    ├── llm-proxy.module.ts
    ├── llm-proxy.controller.ts
    ├── llm-proxy.service.ts
    ├── dto/
    │   └── chat-completion.dto.ts
    └── providers/
        └── provider.config.ts
```

## 참고사항

- **메모리 기반 저장**: API Key와 사용량 로그는 서버 재시작 시 초기화됩니다
- **인증 필수**: `/v1/chat/completions` 엔드포인트는 API Key 인증이 필요합니다
- **Provider API Key**: `.env` 파일에 각 Provider의 API Key를 설정해야 합니다
