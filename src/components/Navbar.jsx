import { useApp } from '../context/AppContext'

const tabs = [
  { id: 'calendar', label: '일정', icon: '📅' },
  { id: 'todo', label: '할일', icon: '✅' },
  { id: 'ai', label: 'AI', icon: '🤖' },
  { id: 'settings', label: '설정', icon: '⚙️' },
]

export default function Navbar() {
  const { activeTab, setActiveTab, theme } = useApp()

  return (
    <nav style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      background: theme.navBg,
      borderTop: `1px solid ${theme.border}`,
      display: 'flex',
      boxShadow: '0 -2px 10px rgba(0,0,0,0.06)',
      zIndex: 100,
      paddingBottom: 'env(safe-area-inset-bottom)',
    }}>
      {tabs.map(tab => {
        const active = activeTab === tab.id
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
              padding: '10px 0',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: active ? theme.primary : theme.textSub,
              transition: 'color 0.2s',
            }}
          >
            <span style={{ fontSize: 22 }}>{tab.icon}</span>
            <span style={{
              fontSize: 11,
              fontWeight: active ? 700 : 400,
              letterSpacing: '-0.3px',
            }}>{tab.label}</span>
            {active && (
              <span style={{
                width: 4,
                height: 4,
                borderRadius: '50%',
                background: theme.primary,
                marginTop: 1,
              }} />
            )}
          </button>
        )
      })}
    </nav>
  )
}
