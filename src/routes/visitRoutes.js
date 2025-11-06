import express from "express";
import {
  createVisit,
  startVisit,
  updateDoctorNotes,
  getVisits,
  getMyVisits,
  getDashboardStats,
  getDoctors,
  getMyPatients,
} from "../controllers/visitController.js";
import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

// المريض فقط يستطيع رؤية قائمة الأطباء
router.get("/doctors", protect, authorize("patient"), getDoctors);

// 👨‍⚕️ للطبيب: عرض مرضاه
router.get("/patients", protect, authorize("doctor"), getMyPatients);

// 🧍‍♂️ المريض يحجز زيارة
router.post("/", protect, authorize("patient"), createVisit);

// 👨‍⚕️ الطبيب يبدأ الزيارة ويضيف العلاجات
router.put("/start", protect, authorize("doctor"), startVisit);

// 👨‍⚕️ الطبيب يضيف ملاحظات بعد إنهاء الزيارة
router.put("/notes", protect, authorize("doctor"), updateDoctorNotes);

// 🧠 الطبيب أو المالية يستعرض الزيارات
router.get("/", protect, authorize("doctor", "finance"), getVisits);

// 👩‍⚕️ المريض يرى زياراته
router.get("/my", protect, authorize("patient"), getMyVisits);

// 💰 لوحة معلومات للمالية
router.get("/stats", protect, authorize("finance"), getDashboardStats);

export default router;
