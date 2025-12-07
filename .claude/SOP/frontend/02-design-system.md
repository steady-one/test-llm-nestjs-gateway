# 프론트엔드 디자인 시스템 - Mantine UI

## 1. 개요

MVP 프론트엔드에서 사용할 디자인 시스템 및 Mantine UI 테마 설정입니다.

- **UI 라이브러리**: Mantine v7
- **색상 테마**: 블루 계열 (신뢰감 있는 B2B 스타일)
- **모드**: 라이트모드 전용

---

## 2. 색상 팔레트

### 2.1 Primary 색상 (블루)

| Index | HEX | 용도 |
|-------|-----|------|
| 0 | `#EFF6FF` | 배경 (매우 밝음) |
| 1 | `#DBEAFE` | 배경 (밝음) |
| 2 | `#BFDBFE` | 보더, 구분선 |
| 3 | `#93C5FD` | 비활성 상태 |
| 4 | `#60A5FA` | 호버 (light variant) |
| 5 | `#3B82F6` | 보조 강조 |
| 6 | `#2563EB` | **메인 색상** (버튼, 링크) |
| 7 | `#1D4ED8` | 호버 상태 |
| 8 | `#1E40AF` | 액티브/프레스 |
| 9 | `#1E3A8A` | 가장 어두움 |

### 2.2 시맨틱 색상

| 용도 | 색상 | HEX | Mantine 색상 |
|------|------|-----|-------------|
| **성공** | 녹색 | `#10B981` | `green` |
| **경고** | 노랑 | `#F59E0B` | `yellow` |
| **에러** | 빨강 | `#EF4444` | `red` |
| **정보** | 파랑 | `#3B82F6` | `blue` |

### 2.3 Provider별 색상 (차트/뱃지용)

| Provider | 색상 | HEX |
|----------|------|-----|
| OpenAI | 녹색 | `#10A37F` |
| Anthropic | 주황 | `#D97706` |
| Google | 파랑 | `#4285F4` |
| xAI | 하늘색 | `#1DA1F2` |

---

## 3. 테마 설정

### 3.1 theme.ts

```typescript
import { createTheme, MantineColorsTuple, rem } from '@mantine/core';

// Primary 색상 (블루 계열)
const primary: MantineColorsTuple = [
  '#EFF6FF',  // 0
  '#DBEAFE',  // 1
  '#BFDBFE',  // 2
  '#93C5FD',  // 3
  '#60A5FA',  // 4
  '#3B82F6',  // 5
  '#2563EB',  // 6 - 메인
  '#1D4ED8',  // 7 - 호버
  '#1E40AF',  // 8
  '#1E3A8A',  // 9
];

// Provider 색상 (차트, 뱃지용)
const openai: MantineColorsTuple = [
  '#E6F7F2', '#C2EBE0', '#8DDCC4', '#4FCC9F', '#10A37F',
  '#0D9270', '#0A8161', '#087052', '#065F43', '#044E34',
];

const anthropic: MantineColorsTuple = [
  '#FEF3E2', '#FDE4C4', '#FBCF8E', '#F9B958', '#D97706',
  '#C36A05', '#AD5D04', '#975003', '#814302', '#6B3601',
];

const google: MantineColorsTuple = [
  '#E8F0FE', '#D2E3FC', '#A8C7FA', '#7CABF8', '#4285F4',
  '#3B78DB', '#346AC2', '#2D5CA9', '#264E90', '#1F4077',
];

export const theme = createTheme({
  // 색상 설정
  primaryColor: 'primary',
  colors: {
    primary,
    openai,
    anthropic,
    google,
  },
  primaryShade: 6,
  
  // 폰트 설정
  fontFamily: 'Pretendard, -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
  fontFamilyMonospace: 'JetBrains Mono, Fira Code, Consolas, monospace',
  
  headings: {
    fontFamily: 'Pretendard, -apple-system, BlinkMacSystemFont, sans-serif',
    fontWeight: '600',
  },
  
  // 기본 반경
  defaultRadius: 'md',
  
  // 간격
  spacing: {
    xs: rem(8),
    sm: rem(12),
    md: rem(16),
    lg: rem(24),
    xl: rem(32),
  },
  
  // 그림자
  shadows: {
    xs: '0 1px 2px rgba(0, 0, 0, 0.05)',
    sm: '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
    md: '0 4px 6px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)',
    xl: '0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04)',
  },
  
  // 컴포넌트 기본값
  components: {
    Button: {
      defaultProps: {
        radius: 'md',
      },
      styles: {
        root: {
          fontWeight: 500,
        },
      },
    },
    Card: {
      defaultProps: {
        radius: 'md',
        shadow: 'sm',
        withBorder: true,
      },
    },
    Paper: {
      defaultProps: {
        radius: 'md',
        shadow: 'sm',
      },
    },
    TextInput: {
      defaultProps: {
        radius: 'md',
      },
    },
    PasswordInput: {
      defaultProps: {
        radius: 'md',
      },
    },
    Select: {
      defaultProps: {
        radius: 'md',
      },
    },
    Modal: {
      defaultProps: {
        radius: 'md',
        centered: true,
      },
    },
    Notification: {
      defaultProps: {
        radius: 'md',
      },
    },
    Badge: {
      defaultProps: {
        radius: 'sm',
      },
    },
    Table: {
      defaultProps: {
        striped: true,
        highlightOnHover: true,
      },
    },
  },
});
```

### 3.2 layout.tsx (Next.js App Router)

```tsx
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { theme } from './theme';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <MantineProvider theme={theme} forceColorScheme="light">
          <Notifications position="top-right" />
          {children}
        </MantineProvider>
      </body>
    </html>
  );
}
```

---

## 4. 필요 패키지

```bash
npm install @mantine/core @mantine/hooks @mantine/form @mantine/notifications @mantine/charts @tabler/icons-react
```

| 패키지 | 용도 |
|--------|------|
| `@mantine/core` | 핵심 UI 컴포넌트 |
| `@mantine/hooks` | React Hooks (useDisclosure, useClipboard 등) |
| `@mantine/form` | 폼 상태 관리 및 유효성 검사 |
| `@mantine/notifications` | 토스트 알림 |
| `@mantine/charts` | 차트 (사용량 시각화) |
| `@tabler/icons-react` | 아이콘 라이브러리 |

---

## 5. 컴포넌트 사용 예시

### 5.1 잔액 카드

```tsx
import { Card, Text, Title, Group, ThemeIcon, Badge } from '@mantine/core';
import { IconWallet } from '@tabler/icons-react';

interface BalanceCardProps {
  balance: number;
}

export function BalanceCard({ balance }: BalanceCardProps) {
  const isLow = balance < 10;
  
  return (
    <Card>
      <Group justify="space-between" mb="md">
        <Group gap="xs">
          <ThemeIcon color="primary" size="lg" radius="md">
            <IconWallet size={20} />
          </ThemeIcon>
          <Text size="sm" c="dimmed">현재 잔액</Text>
        </Group>
        {isLow && (
          <Badge color="yellow" variant="light">
            잔액 부족
          </Badge>
        )}
      </Group>
      <Title order={2}>${balance.toFixed(2)}</Title>
    </Card>
  );
}
```

### 5.2 API Key 테이블

```tsx
import { Table, Badge, ActionIcon, Group, CopyButton, Tooltip } from '@mantine/core';
import { IconCopy, IconCheck, IconTrash } from '@tabler/icons-react';

interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  status: 'active' | 'revoked';
  createdAt: string;
}

interface ApiKeyTableProps {
  keys: ApiKey[];
  onDelete: (id: string) => void;
}

export function ApiKeyTable({ keys, onDelete }: ApiKeyTableProps) {
  return (
    <Table>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>이름</Table.Th>
          <Table.Th>Key</Table.Th>
          <Table.Th>상태</Table.Th>
          <Table.Th>생성일</Table.Th>
          <Table.Th>액션</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {keys.map((key) => (
          <Table.Tr key={key.id}>
            <Table.Td>{key.name}</Table.Td>
            <Table.Td>
              <Group gap="xs">
                <code>{key.prefix}...</code>
                <CopyButton value={key.prefix}>
                  {({ copied, copy }) => (
                    <Tooltip label={copied ? '복사됨' : '복사'}>
                      <ActionIcon 
                        color={copied ? 'teal' : 'gray'} 
                        variant="subtle"
                        onClick={copy}
                      >
                        {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
                      </ActionIcon>
                    </Tooltip>
                  )}
                </CopyButton>
              </Group>
            </Table.Td>
            <Table.Td>
              <Badge 
                color={key.status === 'active' ? 'green' : 'gray'}
                variant="light"
              >
                {key.status === 'active' ? '활성' : '비활성'}
              </Badge>
            </Table.Td>
            <Table.Td>{key.createdAt}</Table.Td>
            <Table.Td>
              <ActionIcon 
                color="red" 
                variant="subtle"
                onClick={() => onDelete(key.id)}
              >
                <IconTrash size={16} />
              </ActionIcon>
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
}
```

### 5.3 충전 금액 선택

```tsx
import { Button, Group, Stack, Text } from '@mantine/core';

const AMOUNTS = [10, 25, 50, 100];

interface TopUpButtonsProps {
  onSelect: (amount: number) => void;
  loading?: boolean;
}

export function TopUpButtons({ onSelect, loading }: TopUpButtonsProps) {
  return (
    <Stack>
      <Text size="sm" fw={500}>충전 금액 선택</Text>
      <Group>
        {AMOUNTS.map((amount) => (
          <Button
            key={amount}
            variant="outline"
            size="lg"
            onClick={() => onSelect(amount)}
            loading={loading}
          >
            ${amount}
          </Button>
        ))}
      </Group>
    </Stack>
  );
}
```

### 5.4 Provider 뱃지

```tsx
import { Badge } from '@mantine/core';

type Provider = 'openai' | 'anthropic' | 'google' | 'xai';

interface ProviderBadgeProps {
  provider: Provider;
}

const providerConfig: Record<Provider, { color: string; label: string }> = {
  openai: { color: 'openai', label: 'OpenAI' },
  anthropic: { color: 'anthropic', label: 'Anthropic' },
  google: { color: 'google', label: 'Google' },
  xai: { color: 'blue', label: 'xAI' },
};

export function ProviderBadge({ provider }: ProviderBadgeProps) {
  const config = providerConfig[provider];
  
  return (
    <Badge color={config.color} variant="light">
      {config.label}
    </Badge>
  );
}
```

### 5.5 로그인 폼

```tsx
import { TextInput, PasswordInput, Button, Stack, Paper, Title, Text, Anchor } from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconAt, IconLock } from '@tabler/icons-react';

interface LoginFormProps {
  onSubmit: (values: { email: string; password: string }) => void;
  loading?: boolean;
}

export function LoginForm({ onSubmit, loading }: LoginFormProps) {
  const form = useForm({
    initialValues: {
      email: '',
      password: '',
    },
    validate: {
      email: (value) => (/^\S+@\S+$/.test(value) ? null : '유효한 이메일을 입력하세요'),
      password: (value) => (value.length >= 8 ? null : '비밀번호는 8자 이상이어야 합니다'),
    },
  });

  return (
    <Paper p="xl" shadow="sm" withBorder>
      <Stack>
        <Title order={2} ta="center">로그인</Title>
        
        <form onSubmit={form.onSubmit(onSubmit)}>
          <Stack>
            <TextInput
              label="이메일"
              placeholder="you@example.com"
              leftSection={<IconAt size={16} />}
              {...form.getInputProps('email')}
            />
            
            <PasswordInput
              label="비밀번호"
              placeholder="비밀번호를 입력하세요"
              leftSection={<IconLock size={16} />}
              {...form.getInputProps('password')}
            />
            
            <Button type="submit" fullWidth loading={loading}>
              로그인
            </Button>
          </Stack>
        </form>
        
        <Text size="sm" ta="center" c="dimmed">
          계정이 없으신가요? <Anchor href="/signup">회원가입</Anchor>
        </Text>
      </Stack>
    </Paper>
  );
}
```

### 5.6 알림 사용

```tsx
import { notifications } from '@mantine/notifications';
import { IconCheck, IconX } from '@tabler/icons-react';

// 성공 알림
notifications.show({
  title: '충전 완료',
  message: '$50.00이 충전되었습니다.',
  color: 'green',
  icon: <IconCheck size={16} />,
});

// 에러 알림
notifications.show({
  title: '오류 발생',
  message: '결제 처리 중 문제가 발생했습니다.',
  color: 'red',
  icon: <IconX size={16} />,
});

// 경고 알림
notifications.show({
  title: '잔액 부족',
  message: '잔액이 $10 미만입니다. 충전을 권장합니다.',
  color: 'yellow',
});
```

---

## 6. 레이아웃 구조

### 6.1 대시보드 레이아웃

```tsx
import { AppShell, Burger, Group, NavLink, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { 
  IconDashboard, 
  IconKey, 
  IconReceipt, 
  IconCreditCard,
  IconBook 
} from '@tabler/icons-react';

const navItems = [
  { icon: IconDashboard, label: '대시보드', href: '/dashboard' },
  { icon: IconReceipt, label: '사용량', href: '/dashboard/usage' },
  { icon: IconKey, label: 'API Keys', href: '/dashboard/keys' },
  { icon: IconCreditCard, label: '충전', href: '/dashboard/billing' },
  { icon: IconBook, label: '시작 가이드', href: '/dashboard/guide' },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [opened, { toggle }] = useDisclosure();

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 250, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="md"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
            <Title order={4}>LLM Service</Title>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        {navItems.map((item) => (
          <NavLink
            key={item.href}
            href={item.href}
            label={item.label}
            leftSection={<item.icon size={20} />}
          />
        ))}
      </AppShell.Navbar>

      <AppShell.Main>
        {children}
      </AppShell.Main>
    </AppShell>
  );
}
```

---

## 7. 아이콘 가이드

Tabler Icons 사용 권장:

| 용도 | 아이콘 | import |
|------|--------|--------|
| 대시보드 | `IconDashboard` | `@tabler/icons-react` |
| API Key | `IconKey` | `@tabler/icons-react` |
| 사용량 | `IconReceipt` | `@tabler/icons-react` |
| 결제/충전 | `IconCreditCard` | `@tabler/icons-react` |
| 잔액 | `IconWallet` | `@tabler/icons-react` |
| 가이드 | `IconBook` | `@tabler/icons-react` |
| 복사 | `IconCopy` | `@tabler/icons-react` |
| 삭제 | `IconTrash` | `@tabler/icons-react` |
| 성공 | `IconCheck` | `@tabler/icons-react` |
| 에러 | `IconX` | `@tabler/icons-react` |
| 경고 | `IconAlertTriangle` | `@tabler/icons-react` |
| 로그아웃 | `IconLogout` | `@tabler/icons-react` |
| 설정 | `IconSettings` | `@tabler/icons-react` |

---

## 8. 폰트 설정

### 8.1 Pretendard 폰트 추가

```tsx
// app/layout.tsx
import localFont from 'next/font/local';

const pretendard = localFont({
  src: [
    {
      path: '../public/fonts/Pretendard-Regular.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../public/fonts/Pretendard-Medium.woff2',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../public/fonts/Pretendard-SemiBold.woff2',
      weight: '600',
      style: 'normal',
    },
    {
      path: '../public/fonts/Pretendard-Bold.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-pretendard',
});

// className에 적용
<body className={pretendard.variable}>
```

### 8.2 또는 CDN 사용

```html
<!-- app/layout.tsx의 head에 추가 -->
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"
/>
```

---

## 9. 반응형 브레이크포인트

Mantine 기본 브레이크포인트:

| 이름 | 값 | 용도 |
|------|-----|------|
| `xs` | 576px | 모바일 |
| `sm` | 768px | 태블릿 |
| `md` | 992px | 작은 데스크톱 |
| `lg` | 1200px | 데스크톱 |
| `xl` | 1400px | 큰 데스크톱 |

```tsx
// 반응형 사용 예시
<SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }}>
  <Card>...</Card>
  <Card>...</Card>
  <Card>...</Card>
  <Card>...</Card>
</SimpleGrid>
```

---

## 10. 참고 자료

- [Mantine 공식 문서](https://mantine.dev/)
- [Mantine UI 컴포넌트](https://mantine.dev/core/button/)
- [Tabler Icons](https://tabler.io/icons)
- [Pretendard 폰트](https://github.com/orioncactus/pretendard)
