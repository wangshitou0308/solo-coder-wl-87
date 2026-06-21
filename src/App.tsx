import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import EvidenceUpload from '@/pages/EvidenceUpload';
import EvidenceList from '@/pages/EvidenceList';
import ChainVisualization from '@/pages/ChainVisualization';
import CrossExamination from '@/pages/CrossExamination';
import ExhibitPackage from '@/pages/ExhibitPackage';
import AuditLogs from '@/pages/AuditLogs';
import Inspection from '@/pages/Inspection';
import Reports from '@/pages/Reports';
import VerifyTool from '@/pages/VerifyTool';
import Users from '@/pages/Users';
import type { UserRole } from '@shared/types';

const allRoles: UserRole[] = ['admin', 'investigator', 'evidence_manager', 'lawyer', 'judge', 'auditor'];

const roleRoutes: Record<string, UserRole[]> = {
  dashboard: allRoles,
  'evidence/upload': ['investigator'],
  'evidence/list': ['admin', 'investigator', 'evidence_manager', 'lawyer', 'judge', 'auditor'],
  'evidence/manage': ['admin', 'evidence_manager'],
  chain: ['admin', 'investigator', 'evidence_manager', 'auditor'],
  cross: ['admin', 'lawyer', 'judge'],
  exhibit: ['admin', 'lawyer', 'judge'],
  audit: ['admin', 'auditor'],
  inspection: ['admin', 'evidence_manager', 'auditor'],
  reports: ['admin', 'judge', 'auditor'],
  verify: allRoles,
  users: ['admin'],
};

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          element={
            <ProtectedRoute allowedRoles={allRoles}>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route
            path="dashboard"
            element={
              <ProtectedRoute allowedRoles={roleRoutes.dashboard}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="evidence/upload"
            element={
              <ProtectedRoute allowedRoles={roleRoutes['evidence/upload']}>
                <EvidenceUpload />
              </ProtectedRoute>
            }
          />
          <Route
            path="evidence/list"
            element={
              <ProtectedRoute allowedRoles={roleRoutes['evidence/list']}>
                <EvidenceList />
              </ProtectedRoute>
            }
          />
          <Route
            path="evidence/manage"
            element={
              <ProtectedRoute allowedRoles={roleRoutes['evidence/manage']}>
                <EvidenceList />
              </ProtectedRoute>
            }
          />
          <Route
            path="evidence/chain"
            element={
              <ProtectedRoute allowedRoles={roleRoutes.chain}>
                <ChainVisualization />
              </ProtectedRoute>
            }
          />
          <Route
            path="evidence/chain/:caseId"
            element={
              <ProtectedRoute allowedRoles={roleRoutes.chain}>
                <ChainVisualization />
              </ProtectedRoute>
            }
          />
          <Route
            path="cross-examination"
            element={
              <ProtectedRoute allowedRoles={roleRoutes.cross}>
                <CrossExamination />
              </ProtectedRoute>
            }
          />
          <Route
            path="exhibit-package"
            element={
              <ProtectedRoute allowedRoles={roleRoutes.exhibit}>
                <ExhibitPackage />
              </ProtectedRoute>
            }
          />
          <Route
            path="audit-logs"
            element={
              <ProtectedRoute allowedRoles={roleRoutes.audit}>
                <AuditLogs />
              </ProtectedRoute>
            }
          />
          <Route
            path="inspection"
            element={
              <ProtectedRoute allowedRoles={roleRoutes.inspection}>
                <Inspection />
              </ProtectedRoute>
            }
          />
          <Route
            path="reports"
            element={
              <ProtectedRoute allowedRoles={roleRoutes.reports}>
                <Reports />
              </ProtectedRoute>
            }
          />
          <Route
            path="verify"
            element={
              <ProtectedRoute allowedRoles={roleRoutes.verify}>
                <VerifyTool />
              </ProtectedRoute>
            }
          />
          <Route
            path="users"
            element={
              <ProtectedRoute allowedRoles={roleRoutes.users}>
                <Users />
              </ProtectedRoute>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}
