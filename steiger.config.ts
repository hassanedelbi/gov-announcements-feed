import fsd from '@feature-sliced/steiger-plugin'
import { defineConfig } from 'steiger'

export default defineConfig([
  ...fsd.configs.recommended,
  {
    // During incremental build a slice can temporarily have no consumer (e.g. an
    // entity that lands before its page). Keep this visible without failing the gate.
    rules: {
      'fsd/insignificant-slice': 'warn',
    },
  },
])
