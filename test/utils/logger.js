import winston from 'winston'

/**
 * Shared Winston logger for the test automation project.
 *
 * Use this instead of `console.log` so output is consistently formatted and
 * timestamped in both local runs and CDP/CI pipeline logs.
 *
 * IMPORTANT: Never log secret values (passwords, tokens, etc.) — only log
 * that an action happened (e.g. "SSO password fetched from config"), never
 * the value itself. This is a security requirement, not just a style choice.
 */
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.printf(
      ({ timestamp, level, message }) =>
        `${timestamp} [${level.toUpperCase()}] ${message}`
    )
  ),
  transports: [new winston.transports.Console()]
})

export { logger }
