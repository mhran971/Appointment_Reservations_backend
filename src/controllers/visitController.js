import prisma from "../config/prisma.js";


// 📋 جلب جميع الأطباء (للمرضى عند الحجز)
export const getDoctors = async (req, res) => {
  try {
    const doctors = await prisma.user.findMany({
      where: { role: "doctor" },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🧩 المريض يحجز زيارة فقط
export const createVisit = async (req, res) => {
  try {
    const { doctorId, visitDate } = req.body;

    // 🔒 تحقق أن الطبيب لا يملك زيارة نشطة
    const activeVisit = await prisma.visit.findFirst({
      where: { doctorId, status: "in_progress" },
    });
    if (activeVisit)
      return res
        .status(400)
        .json({ message: "Doctor already has an active visit." });

    // إنشاء الزيارة بدون علاجات
    const visit = await prisma.visit.create({
      data: {
        patientId: req.user.id,
        doctorId,
        status: "pending", // ✅ لم تبدأ بعد
        visitDate: visitDate ? new Date(visitDate) : null,
      },
      include: {
        doctor: { select: { name: true } },
        patient: { select: { name: true } },
      },
    });

    res.json(visit);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// 🧠 الطبيب يضيف ملاحظات وينهي الزيارة
export const updateDoctorNotes = async (req, res) => {
  try {
    const { visitId, doctorNotes } = req.body;

    const visit = await prisma.visit.update({
      where: { id: Number(visitId) },
      data: {
        doctorNotes,
        status: "completed",
      },
    });

    res.json(visit);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// 💰 عرض الزيارات والبحث للمالية/الطبيب
export const getVisits = async (req, res) => {
  try {
    const { doctorName, patientName, visitId } = req.query;

    const visits = await prisma.visit.findMany({
      where: {
        AND: [
          doctorName ? { doctor: { name: { contains: doctorName } } } : {},
          patientName ? { patient: { name: { contains: patientName } } } : {},
          visitId ? { id: Number(visitId) } : {},
        ],
      },
      include: {
        doctor: { select: { name: true } },
        patient: { select: { name: true } },
        treatments: true,
      },
    });

    res.json(visits);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 👤 المريض يرى زياراته الخاصة
export const getMyVisits = async (req, res) => {
  try {
    const visits = await prisma.visit.findMany({
      where: { patientId: req.user.id },
      include: {
        doctor: { select: { name: true } },
        treatments: true,
      },
    });
    res.json(visits);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 📊 لوحة المعلومات (Dashboard)
export const getDashboardStats = async (req, res) => {
  try {
    const totalVisits = await prisma.visit.count();
    const totalRevenue = await prisma.visit.aggregate({
      _sum: { totalAmount: true },
    });
    const openVisits = await prisma.visit.count({
      where: { status: "in_progress" },
    });

    // زيارات اليوم
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayVisits = await prisma.visit.count({
      where: { createdAt: { gte: today } },
    });

    res.json({
      totalVisits,
      totalRevenue: totalRevenue._sum.totalAmount || 0,
      openVisits,
      todayVisits,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// 👨‍⚕️ الطبيب يبدأ الزيارة ويضيف العلاجات
export const startVisit = async (req, res) => {
  try {
    const { visitId, treatments } = req.body;

    // حساب المجموع من العلاجات
    const totalAmount = treatments.reduce(
      (sum, t) => sum + t.price * (t.quantity || 1),
      0
    );

    const visit = await prisma.visit.update({
      where: { id: Number(visitId) },
      data: {
        status: "in_progress",
        treatments: {
          create: treatments,
        },
        totalAmount,
      },
      include: { treatments: true },
    });

    res.json(visit);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// 👨‍⚕️ الطبيب يرى المرضى الذين زاروه
export const getMyPatients = async (req, res) => {
  try {
    const doctorId = req.user.id;

    // جلب جميع المرضى الذين لديهم زيارات مع هذا الطبيب
    const patients = await prisma.user.findMany({
      where: {
        role: "patient",
        visitsAsPatient: {
          some: {
            doctorId: doctorId,
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        visitsAsPatient: {
          where: { doctorId: doctorId },
          select: {
            id: true,
            status: true,
            totalAmount: true,
            createdAt: true,
          },
        },
      },
    });

    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
