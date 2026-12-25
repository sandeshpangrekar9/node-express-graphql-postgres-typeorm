// ----- Success Messages ----- //

export const SUCCESS_MESSAGES = {
  CREATED: 'Record created successfully.',
  UPDATED: 'Record updated successfully.',
  DELETED: 'Record deleted successfully.',
  RETRIEVED: 'Record retrieved successfully.',
  LIST_RETRIEVED: 'Records retrieved successfully.',
  NO_RECORDS_FOUND: 'No records found.',
  LOGIN: 'Login successful.',
  LOGOUT: 'Logout successful.',
  REGISTERED: 'Registration successful.',
  PASSWORD_CHANGED: 'Password changed successfully.',
  PASSWORD_RESET: 'Password reset successfully.',
  STATUS_UPDATED: 'Status updated successfully.',
  RESTORED: 'Record restored successfully.',
} as const;

// ----- Error Messages ----- //

export const ERROR_MESSAGES = {
  VALIDATION_FAILED: 'Validation failed.',
  UNAUTHENTICATED: 'Unauthenticated.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  NOT_FOUND: 'Requested resource not found.',
  CONFLICT: 'Resource already exists.',
  TOO_MANY_REQUESTS: 'Too many requests. Please try again later.',
  INTERNAL_SERVER_ERROR: 'Internal server error.',
  DATABASE_ERROR: 'Database operation failed.',
} as const;