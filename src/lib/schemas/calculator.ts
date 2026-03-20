import { z } from 'zod'

export const calculatorSchema = z
  .object({
    entryPrice: z.number().positive('Entry price must be positive'),
    stopLossPrice: z.number().positive('Stop-loss price must be positive'),
    seedCapital: z.number().min(1, 'Seed capital must be at least 1'),
    riskAmount: z.number().positive('Risk amount must be positive'),
    compoundRate: z
      .number()
      .min(0.001, 'Compound rate must be at least 0.001')
      .max(1, 'Compound rate must be at most 1'),
    compoundRR: z
      .number()
      .min(0.1, 'Compound R:R must be at least 0.1')
      .max(10, 'Compound R:R must be at most 10'),
  })
  .refine((data) => data.entryPrice !== data.stopLossPrice, {
    message: 'Entry price and stop-loss price must differ',
    path: ['stopLossPrice'],
  })
