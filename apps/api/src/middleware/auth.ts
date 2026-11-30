import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";

export interface AdminPayload {
  id: number;
  email: string;
  nombre: string;
  rol: "PRO" | "GENERAL" | "RECARGAS";
}

export interface AuthRequest extends Request {
  admin?: AdminPayload;
}

export function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    res.status(401).json({ error: "No autenticado" });
    return;
  }
  try {
    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET!
    ) as AdminPayload;
    req.admin = payload;
    next();
  } catch {
    res.status(401).json({ error: "Token inválido o expirado" });
  }
}

export function requirePro(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  if (req.admin?.rol !== "PRO") {
    res.status(403).json({ error: "Acceso restringido a admin PRO" });
    return;
  }
  next();
}

// Autorización por lista de roles. A diferencia del resto del panel (donde
// la restricción por rol vive solo en el frontend, ver hueco 2 en
// docs/ARCHITECTURE.md), el módulo de recargas la valida aquí porque maneja
// credenciales de clientes.
export function requireRol(...roles: AdminPayload["rol"][]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.admin || !roles.includes(req.admin.rol)) {
      res.status(403).json({ error: "No tienes acceso a esta sección" });
      return;
    }
    next();
  };
}
