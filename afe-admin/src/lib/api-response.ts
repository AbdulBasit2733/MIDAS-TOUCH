import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { buildCorsHeaders } from "@/lib/cors";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors?: string[];
  public readonly errorField?: string;

  constructor(
    statusCode: number,
    message: string,
    errors?: string[],
    errorField?: string
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.errors = errors;
    this.errorField = errorField;
  }
}

export class ValidationError extends AppError {
  constructor(message: string, errors?: string[]) {
    super(400, message, errors);
    this.name = "ValidationError";
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Unauthorized") {
    super(401, message);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Forbidden") {
    super(403, message);
    this.name = "ForbiddenError";
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource not found") {
    super(404, message);
    this.name = "NotFoundError";
  }
}

export class ConflictError extends AppError {
  constructor(message: string, errorField?: string) {
    super(409, message, undefined, errorField);
    this.name = "ConflictError";
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message = "Too many requests. Please try again later.") {
    super(429, message);
    this.name = "TooManyRequestsError";
  }
}

export function jsonOk<T>(
  payload: Record<string, unknown> & { data?: T },
  status = 200,
  origin: string | null = null
): NextResponse {
  return NextResponse.json(
    { success: true, ...payload },
    { status, headers: buildCorsHeaders(origin) }
  );
}

export function jsonError(
  error: unknown,
  origin: string | null = null
): NextResponse {
  const headers = buildCorsHeaders(origin);

  if (error instanceof AppError) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
        ...(error.errors ? { errors: error.errors } : {}),
        ...(error.errorField ? { errorField: error.errorField } : {}),
      },
      { status: error.statusCode, headers }
    );
  }

  if (error instanceof ZodError) {
    const messages = error.issues.map((i) => i.message);
    return NextResponse.json(
      {
        success: false,
        message: messages[0] ?? "Validation failed",
        errors: messages,
      },
      { status: 400, headers }
    );
  }

  const mongoErr = error as { code?: number; keyPattern?: Record<string, unknown> };
  if (mongoErr?.code === 11000) {
    const field = Object.keys(mongoErr.keyPattern ?? {})[0] ?? "field";
    return NextResponse.json(
      {
        success: false,
        message: `A record with this ${field} already exists.`,
        errorField: field,
      },
      { status: 409, headers }
    );
  }

  console.error("[API_ERROR]", error);
  return NextResponse.json(
    {
      success: false,
      message: "Internal server error",
    },
    { status: 500, headers }
  );
}

export function withApiHandler<C = unknown>(
  handler: (request: Request, context: C) => Promise<NextResponse>
) {
  return async (request: Request, context: C): Promise<NextResponse> => {
    const origin = request.headers.get("origin");
    try {
      return await handler(request, context);
    } catch (error) {
      return jsonError(error, origin);
    }
  };
}
