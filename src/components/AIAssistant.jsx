import { useState } from 'react'
import dayjs from 'dayjs'
import { useApp } from '../context/AppContext'
import { useAI } from '../hooks/useAI'

const QUICK_ACTIONS = [
  { id: 'today', label: '오늘 할일 조언', emoji: '💡', desc: '오늘 일정과 할일을 분석해서 조언' },
  { id: 'summary', label: '주간 일정 요약', emoji: '📋', desc: '이번 주 일정을 정리해서 요약' },
  { id: 'organize', label: '우선순위 정리', emoji: '🎯', desc: '할일 목록의 우선순위를 분석' },
  { id: 'motivate', label: '동기부여 한마디', emoji: '🔥', desc: '지금 상황에 맞는 격려 메시지' },
]

export default function AIAssistant() {
  const { theme, schedules, todos } = useApp()
  const { streamAsk, loading, error } = useAI()
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: '안녕하세요! 👋 저는 AI 플래너 어시스턴트입니다.\n아래 빠른 메뉴를 눌러보거나, 직접 질문을 입력해보세요!',
    }
  ])
  const [input, setInput] = useState('')

  const today = dayjs().format('YYYY-MM-DD')
  const todaySchedules = schedules.filter(s => s.date === today)
  const todayTodos = todos.filter(t => t.date === today)
  const thisWeekSchedules = schedules.filter(s => {
    const d = dayjs(s.date)
    return d.isSame(dayjs(), 'week')
  })

  const buildContext = () => {
    const lines = []
    lines.push(`오늘 날짜: ${dayjs().format('YYYY년 M월 D일 dddd')}`)
    if (todaySchedules.length > 0) {
      lines.push(`\n오늘 일정 (${todaySchedules.length}개):`)
      todaySchedules.forEach(s => lines.push(`- ${s.title}${s.time ? ` (${s.time})` : ''}${s.memo ? `: ${s.memo}` : ''}`))
    } else {
      lines.push('\n오늘 일정: 없음')
    }
    const pending = todayTodos.filter(t => !t.done)
    const done = todayTodos.filter(t => t.done)
    lines.push(`\n오늘 할일: 총 ${todayTodos.length}개 (완료 ${done.length}개, 미완료 ${pending.length}개)`)
    if (pending.length > 0) {
      lines.push('미완료 할일:')
      pending.forEach(t => lines.push(`- ${t.text}`))
    }
    if (thisWeekSchedules.length > 0) {
      lines.push(`\n이번 주 일정 (${thisWeekSchedules.length}개):`)
      thisWeekSchedules.forEach(s => lines.push(`- ${s.date} ${s.title}`))
    }
    return lines.join('\n')
  }

  const sendMessage = async (text) => {
    if (!text.trim() || loading) return
    const userMsg = { role: 'user', text }
    setMessages(prev => [...prev, userMsg, { role: 'assistant', text: '' }])

    const ctx = buildContext()
    const prompt = `사용자 데이터:\n${ctx}\n\n질문: ${text}`

    try {
      await streamAsk(prompt, undefined, (chunk) => {
        setMessages(prev => {
          const next = [...prev]
          next[next.length - 1] = { role: 'assistant', text: chunk }
          return next
        })
      })
    } catch {
      setMessages(prev => {
        const next = [...prev]
        next[next.length - 1] = { role: 'assistant', text: '❌ 오류가 발생했습니다. API 키를 확인해주세요.' }
        return next
      })
    }
  }

  const handleQuickAction = (action) => {
    const prompts = {
      today: '오늘 나의 일정과 할일을 분석해서, 시간 활용과 우선순위에 대해 실용적인 조언을 해줘.',
      summary: '이번 주 일정을 정리하고 요약해줘. 중요한 일정이나 주의할 점도 알려줘.',
      organize: '나의 할일 목록을 분석해서 우선순위와 효율적인 처리 순서를 추천해줘.',
      motivate: '오늘 나의 상황을 보고 동기부여가 되는 응원 메시지를 짧고 인상적으로 전해줘.',
    }
    sendMessage(prompts[action.id])
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!input.trim()) return
    sendMessage(input)
    setInput('')
  }

  const apiKeySet = import.meta.env.VITE_ANTHROPIC_API_KEY &&
    import.meta.env.VITE_ANTHROPIC_API_KEY !== 'your_anthropic_api_key_here'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh', paddingBottom: 80 }}>
      {/* Header */}
      <div style={{ background: theme.primary, padding: '20px 20px 16px', color: '#fff', flexShrink: 0 }}>
        <div style={{ fontSize: 18, fontWeight: 700 }}>🤖 AI 어시스턴트</div>
        <div style={{ fontSize: 13, opacity: 0.85, marginTop: 2 }}>Powered by Claude</div>
      </div>

      {!apiKeySet && (
        <div style={{
          margin: '12px 16px 0',
          padding: '12px 14px',
          background: '#fef3c7',
          borderRadius: 10,
          border: '1px solid #f59e0b',
          fontSize: 13,
          color: '#92400e',
          lineHeight: 1.5,
          flexShrink: 0,
        }}>
          ⚠️ <strong>.env</strong> 파일에 Anthropic API 키를 설정해야 AI 기능을 사용할 수 있습니다.<br />
          <code>VITE_ANTHROPIC_API_KEY=your_key</code>
        </div>
      )}

      {/* Quick actions */}
      <div style={{ padding: '12px 16px 0', flexShrink: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: theme.textSub, marginBottom: 8 }}>빠른 메뉴</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {QUICK_ACTIONS.map(action => (
            <button
              key={action.id}
              onClick={() => handleQuickAction(action)}
              disabled={loading}
              style={{
                background: theme.surface,
                border: `1px solid ${theme.border}`,
                borderRadius: 12,
                padding: '10px 12px',
                cursor: loading ? 'not-allowed' : 'pointer',
                textAlign: 'left',
                opacity: loading ? 0.6 : 1,
                transition: 'all 0.15s',
              }}
            >
              <div style={{ fontSize: 18, marginBottom: 3 }}>{action.emoji}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: theme.text }}>{action.label}</div>
              <div style={{ fontSize: 11, color: theme.textSub, marginTop: 2, lineHeight: 1.3 }}>{action.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '12px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}>
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
            }}
          >
            <div style={{
              maxWidth: '82%',
              padding: '10px 14px',
              borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
              background: msg.role === 'user' ? theme.primary : theme.surface,
              color: msg.role === 'user' ? '#fff' : theme.text,
              fontSize: 14,
              lineHeight: 1.6,
              boxShadow: theme.shadow,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}>
              {msg.text || (loading && i === messages.length - 1 ? '...' : '')}
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        style={{
          padding: '10px 16px',
          display: 'flex',
          gap: 8,
          background: theme.navBg,
          borderTop: `1px solid ${theme.border}`,
          flexShrink: 0,
        }}
      >
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="AI에게 질문하세요..."
          disabled={loading}
          style={{
            flex: 1,
            padding: '11px 14px',
            borderRadius: 22,
            border: `1.5px solid ${theme.border}`,
            background: theme.surfaceAlt,
            color: theme.text,
            fontSize: 14,
            outline: 'none',
            fontFamily: 'inherit',
          }}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          style={{
            background: loading ? theme.border : theme.primary,
            color: '#fff',
            border: 'none',
            borderRadius: 22,
            padding: '0 18px',
            fontSize: 16,
            cursor: loading ? 'not-allowed' : 'pointer',
            flexShrink: 0,
            transition: 'background 0.2s',
          }}
        >{loading ? '⏳' : '➤'}</button>
      </form>
    </div>
  )
}
