export interface PasswordPolicy {
  minLength: number | null
  requireMixedCase: boolean
  requireNumber: boolean
  requireSpecial: boolean
  blockSequences: boolean
}

export type PasswordRule = keyof PasswordPolicy
