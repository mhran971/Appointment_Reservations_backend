import express from "express";
import { createVisit, getVisits } from "../controllers/visitController.js";
import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/", protect, authorize("patient"), createVisit);
router.get("/", protect, authorize("finance", "doctor"), getVisits);

export default router;
