import { useState } from 'react'
import dayjs from 'dayjs'
import { useApp } from '../context/AppContext'
import ScheduleModal from './ScheduleModal'

export default function Calendar() {
  const { theme, schedules } = useApp()
  const [currentMonth, setCurrentMonth] = useState(dayjs())
  const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'))
  const [showModal, setShowModal] = useState(false)
  const [editingSchedule, setEditingSchedule] = useState(null)

  const startOfMonth = currentMonth.startOf('month')
  const daysInMonth = currentMonth.daysInMonth()
  const startDay = startOfMonth.day()

  const cells = []
  for (let i = 0; i < startDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  const today = dayjs().format('YYYY-MM-DD')

  const getSchedulesForDate = (d) => {
    if (!d) return []
    const dateStr = currentMonth.date(d).format('YYYY-MM-DD')
    return schedules.filter(s => s.date === dateStr)
  }

  const selectedSchedules = schedules.filter(s => s.date === selectedDate)

  const openAdd = () => { setEditingSchedule(null); setShowModal(true) }
  const openEdit = (s) => { setEditingSchedule(s); setShowModal(true) }

  return (
    <div style={{ padding: '0 0 80px' }}>
      {/* Header */}
      <div style={{
        background: theme.primary,
        padding: '20px 20px 28px',
        color: '#fff',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <button onClick={() => setCurrentMonth(m => m.subtract(1, 'month'))}
            style={arrowBtn}>‹</button>
          <span style={{ fontSize: 18, fontWeight: 700 }}>
            {currentMonth.format('YYYY년 M월')}
          </span>
          <button onClick={() => setCurrentMonth(m => m.add(1, 'month'))}
            style={arrowBtn}>›</button>
        </div>

        {/* Day headers */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', textAlign: 'center', marginBottom: 8 }}>
          {['일','월','화','수','목','금','토'].map((d, i) => (
            <span key={d} style={{ fontSize: 12, opacity: 0.8, color: i === 0 ? '#fca5a5' : i === 6 ? '#93c5fd' : '#fff' }}>{d}</span>
          ))}
        </div>

        {/* Calendar grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2 }}>
          {cells.map((d, i) => {
            if (!d) return <div key={`e-${i}`} />
            const dateStr = currentMonth.date(d).format('YYYY-MM-DD')
            const isToday = dateStr === today
            const isSelected = dateStr === selectedDate
            const hasEvent = getSchedulesForDate(d).length > 0
            const dow = (startDay + d - 1) % 7

            return (
              <button
                key={d}
                onClick={() => setSelectedDate(dateStr)}
                style={{
                  aspectRatio: '1',
                  borderRadius: 8,
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                  background: isSelected ? 'rgba(255,255,255,0.95)' : isToday ? 'rgba(255,255,255,0.2)' : 'transparent',
                  color: isSelected ? theme.primary : dow === 0 ? '#fca5a5' : dow === 6 ? '#93c5fd' : '#fff',
                  fontWeight: isToday || isSelected ? 700 : 400,
                  fontSize: 14,
                }}
              >
                {d}
                {hasEvent && (
                  <span style={{
                    width: 4, height: 4, borderRadius: '50%',
                    background: isSelected ? theme.primary : 'rgba(255,255,255,0.8)',
                  }} />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Selected date schedules */}
      <div style={{ padding: '16px 16px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: theme.text }}>
            {dayjs(selectedDate).format('M월 D일')} 일정
          </span>
          <button
            onClick={openAdd}
            style={{
              background: theme.primary,
              color: '#fff',
              border: 'none',
              borderRadius: 20,
              padding: '6px 14px',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >+ 추가</button>
        </div>

        {selectedSchedules.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '32px 0',
            color: theme.textSub,
            fontSize: 14,
          }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📭</div>
            일정이 없습니다
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {selectedSchedules.map(s => (
              <ScheduleCard key={s.id} schedule={s} theme={theme} onEdit={openEdit} />
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <ScheduleModal
          schedule={editingSchedule}
          defaultDate={selectedDate}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  )
}

function ScheduleCard({ schedule, theme, onEdit }) {
  const { deleteSchedule } = useApp()
  const colors = ['#6366f1','#ec4899','#f59e0b','#10b981','#3b82f6','#8b5cf6']
  const color = colors[schedule.color ?? 0]

  return (
    <div style={{
      background: theme.surface,
      borderRadius: 12,
      padding: '12px 14px',
      borderLeft: `4px solid ${color}`,
      boxShadow: theme.shadow,
      display: 'flex',
      alignItems: 'center',
      gap: 10,
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: theme.text, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {schedule.title}
        </div>
        {schedule.time && <div style={{ fontSize: 12, color: theme.textSub }}>🕐 {schedule.time}</div>}
        {schedule.memo && <div style={{ fontSize: 12, color: theme.textSub, marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{schedule.memo}</div>}
      </div>
      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
        <button onClick={() => onEdit(schedule)} style={iconBtn(theme)}>✏️</button>
        <button onClick={() => deleteSchedule(schedule.id)} style={iconBtn(theme)}>🗑️</button>
      </div>
    </div>
  )
}

const arrowBtn = {
  background: 'rgba(255,255,255,0.2)',
  border: 'none',
  color: '#fff',
  width: 32,
  height: 32,
  borderRadius: 8,
  cursor: 'pointer',
  fontSize: 20,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}

const iconBtn = (theme) => ({
  background: theme.surfaceAlt,
  border: 'none',
  borderRadius: 8,
  width: 32,
  height: 32,
  cursor: 'pointer',
  fontSize: 14,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
})
