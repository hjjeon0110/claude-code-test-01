import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import Dashboard from './pages/Dashboard'
import UserChanges from './pages/Audit/UserChanges'
import AdminLog from './pages/Audit/AdminLog'
import SyncHistory from './pages/Audit/SyncHistory'
import Users from './pages/Accounts/Users'
import OrgUsers from './pages/Accounts/OrgUsers'
import Org from './pages/Accounts/Org'
import Codes from './pages/Accounts/Codes'
import IdPolicy from './pages/Accounts/Policy/IdPolicy'
import PwPolicy from './pages/Accounts/Policy/PwPolicy'
import RoleList from './pages/Roles/List'
import RoleHierarchy from './pages/Roles/Hierarchy'
import RoleAssign from './pages/Roles/Assign'
import RoleOwner from './pages/Roles/Owner'
import AccessRequest from './pages/Access/Request'
import AccessApproval from './pages/Access/Approval'
import AccessStatus from './pages/Access/Status'
import AccessCert from './pages/Access/Cert'
import AccessReview from './pages/Access/Review'
import AccessCertHistory from './pages/Access/CertHistory'
import AccessWorkflow from './pages/Access/Workflow'
import LifecycleOrphan from './pages/Lifecycle/Orphan'
import LifecycleDormant from './pages/Lifecycle/Dormant'
import LifecycleExpiry from './pages/Lifecycle/Expiry'
import LifecycleHrEvents from './pages/Lifecycle/HrEvents'
import HrConnection from './pages/HrSync/Connection'
import HrSourceDbms from './pages/HrSync/SourceDbms'
import HrSourceMsad from './pages/HrSync/SourceMsad'
import HrSourceScim from './pages/HrSync/SourceScim'
import HrMappingDbms from './pages/HrSync/MappingDbms'
import HrMappingScim from './pages/HrSync/MappingScim'
import HrScheduler from './pages/HrSync/Scheduler'
import HrBatch from './pages/HrSync/BatchScheduler'
import HrPrevUsers from './pages/HrSync/PrevUsers'
import HrPrevOrg from './pages/HrSync/PrevOrg'
import ProvConnection from './pages/Provisioning/Connection'
import ProvSyncDbms from './pages/Provisioning/SyncDbms'
import ProvSyncScim from './pages/Provisioning/SyncScim'
import ProvMappingDbms from './pages/Provisioning/MappingDbms'
import ProvMappingScim from './pages/Provisioning/MappingScim'
import ProvScheduler from './pages/Provisioning/Scheduler'
import ProvBatch from './pages/Provisioning/BatchScheduler'
import MonitoringScheduler from './pages/Monitoring/Scheduler'
import SystemAdmins from './pages/System/Admins'
import SystemData from './pages/System/Data'
import SystemIp from './pages/System/Ip'
import SystemConverter from './pages/System/Converter'
import SystemAttributes from './pages/System/Attributes'
import SystemScheduler from './pages/System/Scheduler'
import SystemScimOauth from './pages/System/ScimOauth'
import SystemApiToken from './pages/System/ApiToken'
import SystemExternal from './pages/System/External'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="audit/user-changes" element={<UserChanges />} />
          <Route path="audit/admin" element={<AdminLog />} />
          <Route path="audit/sync" element={<SyncHistory />} />
          <Route path="accounts/users" element={<Users />} />
          <Route path="accounts/users/org" element={<OrgUsers />} />
          <Route path="accounts/org" element={<Org />} />
          <Route path="accounts/codes" element={<Codes />} />
          <Route path="accounts/policy/id" element={<IdPolicy />} />
          <Route path="accounts/policy/pw" element={<PwPolicy />} />
          <Route path="roles/list" element={<RoleList />} />
          <Route path="roles/hierarchy" element={<RoleHierarchy />} />
          <Route path="roles/assign" element={<RoleAssign />} />
          <Route path="roles/owner" element={<RoleOwner />} />
          <Route path="access/request" element={<AccessRequest />} />
          <Route path="access/approval" element={<AccessApproval />} />
          <Route path="access/status" element={<AccessStatus />} />
          <Route path="access/cert" element={<AccessCert />} />
          <Route path="access/review" element={<AccessReview />} />
          <Route path="access/cert-history" element={<AccessCertHistory />} />
          <Route path="access/workflow" element={<AccessWorkflow />} />
          <Route path="lifecycle/orphan" element={<LifecycleOrphan />} />
          <Route path="lifecycle/dormant" element={<LifecycleDormant />} />
          <Route path="lifecycle/expiry" element={<LifecycleExpiry />} />
          <Route path="lifecycle/hr-events" element={<LifecycleHrEvents />} />
          <Route path="hr-sync/connection" element={<HrConnection />} />
          <Route path="hr-sync/source/dbms" element={<HrSourceDbms />} />
          <Route path="hr-sync/source/msad" element={<HrSourceMsad />} />
          <Route path="hr-sync/source/scim" element={<HrSourceScim />} />
          <Route path="hr-sync/mapping/dbms" element={<HrMappingDbms />} />
          <Route path="hr-sync/mapping/scim" element={<HrMappingScim />} />
          <Route path="hr-sync/scheduler" element={<HrScheduler />} />
          <Route path="hr-sync/batch" element={<HrBatch />} />
          <Route path="hr-sync/prev-users" element={<HrPrevUsers />} />
          <Route path="hr-sync/prev-org" element={<HrPrevOrg />} />
          <Route path="provisioning/connection" element={<ProvConnection />} />
          <Route path="provisioning/sync/dbms" element={<ProvSyncDbms />} />
          <Route path="provisioning/sync/scim" element={<ProvSyncScim />} />
          <Route path="provisioning/mapping/dbms" element={<ProvMappingDbms />} />
          <Route path="provisioning/mapping/scim" element={<ProvMappingScim />} />
          <Route path="provisioning/scheduler" element={<ProvScheduler />} />
          <Route path="provisioning/batch" element={<ProvBatch />} />
          <Route path="monitoring/scheduler" element={<MonitoringScheduler />} />
          <Route path="system/admins" element={<SystemAdmins />} />
          <Route path="system/data" element={<SystemData />} />
          <Route path="system/ip" element={<SystemIp />} />
          <Route path="system/converter" element={<SystemConverter />} />
          <Route path="system/attributes" element={<SystemAttributes />} />
          <Route path="system/scheduler" element={<SystemScheduler />} />
          <Route path="system/scim-oauth" element={<SystemScimOauth />} />
          <Route path="system/api-token" element={<SystemApiToken />} />
          <Route path="system/external" element={<SystemExternal />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
