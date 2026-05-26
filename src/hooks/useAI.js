import { useState, useCallback } from 'react'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true,
})

export function useAI() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const ask = useCallback(async (prompt, systemPrompt) => {
    setLoading(true)
    setError(null)
    try {
      const message = await client.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 1024,
        system: systemPrompt || '당신은 친절하고 도움이 되는 일정 관리 AI 어시스턴트입니다. 간결하고 실용적인 조언을 한국어로 제공합니다.',
        messages: [{ role: 'user', content: prompt }],
      })
      return message.content[0].text
    } catch (err) {
      const msg = err?.message || 'AI 요청 중 오류가 발생했습니다.'
      setError(msg)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const streamAsk = useCallback(async (prompt, systemPrompt, onChunk) => {
    setLoading(true)
    setError(null)
    try {
      const stream = await client.messages.stream({
        model: 'claude-sonnet-4-6',
        max_tokens: 1024,
        system: systemPrompt || '당신은 친절하고 도움이 되는 일정 관리 AI 어시스턴트입니다. 간결하고 실용적인 조언을 한국어로 제공합니다.',
        messages: [{ role: 'user', content: prompt }],
      })

      let full = ''
      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
          full += chunk.delta.text
          onChunk?.(full)
        }
      }
      return full
    } catch (err) {
      const msg = err?.message || 'AI 요청 중 오류가 발생했습니다.'
      setError(msg)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return { ask, streamAsk, loading, error }
}
