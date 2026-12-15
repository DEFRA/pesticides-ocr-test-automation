import 'dotenv/config'
import convict from 'convict'

/**
 * Centralised configuration for the test automation project.
 *
 * Values are sourced from environment variables, which are populated either:
 * - Locally, from a `.env` file at the repo root (gitignored, never committed).
 * - In the CDP AWS pipeline, from CDP Secrets Manager values wired in via
 *   the `cdp-app-config` environment file for this service
 *   (see services/pesticides-ocr-test-automation/<env>/pesticides-ocr-test-automation.env).
 *
 * Credentials are never hardcoded here or anywhere else in the codebase.
 */
const config = convict({
  ssoUsername: {
    doc: 'Username (org email) used to sign in via Microsoft SSO',
    format: String,
    default: '',
    env: 'SSO_USERNAME',
    sensitive: true
  },
  ssoPassword: {
    doc: 'Password used to sign in via Microsoft SSO',
    format: String,
    default: '',
    env: 'SSO_PASSWORD',
    sensitive: true
  }
})

config.validate({ allowed: 'strict' })

export { config }
