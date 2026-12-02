import { Router } from "express";
import {
  login,
  logout,
  me,
  refresh,
  register,
} from "../controllers/auth.controller.ts";
import { authenticate } from "../middleware/authenticate.ts";
import { validateBody } from "../middleware/validate.ts";
import {
  bearerSecurity,
  errorResponse,
  jsonBody,
  jsonResponse,
  registry,
  validationFailed,
} from "../openapi.ts";
import {
  authResponseSchema,
  loginSchema,
  profileSchema,
  refreshSchema,
  registerSchema,
  tokensSchema,
} from "../validators/auth.validator.ts";

const router = Router();

registry.registerPath({
  method: "post",
  path: "/auth/register",
  tags: ["Auth"],
  summary: "Register a new user",
  request: { body: jsonBody(registerSchema) },
  responses: {
    201: jsonResponse("User created", authResponseSchema),
    400: validationFailed,
    409: errorResponse("Username or email already taken"),
  },
});
router.post("/register", validateBody(registerSchema), register);

registry.registerPath({
  method: "post",
  path: "/auth/login",
  tags: ["Auth"],
  summary: "Log in with username and password",
  request: { body: jsonBody(loginSchema) },
  responses: {
    200: jsonResponse("Logged in", authResponseSchema),
    400: validationFailed,
    401: errorResponse("Invalid credentials"),
  },
});
router.post("/login", validateBody(loginSchema), login);

registry.registerPath({
  method: "post",
  path: "/auth/refresh",
  tags: ["Auth"],
  summary: "Exchange a refresh token for a new token pair",
  request: { body: jsonBody(refreshSchema) },
  responses: {
    200: jsonResponse("New token pair", tokensSchema),
    400: validationFailed,
    401: errorResponse("Invalid refresh token"),
  },
});
router.post("/refresh", validateBody(refreshSchema), refresh);

registry.registerPath({
  method: "post",
  path: "/auth/logout",
  tags: ["Auth"],
  summary: "Invalidate the refresh token of the current user",
  security: bearerSecurity,
  responses: {
    204: { description: "Logged out" },
    401: errorResponse("Unauthorized"),
  },
});
router.post("/logout", authenticate, logout);

registry.registerPath({
  method: "get",
  path: "/auth/me",
  tags: ["Auth"],
  summary: "Get the profile of the current user",
  security: bearerSecurity,
  responses: {
    200: jsonResponse("Current user", profileSchema),
    401: errorResponse("Unauthorized"),
  },
});
router.get("/me", authenticate, me);

export default router;
