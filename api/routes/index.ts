import { Router } from 'express';
import authRoutes from './auth.js';
import userRoutes from './users.js';
import caseRoutes from './cases.js';
import evidenceRoutes from './evidence.js';
import chainRoutes from './chain.js';
import crossExaminationRoutes from './crossExaminations.js';
import exhibitPackageRoutes from './exhibitPackages.js';
import auditLogRoutes from './auditLogs.js';
import inspectionRoutes from './inspection.js';
import alertRoutes from './alerts.js';
import verifyRoutes from './verify.js';
import reportRoutes from './reports.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/cases', caseRoutes);
router.use('/evidence', evidenceRoutes);
router.use('/chain', chainRoutes);
router.use('/cross-examinations', crossExaminationRoutes);
router.use('/exhibit-packages', exhibitPackageRoutes);
router.use('/audit-logs', auditLogRoutes);
router.use('/inspection', inspectionRoutes);
router.use('/alerts', alertRoutes);
router.use('/verify', verifyRoutes);
router.use('/reports', reportRoutes);

export default router;
