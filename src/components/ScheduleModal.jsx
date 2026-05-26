import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import dayjs from 'dayjs'

const COLORS = ['#6366f1','#ec4899','#f59e0b','#10b981','#3b82f6','#8b5cf6']

export default function ScheduleModal({ schedule, defaultDate, onClose }) {
  const { theme, addSchedule, updateSchedule } = useApp()
  const isEdit = !!schedule

  const [form, setForm] = useState({
    title: schedule?.title || '',
    date: schedule?.date || defaultDate || dayjs().format('YYYY-MM-DD'),
    time: schedule?.time || '',
    memo: schedule?.memo || '',
    color: schedule?.color ?? 0,
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    if (isEdit) updateSchedule(schedule.id, form)
    else addSchedule(form)
    onClose()
  }

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
        zIndex: 200, display: 'flex', alignItems: 'flex-end',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: theme.surface,
          borderRadius: '20px 20px 0 0',
          padding: '24px 20px',
          width: '100%',
          maxHeight: '85vh',
          overflowY: 'auto',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: theme.text }}>
            {isEdit ? '일정 수정' : '일정 추가'}
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: theme.textSub }}>×</button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={labelStyle(theme)}>제목 *</label>
            <input
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder="일정 제목을 입력하세요"
              autoFocus
              style={inputStyle(theme)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={labelStyle(theme)}>날짜</label>
              <input type="date" value={form.date} onChange={e => set('date', e.target.value)} style={inputStyle(theme)} />
            </div>
            <div>
              <label style={labelStyle(theme)}>시간</label>
              <input type="time" value={form.time} onChange={e => set('time', e.target.value)} style={inputStyle(theme)} />
            </div>
          </div>

          <div>
            <label style={labelStyle(theme)}>메모</label>
            <textarea
              value={form.memo}
              onChange={e => set('memo', e.target.value)}
              placeholder="메모를 입력하세요 (선택)"
              rows={3}
              style={{ ...inputStyle(theme), resize: 'vertical' }}
            />
          </div>

          <div>
            <label style={labelStyle(theme)}>색상</label>
            <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
              {COLORS.map((c, i) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => set('color', i)}
                  style={{
                    width: 32, height: 32, borderRadius: '50%', background: c, border: 'none',
                    cursor: 'pointer',
                    outline: form.color === i ? `3px solid ${theme.text}` : '3px solid transparent',
                    outlineOffset: 2,
                    transition: 'outline 0.15s',
                  }}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            style={{
              background: theme.primary,
              color: '#fff',
              border: 'none',
              borderRadius: 12,
              padding: '14px',
              fontSize: 15,
              fontWeight: 700,
              cursor: 'pointer',
              marginTop: 4,
            }}
          >
            {isEdit ? '수정 완료' : '일정 추가'}
          </button>
        </form>
      </div>
    </div>
  )
}

const labelStyle = (theme) => ({
  display: 'block',
  fontSize: 13,
  fontWeight: 600,
  color: theme.textSub,
  marginBottom: 6,
})

const inputStyle = (theme) => ({
  width: '100%',
  padding: '11px 12px',
  borderRadius: 10,
  border: `1.5px solid ${theme.border}`,
  background: theme.surfaceAlt,
  color: theme.text,
  fontSize: 14,
  outline: 'none',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
})
