export type QuotaMode = 'soft' | 'hard'

export interface QuotaEvaluationParams {
  current: number
  amount: number
  limit: number | null
  mode: QuotaMode
}

export interface QuotaEvaluationResult {
  isAllowed: boolean
  remaining: number
  overage: number
}

export class QuotaPolicy {

  evaluate(params: QuotaEvaluationParams): QuotaEvaluationResult {

    const { current, amount, limit, mode } = params

    if (limit === null) {
      return {
        isAllowed: true,
        remaining: Infinity,
        overage: 0
      }
    }

    const projected = current + amount
    const remainingBelowLimit = limit - current

    const overage = projected > limit
      ? projected - limit
      : 0

    if (mode === 'soft') {
      return {
        isAllowed: true,
        remaining: Math.max(remainingBelowLimit, 0),
        overage
      }
    }

    if (mode === 'hard') {
      return {
        isAllowed: projected <= limit,
        remaining: Math.max(remainingBelowLimit, 0),
        overage
      }
    }

    return {
      isAllowed: false,
      remaining: 0,
      overage
    }
  }
}
