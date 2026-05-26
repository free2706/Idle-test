import { useApp } from './context/AppContext'
import Calendar from './components/Calendar'
import TodoList from './components/TodoList'
import AIAssistant from './components/AIAssistant'
import Settings from './components/Settings'
import Navbar from './components/Navbar'

function PageContent() {
  const { activeTab } = useApp()
  if (activeTab === 'calendar') return <Calendar />
  if (activeTab === 'todo') return <TodoList />
  if (activeTab === 'ai') return <AIAssistant />
  if (activeTab === 'settings') return <Settings />
  return null
}

export default function App() {
  const { theme, activeTab } = useApp()

  return (
    <div style={{
      minHeight: '100dvh',
      background: theme.bg,
      color: theme.text,
      fontFamily: "'Pretendard', 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif",
      maxWidth: 480,
      margin: '0 auto',
      position: 'relative',
      overflowX: 'hidden',
    }}>
      <div style={{
        overflowY: activeTab === 'ai' ? 'hidden' : 'auto',
        height: activeTab === 'ai' ? '100dvh' : 'auto',
      }}>
        <PageContent />
      </div>
      <Navbar />
    </div>
  )
}
