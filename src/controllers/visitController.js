import prisma from "../config/prisma.js";

export const createVisit = async (req, res) => {
  try {
    const { doctorId, treatments } = req.body;

    const totalAmount = treatments.reduce((sum, t) => sum + t.price, 0);

    const visit = await prisma.visit.create({
      data: {
        patientId: req.user.id,
        doctorId,
        totalAmount,
        treatments: {
          create: treatments,
        },
      },
      include: { treatments: true },
    });

    res.json(visit);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getVisits = async (req, res) => {
  try {
    const { doctorName, patientName } = req.query;

    const visits = await prisma.visit.findMany({
      where: {
        doctor: doctorName ? { name: { contains: doctorName } } : undefined,
        patient: patientName ? { name: { contains: patientName } } : undefined,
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
