# Git Commit Convention SOP

> ATAD_RANGER_LLM 프로젝트를 위한 Git 커밋 컨벤션 표준 운영 절차

---

## 1. 개요

이 문서는 프로젝트의 일관된 커밋 히스토리 관리와 협업 효율성을 위한 커밋 메시지 작성 규칙을 정의합니다.

**중요: 모든 커밋 메시지는 반드시 한국어로 작성합니다.**

---

## 2. 커밋 메시지 구조

```
<type>(<scope>): <한국어 설명>

[선택적 본문 - 한국어]

[선택적 푸터]
```

### 구조 설명

| 구성 요소 | 필수 여부 | 설명 |
|----------|----------|------|
| type | **필수** | 변경 유형 (영문, 아래 목록 참조) |
| scope | 선택 | 변경 범위 (영문, 컴포넌트/모듈명) |
| subject | **필수** | **한국어**로 변경 내용 요약 (50자 이내) |
| body | 선택 | **한국어**로 상세 설명 (72자/줄 권장) |
| footer | 선택 | Breaking Change, Issue 참조 등 |

---

## 3. Type 목록

### 주요 타입 (Primary)

| Type | 설명 | 예시 |
|------|------|------|
| `feat` | 새로운 기능 추가 | `feat(auth): 로그인 폼 유효성 검사 추가` |
| `fix` | 버그 수정 | `fix(header): 네비게이션 오버플로우 문제 해결` |
| `docs` | 문서 변경 | `docs: API 문서 업데이트` |
| `style` | 코드 포맷팅 (기능 변경 없음) | `style: LoginForm 들여쓰기 수정` |
| `refactor` | 리팩토링 (기능/버그 수정 아님) | `refactor(auth): 토큰 검증 로직 단순화` |
| `test` | 테스트 추가/수정 | `test(signup): 폼 유효성 검사 유닛 테스트 추가` |
| `chore` | 빌드, 설정 등 기타 변경 | `chore: 의존성 업데이트` |

### 보조 타입 (Secondary)

| Type | 설명 | 예시 |
|------|------|------|
| `perf` | 성능 개선 | `perf(landing): 이미지 로딩 최적화` |
| `build` | 빌드 시스템/외부 의존성 변경 | `build: Mantine v8 설정` |
| `ci` | CI 설정 변경 | `ci: GitHub Actions 워크플로우 추가` |
| `revert` | 이전 커밋 되돌리기 | `revert: "feat(auth): OAuth 추가" 되돌리기` |

---

## 4. Scope 목록 (프로젝트 전용)

이 프로젝트의 구조에 맞는 scope 목록입니다:

### 페이지/라우팅
- `landing` - 랜딩 페이지
- `auth` - 로그인/회원가입 페이지
- `docs` - 문서 페이지

### 컴포넌트
- `header` - Header 컴포넌트
- `footer` - Footer 컴포넌트
- `hero` - HeroSection 컴포넌트
- `features` - FeaturesSection 컴포넌트
- `providers` - ProvidersSection 컴포넌트
- `login-form` - LoginForm 컴포넌트
- `signup-form` - SignupForm 컴포넌트
- `code-block` - CodeBlock 컴포넌트

### 기타
- `lib` - 유틸리티/라이브러리
- `config` - 설정 파일
- `deps` - 의존성 관련

---

## 5. Subject 작성 규칙

### 필수 규칙

1. **반드시 한국어로 작성**
   - Good: `feat(auth): 비밀번호 강도 표시기 추가`
   - Bad: `feat(auth): add password strength indicator`

2. **50자 이내로 작성**
   - 마침표 없음

3. **"무엇을" 변경했는지 명확히 기술**
   - Good: `회원가입 폼에 이메일 유효성 검사 추가`
   - Bad: `코드 수정`

### 자주 사용하는 한국어 동사

| 동사 | 사용 상황 |
|------|----------|
| 추가 | 새로운 기능/파일 추가 시 |
| 수정 | 기존 기능 변경 시 |
| 해결 | 버그 수정 시 |
| 삭제 | 기능/파일 제거 시 |
| 개선 | 성능/UX 개선 시 |
| 리팩토링 | 코드 구조 개선 시 |
| 적용 | 설정/스타일 적용 시 |
| 구현 | 새로운 기능 구현 시 |

### 예시

```bash
# Good
feat(auth): 비밀번호 강도 표시기 추가
fix(header): 모바일 메뉴 토글 버그 해결
refactor(hero): 애니메이션 로직을 커스텀 훅으로 분리
docs: 커밋 컨벤션 SOP 추가
chore(deps): Mantine v8.3.9로 업그레이드

# Bad
feat: stuff
fix: 버그
페이지 수정함
Fixed the header issue
feat(auth): add password indicator  # 영어 사용 금지
```

---

## 6. Body 작성 규칙 (선택사항)

- 한 줄에 72자 이내
- **왜(Why)** 변경했는지 설명
- **어떻게(How)** 해결했는지 설명 (복잡한 경우)
- 빈 줄로 subject와 분리
- **반드시 한국어로 작성**

```bash
feat(auth): OAuth2.0 연동 구현

기존 이메일/비밀번호 인증 외에 소셜 로그인 옵션을 추가합니다.
Google, GitHub 프로바이더를 지원하며, 추후 확장 가능한 구조로 설계했습니다.

- Google OAuth 클라이언트 설정 추가
- GitHub OAuth 클라이언트 설정 추가
- 공통 OAuth 처리 훅 구현
```

---

## 7. Footer 작성 규칙 (선택사항)

### Breaking Change

기존 API나 동작이 깨지는 변경이 있는 경우:

```bash
feat(api): 인증 응답 형식 변경

BREAKING CHANGE: 인증 응답이 `token` 대신 `accessToken`을 반환합니다
```

### Issue 참조

```bash
fix(signup): 폼 제출 오류 해결

Fixes #123
Closes #456
```

---

## 8. 절대 하면 안 되는 것들 (Anti-Patterns)

### 커밋 메시지 안티패턴

| 안티패턴 | 이유 | 개선 방법 |
|---------|------|----------|
| `fix bug` / `fix: 버그` | 어떤 버그인지 알 수 없음 | `fix(auth): 로그인 리다이렉트 루프 해결` |
| `update code` / `코드 수정` | 무엇을 업데이트했는지 불명확 | `refactor(header): 네비게이션 로직 단순화` |
| `stuff`, `wip`, `asdf` | 의미 없는 메시지 | 구체적인 한국어 내용 작성 |
| `fix: 오타 수정 and 기능 추가` | 하나의 커밋에 여러 관심사 | 커밋 분리 |
| **영어로 subject 작성** | **컨벤션 위반** | **반드시 한국어로 작성** |

### 커밋 내용 안티패턴

| 안티패턴 | 이유 | 개선 방법 |
|---------|------|----------|
| 여러 기능을 한 커밋에 | 리뷰/롤백 어려움 | 기능별로 커밋 분리 |
| 너무 큰 커밋 | 코드 리뷰 어려움 | 작은 단위로 커밋 |
| 비밀 정보 커밋 | **보안 위험** | `.env` 파일 사용, `.gitignore` 확인 |
| `git commit --amend` 남용 | 히스토리 혼란 | 새 커밋 생성 |
| `git push --force` | 협업자 작업 손실 | 일반 push 사용 |

---

## 9. 커밋 체크리스트

커밋 전 확인사항:

- [ ] type이 변경 내용에 적합한가?
- [ ] **subject가 한국어로 작성되었는가?**
- [ ] subject가 50자 이내인가?
- [ ] 하나의 커밋에 하나의 관심사만 있는가?
- [ ] 비밀 정보(API 키, 비밀번호 등)가 포함되지 않았는가?
- [ ] 불필요한 파일(node_modules, .next 등)이 포함되지 않았는가?

---

## 10. 실제 사용 예시

### 새 기능 추가

```bash
git commit -m "feat(auth): 이메일 인증 플로우 구현"
```

### 버그 수정

```bash
git commit -m "fix(landing): 모바일에서 히어로 섹션 레이아웃 시프트 해결"
```

### 스타일/포맷팅

```bash
git commit -m "style(components): 인증 폼 전체에 일관된 간격 적용"
```

### 리팩토링

```bash
git commit -m "refactor(lib): 테마 설정을 별도 모듈로 분리"
```

### 의존성 업데이트

```bash
git commit -m "chore(deps): Mantine v8.3.9로 업그레이드"
```

### 복잡한 변경 (body 포함)

```bash
git commit -m "$(cat <<'EOF'
feat(providers): 다중 프로바이더 LLM 지원 추가

기존 단일 프로바이더 구조에서 다중 프로바이더를 지원하도록 확장합니다.
사용자가 OpenAI, Anthropic, Google 중 선택할 수 있습니다.

- ProviderSelector 컴포넌트 추가
- useProvider 커스텀 훅 구현
- 프로바이더별 설정 UI 추가
EOF
)"
```

---

## 11. 도구 및 자동화 (권장)

### Commitizen 설치 (선택사항)

```bash
npm install -D commitizen cz-conventional-changelog
```

`package.json`에 추가:
```json
{
  "config": {
    "commitizen": {
      "path": "cz-conventional-changelog"
    }
  }
}
```

사용:
```bash
npx cz
```

### commitlint 설치 (선택사항)

```bash
npm install -D @commitlint/cli @commitlint/config-conventional
```

`commitlint.config.js` 생성:
```javascript
module.exports = { extends: ['@commitlint/config-conventional'] };
```

---

## 12. 참고 자료

- [Conventional Commits 공식 문서](https://www.conventionalcommits.org/en/v1.0.0/)
- [Conventional Commits Cheatsheet](https://gist.github.com/qoomon/5dfcdf8eec66a051ecd85625518cfd13)
- [Git Commit Messages: Best Practices](https://initialcommit.com/blog/git-commit-messages-best-practices)
- [How to Write Better Git Commit Messages](https://www.freecodecamp.org/news/how-to-write-better-git-commit-messages/)
- [Git Commit Message Anti-Patterns](https://amcaplan.ninja/blog/2016/12/26/git-commit-message-anti-patterns/)

---

## 변경 이력

| 날짜 | 버전 | 변경 내용 |
|------|------|----------|
| 2025-12-06 | 1.0.0 | 최초 작성 |
| 2025-12-06 | 1.1.0 | 한국어 필수 작성 규칙 추가 |
