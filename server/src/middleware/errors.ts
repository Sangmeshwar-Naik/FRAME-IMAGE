import type { Request, Response, NextFunction } from 'express';
export function notFound(_req: Request, res: Response) {
  res.status(404).json({ message: 'Route not found.' });
}
export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  if (err?.code === 11000) return res.status(409).json({ message: 'That record already exists.' });
  if (err?.name === 'ValidationError') return res.status(400).json({ message: 'Invalid data.', details: err.message });
  if (err?.name === 'MulterError') return res.status(400).json({ message: err.message });
  const status = Number(err?.status) || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status >= 500 ? 'Something went wrong.' : err.message });
}
