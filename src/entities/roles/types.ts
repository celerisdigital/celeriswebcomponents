import type { PasswordPolicy } from '../password-policy/types'

export interface RoleConfig {
  fields: {
    address?: boolean
    phone?: boolean
    bankAccount?: boolean
    attachments?: boolean
  }
  needBeAnalysed?: boolean
  canBePJ?: boolean
  needPutInPlace?: boolean
  maxParentLevel?: number | null
}

export interface RoleParent {
  id: number
  roleId: string
  parentId: string
  level: number
}

export interface RoleFull {
  id: string
  name: string
  level: number
  organizationId?: number | null
  config: RoleConfig
  passwordPolicy?: PasswordPolicy
  parents: RoleParent[]
}
