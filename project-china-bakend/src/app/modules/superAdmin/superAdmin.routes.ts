import express from "express";
import { UserRole } from "@prisma/client";
import auth from "../../middlewares/auth";
import { fileUploader } from "../../helper/fileUploader";
import { SuperAdminController } from "./superAdmin.controller";

const router = express.Router();

router.use(auth(UserRole.SUPER_ADMIN));

router.get("/overview", SuperAdminController.getOverview);
router.get("/settings", SuperAdminController.getSettings);
router.put("/settings", SuperAdminController.upsertSetting);
router.get("/audit-logs", SuperAdminController.getAuditLogs);
router.get("/security", SuperAdminController.getSecurityCenter);
router.get("/monitoring", SuperAdminController.getMonitoring);

router.get("/hero-config", SuperAdminController.getHeroConfig);
router.put("/hero-config", SuperAdminController.updateHeroConfig);
router.post("/hero-config/reset", SuperAdminController.resetHeroConfig);
router.post("/hero-slides", fileUploader.upload.single("image"), SuperAdminController.createHeroSlide);
router.patch("/hero-slides/:id", fileUploader.upload.single("image"), SuperAdminController.updateHeroSlide);
router.delete("/hero-slides/:id", SuperAdminController.deleteHeroSlide);

export const superAdminRoutes = router;
