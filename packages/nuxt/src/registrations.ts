import { componentNames } from '@heroui-vue/vue/components'

export interface ComponentRegistration {
  name: string
  export: string
  filePath: '@heroui-vue/vue'
}

export function componentRegistrations(prefix: string): ComponentRegistration[] {
  return componentNames.map(name => ({ name: `${prefix}${name}`, export: name, filePath: '@heroui-vue/vue' as const }))
}
