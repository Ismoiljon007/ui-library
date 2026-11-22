import type { NuxtModule } from '@nuxt/schema'
import { addComponent, addPlugin, createResolver, defineNuxtModule } from '@nuxt/kit'
import { componentRegistrations } from './registrations'

export interface ModuleOptions {
  prefix: string
  css: boolean
  locale: string
}

declare module '@nuxt/schema' {
  interface PublicRuntimeConfig {
    heroui: { locale: string }
  }
}

const module: NuxtModule<ModuleOptions> = defineNuxtModule<ModuleOptions>({
  meta: {
    name: '@ismoiljon007/nuxt',
    configKey: 'heroui',
    compatibility: { nuxt: '>=3.13' },
  },
  defaults: { prefix: '', css: true, locale: 'en-US' },
  setup(options, nuxt) {
    const resolver = createResolver(import.meta.url)

    for (const registration of componentRegistrations(options.prefix)) {
      addComponent(registration)
    }

    if (options.css) {
      nuxt.options.css.push('@ismoiljon007/styles/css')
    }

    nuxt.options.build.transpile.push('@ismoiljon007/vue')

    nuxt.options.runtimeConfig.public.heroui = { locale: options.locale }

    addPlugin(resolver.resolve('./runtime/plugin'))
  },
})

export default module
