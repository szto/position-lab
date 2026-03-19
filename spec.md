# Entry Price Calculator — 상세 스펙
 
## Project Overview
 
**Entry Price Calculator**: A margin trading position calculator for crypto futures. Users input entry price, stop-loss price, seed capital, and a multiplier — the app auto-calculates take-profit targets, leverage, position size, fees, and risk/reward ratio. Supports split-entry strategies (DCA) across 1:1–1:10 ratios with per-split capital/quantity allocation, and provides a compound profit/loss simulation table to visualize capital trajectory over repeated trades.
 
**Stack:** Next.js 15 (App Router), TypeScript, Supabase (auth + DB), Tailwind CSS, Playwright (E2E)
**Architecture:** Server Components by default. Client Components only for interactivity. API routes for webhooks and server actions for mutations.
 
---
 
## 1. 사용자 입력값 (Inputs)
 
| 필드명 | 변수명 | 타입 | 예시값 | 설명 |
|--------|--------|------|--------|------|
| 진입가 | `entryPrice` | `number` | 74,657 | 포지션 진입 가격 |
| 손절가 | `stopLossPrice` | `number` | 75,998.9 | 손절 가격 (진입가보다 높으면 숏, 낮으면 롱) |
| 시드 | `seedCapital` | `number` | 833,989 | 투입 자본금 |
| 배수 | `multiplier` | `number` | 3 | 진입 배수 (E8 셀) |
| 복리 수익률 | `compoundRate` | `number` | 0.02 | 1회 거래당 수익률 (기본 2%) |
| 복리 손익비 | `compoundRR` | `number` | 1.5 | 익절 시 수익 배수 (손절 대비) |
| 시뮬레이션 횟수 | `maxRounds` | `number` | 33 | 복리 시뮬레이션 최대 회차 |
 
### 포지션 방향 자동 감지
 
```
if (entryPrice < stopLossPrice) → SHORT
if (entryPrice > stopLossPrice) → LONG
```
 
---
 
## 2. 핵심 계산 로직 (Core Formulas)
 
### 2-1. 기본 지표
 
| 지표 | 수식 | 엑셀 원본 | 설명 |
|------|------|-----------|------|
| **손익률 (%)** | `pnlPercent = (entryPrice - stopLossPrice) × 100 / entryPrice` | `C5` | 숏이면 음수 |
| **레버리지** | `leverage = 100 / pnlPercent` | `C9` | 손익률 기반 자동 레버리지 |
| **진입배율** | `entryLeverage = leverage / 20` | `C6` | 레버리지의 1/20 |
| **진입수량** | `entryQty = abs(leverage × multiplier)` | `C7` | 절대값 처리 |
| **수수료** | `fee = abs(entryQty × 0.001)` | `C8` | 수량의 0.1% |
| **배율** | `totalLeverage = leverage × multiplier` | 계산값 | E8(배수) 적용된 실질 레버리지 |
| **비율(%)** | `feePercent = fee × 100 / multiplier` | `C10` | 배수 대비 수수료 비율 |
 
### 2-2. 손익비 & 목표가
 
| 지표 | 수식 | 엑셀 원본 |
|------|------|-----------|
| **손익비** | `riskReward = ((fee + multiplier) × 1.1 + fee) / multiplier` | `C11` |
| **익절가** | `takeProfitPrice = entryPrice + (entryPrice - stopLossPrice) × 1.5` | `C4` |
| **목표가** | `targetPrice = entryPrice + (entryPrice - stopLossPrice) × riskReward` | `C12` |
 
---
 
## 3. 분할매수 포지션 테이블 (Split Entry)
 
### 3-1. 손절 레벨 (1:1 ~ 1:10)
 
N = 1, 2, 3, ..., 10 에 대해:
 
```
splitStopLoss[N] = entryPrice + (entryPrice - stopLossPrice) × N
```
 
| 비율 | 수식 예시 (진입가=74657, 손절가=75998.9) | 결과 |
|------|------------------------------------------|------|
| 1:1 | 74657 + (74657 - 75998.9) × 1 | 73,315.1 |
| 1:2 | 74657 + (74657 - 75998.9) × 2 | 71,973.2 |
| ... | ... | ... |
| 1:10 | 74657 + (74657 - 75998.9) × 10 | 61,238.0 |
 
### 3-2. 자금 배분 (Split Allocation)
 
| 분할 전략 | 비율 | 배분 금액 수식 | 수량 수식 |
|-----------|------|---------------|-----------|
| 1% | 0.01 | `seedCapital × 0.01` | `allocation × leverage` |
| 2% | 0.02 | `seedCapital × 0.02` | `allocation × leverage` |
| 5% | 0.05 | `seedCapital × 0.05` | `allocation × leverage` |
| 20% | 0.20 | `seedCapital × 0.20` | `allocation × leverage` |
| 3분할 | 1/3 | `seedCapital / 3` | `allocation × leverage` |
 
```typescript
// 배분 금액
splitAmount = seedCapital × splitRatio
 
// 해당 분할의 수량
splitQty = splitAmount × leverage
```
 
---
 
## 4. 복리 시뮬레이션 (Compound Simulation)
 
### 4-1. 익절 시나리오 (Profit Compounding)
 
```
round[0] = seedCapital                          // 첫 시드
round[n] = round[n-1] + (round[n-1] × compoundRate) × compoundRR
         = round[n-1] × (1 + compoundRate × compoundRR)
         = round[n-1] × 1.03                    // 기본값 기준
```
 
최대 33회까지 반복.
 
### 4-2. 손절 시나리오 (Loss Compounding)
 
```
round[0] = seedCapital                          // 첫 시드
round[n] = round[n-1] × (1 - compoundRate)
         = round[n-1] × 0.98                    // 기본값 기준
```
 
최대 10회까지 반복.
 
### 4-3. 시뮬레이션 결과 예시
 
| 회차 | 익절 후 자본 | 손절 후 자본 |
|------|-------------|-------------|
| 0 (시작) | 833,989 | 833,989 |
| 1 | 859,009 | 817,309 |
| 2 | 884,779 | 800,963 |
| 3 | 911,322 | 784,944 |
| ... | ... | ... |
| 10 | 1,120,811 | 681,430 |
 
---
 
## 5. 데이터 모델 (Supabase Schema)
 
### 5-1. 테이블: `calculations`
 
거래 계산 기록 저장 (선택적 — 히스토리 기능 시).
 
```sql
CREATE TABLE calculations (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES auth.users(id) NOT NULL,
 
  -- 입력값
  entry_price       NUMERIC NOT NULL,
  stop_loss_price   NUMERIC NOT NULL,
  seed_capital      NUMERIC NOT NULL,
  multiplier        NUMERIC NOT NULL DEFAULT 3,
  compound_rate     NUMERIC NOT NULL DEFAULT 0.02,
  compound_rr       NUMERIC NOT NULL DEFAULT 1.5,
  direction         TEXT NOT NULL CHECK (direction IN ('LONG', 'SHORT')),
 
  -- 계산 결과 (스냅샷)
  pnl_percent       NUMERIC,
  leverage          NUMERIC,
  take_profit_price NUMERIC,
  target_price      NUMERIC,
  risk_reward       NUMERIC,
  entry_qty         NUMERIC,
  fee               NUMERIC,
 
  -- 메타
  memo              TEXT,
  created_at        TIMESTAMPTZ DEFAULT now(),
  updated_at        TIMESTAMPTZ DEFAULT now()
);
 
-- RLS
ALTER TABLE calculations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can CRUD own calculations"
  ON calculations FOR ALL
  USING (auth.uid() = user_id);
```
 
### 5-2. 테이블: `split_presets`
 
자주 쓰는 분할 전략 프리셋 저장.
 
```sql
CREATE TABLE split_presets (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES auth.users(id) NOT NULL,
  name        TEXT NOT NULL,                          -- e.g. "보수적 3분할"
  ratios      NUMERIC[] NOT NULL,                     -- e.g. {0.01, 0.02, 0.05, 0.2, 0.333}
  created_at  TIMESTAMPTZ DEFAULT now()
);
```
 
---
 
## 6. 페이지 & 컴포넌트 구조
 
```
app/
├── (auth)/
│   ├── login/page.tsx
│   └── signup/page.tsx
├── (dashboard)/
│   ├── layout.tsx                    ← 사이드바 + 헤더
│   ├── calculator/
│   │   └── page.tsx                  ← 메인 계산기 (Client Component)
│   ├── history/
│   │   └── page.tsx                  ← 저장된 계산 기록
│   └── settings/
│       └── page.tsx                  ← 기본값 설정 (수수료율, 복리 파라미터 등)
└── api/
    └── calculations/
        └── route.ts                  ← CRUD API (Server Actions 대안)
```
 
### 주요 Client Components
 
| 컴포넌트 | 역할 |
|----------|------|
| `<CalculatorForm />` | 진입가, 손절가, 시드, 배수 입력 폼. 실시간 계산 |
| `<ResultPanel />` | 익절가, 손익비, 레버리지 등 핵심 지표 표시 |
| `<SplitTable />` | 분할매수 1:1~1:10 손절 레벨 + 자금/수량 배분 표 |
| `<CompoundChart />` | 복리 시뮬레이션 차트 (익절/손절 곡선) |
| `<CompoundTable />` | 회차별 자본 변화 테이블 |
| `<DirectionBadge />` | LONG/SHORT 자동 표시 배지 |
 
---
 
## 7. 핵심 비즈니스 로직 (TypeScript)
 
```typescript
// lib/calculator.ts
 
interface CalcInput {
  entryPrice: number;
  stopLossPrice: number;
  seedCapital: number;
  multiplier: number;       // default: 3
  compoundRate: number;     // default: 0.02
  compoundRR: number;       // default: 1.5
  feeRate: number;          // default: 0.001
  maxProfitRounds: number;  // default: 33
  maxLossRounds: number;    // default: 10
}
 
interface CalcResult {
  direction: 'LONG' | 'SHORT';
  pnlPercent: number;
  leverage: number;
  entryLeverage: number;
  entryQty: number;
  fee: number;
  feePercent: number;
  takeProfitPrice: number;
  riskReward: number;
  targetPrice: number;
  splitStopLevels: { ratio: number; price: number }[];
  splitAllocations: {
    label: string;
    ratio: number;
    amount: number;
    qty: number;
  }[];
  compoundProfit: { round: number; capital: number }[];
  compoundLoss: { round: number; capital: number }[];
}
 
function calculate(input: CalcInput): CalcResult {
  const { entryPrice, stopLossPrice, seedCapital, multiplier,
          compoundRate, compoundRR, feeRate, maxProfitRounds, maxLossRounds } = input;
 
  const direction = entryPrice < stopLossPrice ? 'SHORT' : 'LONG';
  const diff = entryPrice - stopLossPrice;
 
  // 기본 지표
  const pnlPercent = diff * 100 / entryPrice;
  const leverage = 100 / pnlPercent;
  const entryLeverage = leverage / 20;
  const entryQty = Math.abs(leverage * multiplier);
  const fee = Math.abs(entryQty * feeRate);
  const feePercent = fee * 100 / multiplier;
 
  // 손익비 & 가격
  const riskReward = ((fee + multiplier) * 1.1 + fee) / multiplier;
  const takeProfitPrice = entryPrice + diff * 1.5;
  const targetPrice = entryPrice + diff * riskReward;
 
  // 분할 손절 레벨 (1:1 ~ 1:10)
  const splitStopLevels = Array.from({ length: 10 }, (_, i) => ({
    ratio: i + 1,
    price: entryPrice + diff * (i + 1),
  }));
 
  // 분할 자금 배분
  const splitRatios = [
    { label: '1%', ratio: 0.01 },
    { label: '2%', ratio: 0.02 },
    { label: '5%', ratio: 0.05 },
    { label: '20%', ratio: 0.2 },
    { label: '3분할', ratio: 1 / 3 },
  ];
  const splitAllocations = splitRatios.map(s => ({
    ...s,
    amount: seedCapital * s.ratio,
    qty: seedCapital * s.ratio * leverage,
  }));
 
  // 복리 시뮬레이션
  const profitMultiplier = 1 + compoundRate * compoundRR;
  const lossMultiplier = 1 - compoundRate;
 
  const compoundProfit = [{ round: 0, capital: seedCapital }];
  for (let i = 1; i <= maxProfitRounds; i++) {
    compoundProfit.push({
      round: i,
      capital: compoundProfit[i - 1].capital * profitMultiplier,
    });
  }
 
  const compoundLoss = [{ round: 0, capital: seedCapital }];
  for (let i = 1; i <= maxLossRounds; i++) {
    compoundLoss.push({
      round: i,
      capital: compoundLoss[i - 1].capital * lossMultiplier,
    });
  }
 
  return {
    direction, pnlPercent, leverage, entryLeverage, entryQty,
    fee, feePercent, takeProfitPrice, riskReward, targetPrice,
    splitStopLevels, splitAllocations, compoundProfit, compoundLoss,
  };
}
```
 
---
 
## 8. UI 레이아웃 (와이어프레임)
 
```
┌─────────────────────────────────────────────────────┐
│  Header: Entry Price Calculator       [Login/User]  │
├─────────┬───────────────────────────────────────────┤
│         │  ┌─ Input Form ────────────────────────┐  │
│  Side   │  │ 진입가 [________]  손절가 [________]│  │
│  bar    │  │ 시드   [________]  배수   [________] │  │
│         │  │ [SHORT ▼]           [계산하기]       │  │
│ • 계산기│  └─────────────────────────────────────┘  │
│ • 기록  │                                           │
│ • 설정  │  ┌─ Result Cards ──────────────────────┐  │
│         │  │ 익절가    │ 손익비  │ 레버리지 │ 수수료│  │
│         │  │ 72,644    │ 1.22   │ -55.6x  │ 0.17 │  │
│         │  └─────────────────────────────────────┘  │
│         │                                           │
│         │  ┌─ Split Entry Table ─────────────────┐  │
│         │  │ 비율 │ 1:1    │ 1:2    │ ... │ 1:10 │  │
│         │  │ 손절 │ 73,315 │ 71,973 │ ... │61,238│  │
│         │  │ 배분 │ 1%     │ 2%     │ ... │ 3분할│  │
│         │  │ 금액 │ 8,340  │ 16,680 │ ... │277,996│ │
│         │  │ 수량 │463,992 │927,984 │ ... │ ...  │  │
│         │  └─────────────────────────────────────┘  │
│         │                                           │
│         │  ┌─ Compound Simulation ───────────────┐  │
│         │  │  [Chart: 익절곡선 ↗ / 손절곡선 ↘]   │  │
│         │  │  Table: 회차 | 익절 자본 | 손절 자본  │  │
│         │  └─────────────────────────────────────┘  │
└─────────┴───────────────────────────────────────────┘
```
 
---
 
## 9. 검증 로직 (Validation)
 
```typescript
// 입력값 유효성 검사
const validationRules = {
  entryPrice:    { required: true, min: 0, type: 'number' },
  stopLossPrice: { required: true, min: 0, type: 'number' },
  seedCapital:   { required: true, min: 1, type: 'number' },
  multiplier:    { required: true, min: 0.1, type: 'number' },
  compoundRate:  { required: true, min: 0.001, max: 1, type: 'number' },
  compoundRR:    { required: true, min: 0.1, max: 10, type: 'number' },
};
 
// 진입가 ≠ 손절가 (division by zero 방지)
// entryPrice !== stopLossPrice
```
 
---
 
## 10. 추가 고려사항
 
### 실시간 계산
- 모든 계산은 클라이언트에서 실시간으로 수행 (입력 변경 시 즉시 반영)
- `useMemo` / `useCallback`으로 불필요한 재계산 방지
- DB 저장은 "저장" 버튼 클릭 시에만 수행
 
### 숫자 포맷팅
- 가격: 소수점 1자리 (`toFixed(1)`)
- 자본금: 천 단위 콤마 (`Intl.NumberFormat`)
- 퍼센트: 소수점 2자리 (`toFixed(2)`)
- 수량: 소수점 6자리
 
### 반응형 디자인
- 모바일에서는 Input → Results → Split → Simulation 세로 스택
- 데스크탑에서는 사이드바 + 메인 2컬럼 레이아웃
 
### 향후 확장
- 실시간 가격 연동 (거래소 API / WebSocket)
- 멀티 포지션 관리 (여러 계산 동시 비교)
- 알림 기능 (목표가 도달 시 push notification)
- 거래 일지 연동 (실제 거래 결과 기록 및 분석)