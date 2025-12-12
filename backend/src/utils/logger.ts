import winston from 'winston';

// Define log levels
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Define log colors
const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'blue',
};

winston.addColors(colors);

// Define log format
const format = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.colorize({ all: true }),
  winston.format.printf(
    (info) => `${info.timestamp} ${info.level}: ${info.message}`
  )
);

// Define transports
const transports = [
  new winston.transports.Console(),
  new winston.transports.File({
    filename: 'logs/error.log',
    level: 'error',
  }),
  new winston.transports.File({ filename: 'logs/all.log' }),
];

// Create the logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  levels,
  format,
  transports,
});

/**
 * Log an error with full details
 */
export function logError(
  message: string,
  error: Error,
  requestDetails?: {
    method?: string;
    path?: string;
    params?: any;
    query?: any;
    body?: any;
  }
): void {
  const errorLog = {
    message,
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack,
    },
    timestamp: new Date().toISOString(),
    requestDetails: requestDetails || {},
  };

  logger.error(JSON.stringify(errorLog, null, 2));
}

/**
 * Log cache hit/miss for monitoring
 */
export function logCacheEvent(event: 'hit' | 'miss', key: string): void {
  logger.debug(`Cache ${event}: ${key}`);
}

/**
 * Log external API call
 */
export function logAPICall(
  service: string,
  endpoint: string,
  success: boolean,
  duration?: number
): void {
  const message = `API Call - ${service} ${endpoint} - ${success ? 'SUCCESS' : 'FAILED'}${
    duration ? ` (${duration}ms)` : ''
  }`;
  
  if (success) {
    logger.info(message);
  } else {
    logger.warn(message);
  }
}

export default logger;
