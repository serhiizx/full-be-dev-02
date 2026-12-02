import { Router } from "express";
import {
  create,
  getById,
  list,
  remove,
  update,
} from "../controllers/announcements.controller.ts";
import { authenticate } from "../middleware/authenticate.ts";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../middleware/validate.ts";
import {
  bearerSecurity,
  errorResponse,
  jsonBody,
  jsonResponse,
  registry,
  validationFailed,
} from "../openapi.ts";
import {
  announcementListSchema,
  announcementSchema,
  createAnnouncementSchema,
  idParamsSchema,
  listQuerySchema,
  updateAnnouncementSchema,
} from "../validators/announcements.validator.ts";

const router = Router();

registry.registerPath({
  method: "get",
  path: "/announcements",
  tags: ["Announcements"],
  summary: "List announcements with search, sorting and pagination",
  request: { query: listQuerySchema },
  responses: {
    200: jsonResponse("Page of announcements", announcementListSchema),
    400: validationFailed,
  },
});
router.get("/", validateQuery(listQuerySchema), list);

registry.registerPath({
  method: "get",
  path: "/announcements/{id}",
  tags: ["Announcements"],
  summary: "Get one announcement",
  request: { params: idParamsSchema },
  responses: {
    200: jsonResponse("Announcement", announcementSchema),
    400: validationFailed,
    404: errorResponse("Announcement not found"),
  },
});
router.get("/:id", validateParams(idParamsSchema), getById);

registry.registerPath({
  method: "post",
  path: "/announcements",
  tags: ["Announcements"],
  summary: "Create an announcement",
  security: bearerSecurity,
  request: { body: jsonBody(createAnnouncementSchema) },
  responses: {
    201: jsonResponse("Announcement created", announcementSchema),
    400: validationFailed,
    401: errorResponse("Unauthorized"),
  },
});
router.post("/", authenticate, validateBody(createAnnouncementSchema), create);

registry.registerPath({
  method: "patch",
  path: "/announcements/{id}",
  tags: ["Announcements"],
  summary: "Update your own announcement",
  security: bearerSecurity,
  request: {
    params: idParamsSchema,
    body: jsonBody(updateAnnouncementSchema),
  },
  responses: {
    200: jsonResponse("Announcement updated", announcementSchema),
    400: validationFailed,
    401: errorResponse("Unauthorized"),
    403: errorResponse("Access denied"),
    404: errorResponse("Announcement not found"),
  },
});
router.patch(
  "/:id",
  authenticate,
  validateParams(idParamsSchema),
  validateBody(updateAnnouncementSchema),
  update,
);

registry.registerPath({
  method: "delete",
  path: "/announcements/{id}",
  tags: ["Announcements"],
  summary: "Delete your own announcement",
  security: bearerSecurity,
  request: { params: idParamsSchema },
  responses: {
    204: { description: "Announcement deleted" },
    400: validationFailed,
    401: errorResponse("Unauthorized"),
    403: errorResponse("Access denied"),
    404: errorResponse("Announcement not found"),
  },
});
router.delete("/:id", authenticate, validateParams(idParamsSchema), remove);

export default router;
