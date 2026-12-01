import Groq from 'groq-sdk'
import { buildSystemPrompt, compactHistory } from './cerebrasService.js'

export { buildSystemPrompt, compactHistory }

/**
 * Primary Groq client execution with verified model cascade & robust fallback
 */
export async function streamGroqResponse({
  apiKey,
  prompt,
  history = [],
  language = 'javascript',
  candidateContext = '',
  onToken,
  onChunk,
  signal
}) {
  const emit = onToken || onChunk || (() => {})
  const groq = new Groq({ apiKey })
  const systemPrompt = buildSystemPrompt(language, candidateContext)
  const compactedHistory = compactHistory(history)

  const messages = [
    { role: 'system', content: systemPrompt },
    ...compactedHistory,
    { role: 'user', content: prompt }
  ]

  // Verified working chat models on Groq:
  const models = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b']
  let lastError = null

  for (const model of models) {
    try {
      if (signal?.aborted) return

      const stream = await groq.chat.completions.create({
        model,
        messages,
        temperature: 0.4,
        max_completion_tokens: 2048,
        top_p: 1,
        stream: true
      })

      for await (const chunk of stream) {
        if (signal?.aborted) break
        const text = chunk.choices[0]?.delta?.content || ''
        if (text) {
          emit(text)
        }
      }

      return { success: true, modelUsed: model }
    } catch (err) {
      lastError = err
      console.warn(`[Groq] Model ${model} failed:`, err?.message || err)

      if (model !== models[models.length - 1]) {
        console.log('[Groq] Falling back to next available model to protect session...')
        continue
      } else {
        throw err
      }
    }
  }

  throw lastError
}
