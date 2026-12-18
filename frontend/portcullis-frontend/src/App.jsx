import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/layout/AppShell.jsx'
import AgentDetail from './pages/AgentDetail.jsx'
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

export default function App() {
  return (
    <Routes>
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
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="/session-expired" element={<SessionExpired />} />
    </Routes>
  )
}
