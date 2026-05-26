import { useState } from 'react'
import dayjs from 'dayjs'
import { useApp } from '../context/AppContext'

const FILTERS = [
  { id: 'today', label: '오늘' },
  { id: 'all', label: '전체' },
  { id: 'done', label: '완료' },
]

export default function TodoList() {
  const { theme, todos, addTodo, toggleTodo, deleteTodo, updateTodo } = useApp()
  const [input, setInput] = useState('')
  const [filter, setFilter] = useState('today')
  const [editId, setEditId] = useState(null)
  const [editText, setEditText] = useState('')
  const today = dayjs().format('YYYY-MM-DD')

  const filtered = todos.filter(t => {
    if (filter === 'today') return t.date === today
    if (filter === 'done') return t.done
    return true
  }).sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1
    return new Date(b.createdAt) - new Date(a.createdAt)
  })

  const handleAdd = (e) => {
    e.preventDefault()
    if (!input.trim()) return
    addTodo(input.trim(), today)
    setInput('')
  }

  const startEdit = (t) => { setEditId(t.id); setEditText(t.text) }
  const saveEdit = (id) => {
    if (editText.trim()) updateTodo(id, { text: editText.trim() })
    setEditId(null)
  }

  const todayDone = todos.filter(t => t.date === today && t.done).length
  const todayTotal = todos.filter(t => t.date === today).length
  const progress = todayTotal > 0 ? Math.round((todayDone / todayTotal) * 100) : 0

  return (
    <div style={{ padding: '0 0 80px' }}>
      {/* Header */}
      <div style={{ background: theme.primary, padding: '20px 20px 24px', color: '#fff' }}>
        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>할일 목록</div>
        <div style={{ fontSize: 13, opacity: 0.85, marginBottom: 14 }}>
          오늘 {todayDone}/{todayTotal}개 완료
        </div>
        <div style={{ background: 'rgba(255,255,255,0.25)', borderRadius: 100, height: 6, overflow: 'hidden' }}>
          <div style={{
            width: `${progress}%`, height: '100%',
            background: '#fff',
            borderRadius: 100,
            transition: 'width 0.4s ease',
          }} />
        </div>
      </div>

      {/* Add input */}
      <form onSubmit={handleAdd} style={{ padding: '16px 16px 0', display: 'flex', gap: 8 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="새 할일 입력..."
          style={{
            flex: 1,
            padding: '12px 14px',
            borderRadius: 12,
            border: `1.5px solid ${theme.border}`,
            background: theme.surface,
            color: theme.text,
            fontSize: 14,
            outline: 'none',
            fontFamily: 'inherit',
          }}
        />
        <button
          type="submit"
          style={{
            background: theme.primary,
            color: '#fff',
            border: 'none',
            borderRadius: 12,
            padding: '0 18px',
            fontSize: 20,
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >+</button>
      </form>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, padding: '12px 16px 0' }}>
        {FILTERS.map(f => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            style={{
              padding: '6px 14px',
              borderRadius: 20,
              border: 'none',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: filter === f.id ? 700 : 400,
              background: filter === f.id ? theme.primary : theme.surfaceAlt,
              color: filter === f.id ? '#fff' : theme.textSub,
              transition: 'all 0.15s',
            }}
          >{f.label}</button>
        ))}
      </div>

      {/* Todo list */}
      <div style={{ padding: '12px 16px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: theme.textSub }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>
              {filter === 'done' ? '🎉' : '📝'}
            </div>
            {filter === 'done' ? '완료된 항목이 없습니다' : '할일이 없습니다'}
          </div>
        ) : filtered.map(todo => (
          <div
            key={todo.id}
            style={{
              background: theme.surface,
              borderRadius: 12,
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              boxShadow: theme.shadow,
              opacity: todo.done ? 0.6 : 1,
              transition: 'opacity 0.2s',
            }}
          >
            <button
              onClick={() => toggleTodo(todo.id)}
              style={{
                width: 22,
                height: 22,
                borderRadius: '50%',
                border: `2px solid ${todo.done ? theme.success : theme.border}`,
                background: todo.done ? theme.success : 'transparent',
                cursor: 'pointer',
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontSize: 12,
                transition: 'all 0.2s',
              }}
            >{todo.done ? '✓' : ''}</button>

            <div style={{ flex: 1, minWidth: 0 }}>
              {editId === todo.id ? (
                <input
                  value={editText}
                  onChange={e => setEditText(e.target.value)}
                  onBlur={() => saveEdit(todo.id)}
                  onKeyDown={e => { if (e.key === 'Enter') saveEdit(todo.id); if (e.key === 'Escape') setEditId(null) }}
                  autoFocus
                  style={{
                    width: '100%',
                    padding: '2px 6px',
                    borderRadius: 6,
                    border: `1.5px solid ${theme.primary}`,
                    background: theme.surfaceAlt,
                    color: theme.text,
                    fontSize: 14,
                    outline: 'none',
                    fontFamily: 'inherit',
                    boxSizing: 'border-box',
                  }}
                />
              ) : (
                <>
                  <div style={{
                    fontSize: 14,
                    color: theme.text,
                    textDecoration: todo.done ? 'line-through' : 'none',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}>{todo.text}</div>
                  {todo.date !== today && (
                    <div style={{ fontSize: 11, color: theme.textSub, marginTop: 2 }}>
                      {dayjs(todo.date).format('M/D')}
                    </div>
                  )}
                </>
              )}
            </div>

            <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
              <button onClick={() => startEdit(todo)} style={smBtn(theme)}>✏️</button>
              <button onClick={() => deleteTodo(todo.id)} style={smBtn(theme)}>🗑️</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const smBtn = (theme) => ({
  background: theme.surfaceAlt,
  border: 'none',
  borderRadius: 8,
  width: 30,
  height: 30,
  cursor: 'pointer',
  fontSize: 13,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
})
