import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/layout/AppShell.jsx'
import RequireAuth from './components/layout/RequireAuth.jsx'
import RequireSetup from './components/layout/RequireSetup.jsx'
import AgentDetail from './pages/AgentDetail.jsx'
import AttackLibrary from './pages/AttackLibrary.jsx'
import Agents from './pages/Agents.jsx'
import ActivityTab from './pages/agents/ActivityTab.jsx'
import ConnectTab from './pages/agents/ConnectTab.jsx'
import KeysTab from './pages/agents/KeysTab.jsx'
import PolicyTab from './pages/agents/PolicyTab.jsx'
import ToolRulesTab from './pages/agents/ToolRulesTab.jsx'
import NotFound from './pages/errors/NotFound.jsx'
import SessionExpired from './pages/errors/SessionExpired.jsx'
import SecurityEvents from './pages/SecurityEvents.jsx'
import Overview from './pages/Overview.jsx'
import Setup from './pages/Setup.jsx'
import SignIn from './pages/SignIn.jsx'
import Users from './pages/Users.jsx'

export default function App() {
  return (
    <Routes>
      {/* First-run setup. It sends people to /signin once an account exists. */}
      <Route path="/setup" element={<Setup />} />

      {/* Until the first account exists, every other route goes to /setup. */}
      <Route element={<RequireSetup />}>
      {/* Everything inside needs a signed-in user. */}
      <Route element={<RequireAuth />}>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/overview" replace />} />
        <Route path="/overview" element={<Overview />} />
        <Route path="/events" element={<SecurityEvents />}>
          <Route path=":id" element={null} />
        </Route>
        <Route path="/agents" element={<Agents />} />
        <Route path="/agents/:id" element={<AgentDetail />}>
          <Route index element={<ConnectTab />} />
          <Route path="policy" element={<PolicyTab />} />
          <Route path="tools" element={<ToolRulesTab />} />
          <Route path="keys" element={<KeysTab />} />
          <Route path="activity" element={<ActivityTab />} />
        </Route>
        <Route path="/library" element={<AttackLibrary />} />
        <Route path="/users" element={<Users />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      </Route>
      <Route path="/signin" element={<SignIn />} />
      <Route path="/session-expired" element={<SessionExpired />} />
      </Route>
    </Routes>
  )
}
