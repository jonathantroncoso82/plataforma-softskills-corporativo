import { Request, Response, NextFunction } from 'express';

export function validateBody(requiredFields: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const missing: string[] = [];
    for (const field of requiredFields) {
      if (req.body[field] === undefined || req.body[field] === null || req.body[field] === '') {
        missing.push(field);
      }
    }
    if (missing.length > 0) {
      return res.status(400).json({
        error: 'Campos obrigatórios ausentes',
        fields: missing,
      });
    }
    next();
  };
}

export function validateUUID(param: string = 'id') {
  return (req: Request, res: Response, next: NextFunction) => {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const value = req.params[param];
    if (!value || !uuidRegex.test(value)) {
      return res.status(400).json({ error: `Parâmetro '${param}' deve ser um UUID válido` });
    }
    next();
  };
}
