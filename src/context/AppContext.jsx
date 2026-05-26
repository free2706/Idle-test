import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { v4 as uuidv4 } from 'uuid'
import dayjs from 'dayjs'
import { themes, defaultTheme } from '../themes/themes'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [themeId, setThemeId] = useState(() => localStorage.getItem('theme') || defaultTheme)
  const [schedules, setSchedules] = useState(() => {
    try { return JSON.parse(localStorage.getItem('schedules')) || [] } catch { return [] }
  })
  const [todos, setTodos] = useState(() => {
    try { return JSON.parse(localStorage.getItem('todos')) || [] } catch { return [] }
  })
  const [activeTab, setActiveTab] = useState('calendar')

  const theme = themes[themeId] || themes[defaultTheme]

  useEffect(() => {
    localStorage.setItem('theme', themeId)
    document.documentElement.style.setProperty('--bg', theme.bg)
    document.documentElement.style.setProperty('--surface', theme.surface)
    document.documentElement.style.setProperty('--primary', theme.primary)
    document.documentElement.style.setProperty('--text', theme.text)
  }, [themeId, theme])

  useEffect(() => { localStorage.setItem('schedules', JSON.stringify(schedules)) }, [schedules])
  useEffect(() => { localStorage.setItem('todos', JSON.stringify(todos)) }, [todos])

  const addSchedule = useCallback((schedule) => {
    setSchedules(prev => [...prev, { ...schedule, id: uuidv4(), createdAt: new Date().toISOString() }])
  }, [])

  const updateSchedule = useCallback((id, updates) => {
    setSchedules(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s))
  }, [])

  const deleteSchedule = useCallback((id) => {
    setSchedules(prev => prev.filter(s => s.id !== id))
  }, [])

  const addTodo = useCallback((text, date) => {
    setTodos(prev => [...prev, {
      id: uuidv4(),
      text,
      date: date || dayjs().format('YYYY-MM-DD'),
      done: false,
      createdAt: new Date().toISOString()
    }])
  }, [])

  const toggleTodo = useCallback((id) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t))
  }, [])

  const deleteTodo = useCallback((id) => {
    setTodos(prev => prev.filter(t => t.id !== id))
  }, [])

  const updateTodo = useCallback((id, updates) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t))
  }, [])

  return (
    <AppContext.Provider value={{
      theme, themeId, setThemeId,
      schedules, addSchedule, updateSchedule, deleteSchedule,
      todos, addTodo, toggleTodo, deleteTodo, updateTodo,
      activeTab, setActiveTab
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
