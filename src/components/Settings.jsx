import { useApp } from '../context/AppContext'
import { themes } from '../themes/themes'

export default function Settings() {
  const { theme, themeId, setThemeId, schedules, todos } = useApp()

  const todayCount = todos.filter(t => t.date === new Date().toISOString().slice(0, 10)).length
  const totalSchedules = schedules.length
  const doneTodos = todos.filter(t => t.done).length

  return (
    <div style={{ padding: '0 0 80px' }}>
      {/* Header */}
      <div style={{ background: theme.primary, padding: '20px 20px 24px', color: '#fff' }}>
        <div style={{ fontSize: 18, fontWeight: 700 }}>설정</div>
        <div style={{ fontSize: 13, opacity: 0.85, marginTop: 2 }}>앱 환경을 설정하세요</div>
      </div>

      <div style={{ padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Stats */}
        <section>
          <div style={sectionTitle(theme)}>📊 통계</div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: 10,
          }}>
            {[
              { label: '전체 일정', value: totalSchedules, emoji: '📅' },
              { label: '전체 할일', value: todos.length, emoji: '📝' },
              { label: '완료 할일', value: doneTodos, emoji: '✅' },
            ].map(stat => (
              <div
                key={stat.label}
                style={{
                  background: theme.surface,
                  borderRadius: 12,
                  padding: '14px 10px',
                  textAlign: 'center',
                  boxShadow: theme.shadow,
                }}
              >
                <div style={{ fontSize: 22 }}>{stat.emoji}</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: theme.primary, margin: '4px 0' }}>{stat.value}</div>
                <div style={{ fontSize: 11, color: theme.textSub }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Theme selection */}
        <section>
          <div style={sectionTitle(theme)}>🎨 테마 선택</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {Object.values(themes).map(t => (
              <button
                key={t.id}
                onClick={() => setThemeId(t.id)}
                style={{
                  background: theme.surface,
                  border: `2px solid ${themeId === t.id ? theme.primary : theme.border}`,
                  borderRadius: 14,
                  padding: '14px 16px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  textAlign: 'left',
                  transition: 'border-color 0.2s',
                  boxShadow: themeId === t.id ? `0 0 0 2px ${theme.primaryLight}` : 'none',
                }}
              >
                {/* Preview swatch */}
                <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                  {[t.primary, t.bg, t.surface, t.accent].map((c, i) => (
                    <div key={i} style={{
                      width: 14, height: 28,
                      background: c,
                      borderRadius: i === 0 ? '6px 0 0 6px' : i === 3 ? '0 6px 6px 0' : 0,
                      border: `1px solid ${theme.border}`,
                    }} />
                  ))}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 600, color: theme.text }}>
                    {t.emoji} {t.name}
                  </div>
                  <div style={{ fontSize: 12, color: theme.textSub, marginTop: 1 }}>
                    {t.id === 'dark' ? '눈이 편한 다크 모드' :
                     t.id === 'light' ? '깔끔한 기본 테마' :
                     t.id === 'purple' ? '감성적인 퍼플 톤' :
                     t.id === 'mint' ? '상쾌한 그린 계열' :
                     t.id === 'rose' ? '따뜻한 핑크 계열' :
                     '시원한 블루 계열'}
                  </div>
                </div>

                {themeId === t.id && (
                  <div style={{
                    width: 20, height: 20, borderRadius: '50%',
                    background: theme.primary,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#fff', fontSize: 12, flexShrink: 0,
                  }}>✓</div>
                )}
              </button>
            ))}
          </div>
        </section>

        {/* PWA install hint */}
        <section>
          <div style={sectionTitle(theme)}>📱 앱으로 설치</div>
          <div style={{
            background: theme.surface,
            borderRadius: 14,
            padding: '16px',
            boxShadow: theme.shadow,
          }}>
            <div style={{ fontSize: 14, color: theme.text, fontWeight: 600, marginBottom: 6 }}>
              홈 화면에 추가하기
            </div>
            <div style={{ fontSize: 13, color: theme.textSub, lineHeight: 1.6 }}>
              📱 <strong>iOS Safari</strong>: 공유 버튼 → 홈 화면에 추가<br />
              🤖 <strong>Android Chrome</strong>: 메뉴 → 홈 화면에 추가<br />
              💻 <strong>데스크톱</strong>: 주소창의 설치 아이콘 클릭
            </div>
          </div>
        </section>

        {/* About */}
        <section>
          <div style={sectionTitle(theme)}>ℹ️ 정보</div>
          <div style={{
            background: theme.surface,
            borderRadius: 14,
            padding: '16px',
            boxShadow: theme.shadow,
          }}>
            <div style={{ fontSize: 14, color: theme.text, fontWeight: 600, marginBottom: 4 }}>AI 플래너 v1.0</div>
            <div style={{ fontSize: 13, color: theme.textSub, lineHeight: 1.6 }}>
              React + Vite + PWA로 제작<br />
              AI 기능: Anthropic Claude 사용<br />
              데이터: 로컬 스토리지 저장
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

const sectionTitle = (theme) => ({
  fontSize: 14,
  fontWeight: 700,
  color: theme.textSub,
  marginBottom: 10,
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
})
