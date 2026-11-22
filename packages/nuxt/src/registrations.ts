import { componentNames } from '@ismoiljon007/vue/components'

export interface ComponentRegistration {
  name: string
  export: string
  filePath: '@ismoiljon007/vue'
}

export function componentRegistrations(prefix: string): ComponentRegistration[] {
  return componentNames.map(name => ({ name: `${prefix}${name}`, export: name, filePath: '@ismoiljon007/vue' as const }))
}
