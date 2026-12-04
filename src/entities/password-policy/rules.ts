import type { PasswordPolicy, PasswordRule } from './types'

const RULE_ORDER: PasswordRule[] = ['minLength', 'requireMixedCase', 'requireNumber', 'requireSpecial', 'blockSequences']

function isDigit(char: string) {
  return char >= '0' && char <= '9'
}

// Letra é o que muda entre maiúscula e minúscula: cobre as acentuadas sem regex Unicode
function isLetter(char: string) {
  return char.toLowerCase() !== char.toUpperCase()
}

function sequenceKind(char: string) {
  if (isDigit(char)) return 'digit'
  if (char >= 'a' && char <= 'z') return 'letter'

  return null
}

function hasSequenceOrRepetition(password: string) {
  const chars = [...password.toLowerCase()]

  for (let index = 0; index + 2 < chars.length; index++) {
    const [first, second, third] = chars.slice(index, index + 3)
    if (first === second && second === third) return true

    const kind = sequenceKind(first)
    if (!kind || sequenceKind(second) !== kind || sequenceKind(third) !== kind) continue

    const step = second.charCodeAt(0) - first.charCodeAt(0)
    if (Math.abs(step) === 1 && third.charCodeAt(0) - second.charCodeAt(0) === step) return true
  }

  return false
}

function isRuleMet(rule: PasswordRule, password: string, policy: PasswordPolicy) {
  const chars = [...password]

  switch (rule) {
    case 'minLength':
      return password.length >= (policy.minLength ?? 0)
    case 'requireMixedCase':
      return chars.some((char) => char !== char.toLowerCase()) && chars.some((char) => char !== char.toUpperCase())
    case 'requireNumber':
      return chars.some(isDigit)
    case 'requireSpecial':
      return chars.some((char) => !isLetter(char) && !isDigit(char))
    case 'blockSequences':
      return !hasSequenceOrRepetition(password)
  }
}

export function getEnabledPasswordRules(policy?: PasswordPolicy | null): PasswordRule[] {
  if (!policy) return []

  return RULE_ORDER.filter((rule) => (rule === 'minLength' ? policy.minLength != null : policy[rule]))
}

export function checkPassword(password: string, policy?: PasswordPolicy | null): PasswordRule[] {
  if (!policy) return []

  return getEnabledPasswordRules(policy).filter((rule) => !isRuleMet(rule, password, policy))
}

export function getPasswordRuleLabel(rule: PasswordRule, policy: PasswordPolicy) {
  switch (rule) {
    case 'minLength':
      return `Mínimo de ${policy.minLength} caracteres`
    case 'requireMixedCase':
      return 'Letras maiúsculas e minúsculas'
    case 'requireNumber':
      return 'Ao menos um número'
    case 'requireSpecial':
      return 'Ao menos um caractere especial'
    case 'blockSequences':
      return 'Sem sequências (123, abc) nem repetições (aaa)'
  }
}

export function getPasswordPolicyError(password: string, policy?: PasswordPolicy | null) {
  if (!policy) return null

  const violations = checkPassword(password, policy)
  if (violations.length === 0) return null

  const descriptions = violations.map((rule) => {
    const label = getPasswordRuleLabel(rule, policy)

    return label.charAt(0).toLowerCase() + label.slice(1)
  })

  return `A senha não atende às regras do perfil: ${descriptions.join('; ')}.`
}
