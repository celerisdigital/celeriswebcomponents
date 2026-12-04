import { LuCheck, LuCircle, LuX } from 'react-icons/lu'
import { cn } from '../../lib/cn'
import { checkPassword, getEnabledPasswordRules, getPasswordRuleLabel } from './rules'
import type { PasswordPolicy } from './types'

export interface PasswordRulesChecklistProps {
  policy?: PasswordPolicy | null
  password: string
  showErrors?: boolean
}

export function PasswordRulesChecklist({ policy, password, showErrors = false }: PasswordRulesChecklistProps) {
  const rules = getEnabledPasswordRules(policy)
  if (!policy || rules.length === 0) return null

  const violations = checkPassword(password, policy)

  return (
    <ul className="flex flex-col gap-1">
      {rules.map((rule) => {
        const isMet = password !== '' && !violations.includes(rule)
        const isFailed = showErrors && !isMet
        const Icon = isMet ? LuCheck : isFailed ? LuX : LuCircle

        return (
          <li
            key={rule}
            className={cn(
              'flex items-center gap-1.5 text-xs',
              isMet ? 'text-green-600' : isFailed ? 'text-red-500' : 'text-gray-400',
            )}
          >
            <Icon size={12} className="shrink-0" />
            {getPasswordRuleLabel(rule, policy)}
          </li>
        )
      })}
    </ul>
  )
}
