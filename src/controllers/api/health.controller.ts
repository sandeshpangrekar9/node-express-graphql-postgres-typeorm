import type { RequestHandler } from 'express';

export const getHealth: RequestHandler = (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running successfully.',
    timestamp: new Date().toISOString(),
  });
};