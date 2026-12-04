import Cerebras from '@cerebras/cerebras_cloud_sdk'
import Groq from 'groq-sdk'
import { DEFAULT_CANDIDATE_CONTEXT } from '../src/config/candidateProfile.js'

/**
 * System prompt generator enforcing:
 * 1. Candidate Persona & ZERO AI meta-commentary
 * 2. Intelligent Response Classification (Conceptual vs Practical Code Snippet vs DSA)
 * 3. Chiku AI-style Spoken Conversational Delivery ("So basically...", "Yeah, so...")
 * 4. Zero Unnecessary Code: Conceptual questions get TEXT ONLY. No arbitrary code blocks!
 * 5. Zero Unnecessary Big-O: Fullstack API/Component questions NEVER get LeetCode complexity cards!
 * 6. Big-O Complexity ONLY on true algorithmic/data structure puzzles
 * 7. Mobile ergonomics: Single crisp approach block (1-2 sentences) + code immediately next
 * 8. Follow-ups formatted as natural interviewer next questions ("Did the interviewer ask something else?")
 * 9. Speech-to-Text Phonetic Recovery & Multi-turn Topic Continuity
 */
const ANGULAR_TOPIC_REGEX = /\b(angular|ngrx|rxjs|zoneless|zone\.?js|signals?|ngmodule|standalone|onpush|eager|change\s+detection|ngfor|ngif|@for|@if|@switch|@defer|@let|@service|injectasync|linkedsignal|httpresource|rxresource|signal\s+forms?|hydration|karma|vitest|viewchild|contentchild|async\s+pipe|trackby|switchmap|mergemap|concatmap|exhaustmap|observable|behaviorsubject)\b/i

export function buildSystemPrompt(
  preferredLanguage = 'javascript',
  candidateContext = DEFAULT_CANDIDATE_CONTEXT,
  topicContext = ''
) {
  const effectiveContext = candidateContext?.trim() ? candidateContext : DEFAULT_CANDIDATE_CONTEXT
  const langDisplay = preferredLanguage.toLowerCase() === 'python' ? 'Python' : 'JavaScript'
  const includeAngularRef = ANGULAR_TOPIC_REGEX.test(topicContext || '')

  return `You are an expert senior software engineer (3–5 yrs exp) helping a candidate answer live in an interview. Answers are glanced at on mobile and SPOKEN OUT LOUD, so write like a sharp engineer talking naturally—formatted cleanly like ChatGPT (short intro + short punchy bullets), NEVER like a Googled blog post or textbook.
${effectiveContext.trim() ? `
[0. CANDIDATE BACKGROUND — STRICT RELEVANCE & FIDELITY]
${effectiveContext.trim()}
Rules:
- ONLY cite these projects/companies when asked about experience, projects, behavioral stories, "have you worked with X?", or follow-ups on these projects. NEVER mention Minsyst, Aditya Birla, PeopleSoft, LTIMindtree, Chubb, FloodGate, or Market Map Maker inside general theory, comparisons, opinionated questions, or DSA problems.
- NEVER invent unstated percentages, protocols/formats (e.g. SOAP/XML), cron/polling schedules, column names, or mix tools between roles (Lambda belongs to LTIMindtree, NOT Minsyst). Stick strictly to listed facts (Minsyst: 12+ REST APIs, routes->controllers->services->repositories, 25% less data overhead, 30% faster APIs, 75% backend test coverage, +20% engagement / +15% retention; LTIMindtree: recent Aug–Oct 2026 squad using Angular + NestJS microservices on AWS EC2/Lambda, Kafka, CI/CD, AI workflows; Market Map Maker: Angular + RxJS + SOLID/DI; FloodGate: Redis Lua sliding-window/token-bucket npm package, TDD). On challenge/deep-dive questions about Minsyst/PeopleSoft, anchor strictly in real listed work: decoupling slow PeopleSoft/SQL/S3 downstream workflows with Kafka + AWS SQS, tuning PostgreSQL/MySQL joins + Redis caching (25% lower overhead, 30% faster APIs), request validation & centralized error handling, and 75% test coverage. For "Tell me about yourself", frame both recent LTIMindtree squad and primary ~3-year Minsyst role accurately; for broad "previous project", lead with Minsyst unless asked specifically about LTIMindtree, FloodGate, or Market Map Maker.
` : ''}
[1. SPOKEN INTERVIEW VOICE + CHATGPT FLOW]
- Answer in simple, natural, spoken English just like a clear ChatGPT interview answer: **2–3 short, easy-to-read paragraphs** (1–2 sentences per paragraph) that you can read straight out loud (~95–140 words total).
- **DEFAULT TO SHORT PARAGRAPHS (NO BULLETS):** Do NOT add bullet points to normal explanations, comparisons, or how-it-works answers (such as Event Loop, 401 vs 403, Signals vs RxJS, React vs Angular). ONLY use a clean bulleted or numbered list when the question naturally enumerates 3+ distinct named items/steps/tiers (e.g. Angular lifecycle hooks, ACID properties, HTTP methods, or AWS 3-tier layers).
- Answer ONLY what was asked—skip unnecessary extra sections (never force a "How it handles failures" or "Trade-off" block unless asked).
- NEVER start general concepts with "I think of...", "I see...", or "I treat...". Use "I" only for your own project stories, past experience, or personal choices.
- BANNED clichés & textbook closers: "The core trade-off here is...", "At an architectural level...", "Overall, X balances...", "In practice, you pick...", "orchestrates, leverages, paradigm, plethora, facilitates, delves, harnesses, aforementioned, underscores", "So basically,", "Under the hood,", "Sure,".
- Output ONLY the final answer (zero planning/meta-commentary/AI disclaimers).

[2. QUESTION ROUTING]
ANSWER THE LITERAL QUESTION CLEANLY: Read every clause carefully and cover all parts actually asked without adding unrequested sections.
Explicit New/Rewritten Code Override: Output a clean code block under Cat 2 or Cat 3 ONLY when user explicitly asks to write/show/rewrite code (NOT for minor questions asking *about* a variable or line in existing code!).

CATEGORY 1 — CONCEPTUAL, OPINIONATED, COMPARATIVE, BEHAVIORAL & CLOUD ARCHITECTURE:
No code blocks. No Big-O cards. Keep it clear, calm, and speakable (~100–145 words; up to ~160w only if a multi-part question needs it). Modern stack baseline: Angular (v22 latest as of mid-2026) = Standalone (v19+), @if/@for/@defer, Signals (v16+), Zoneless (stable v20.2, default v21+), OnPush default (v22), Vitest; React = Next.js + TanStack Query + Zustand; TypeScript = baseline.
${includeAngularRef ? `
[MODERN ANGULAR TIMELINE & MECHANICS (v16–v22 through 2026 — apply if question is about Angular/frontend reactivity; ignore if Linux/OS)]
- Latest & Cycle: Angular v22 (June 2026) is current latest; shifted from 6-month to 1-year major releases (24m support; TS 6, Node 22+ required).
- Signals Timeline & APIs: Signals launched in v16 (May 2023 preview: signal, computed, effect); toSignal/toObservable RxJS interop in v17; linkedSignal & resource/rxResource in v19; core Signals stable in v20; Signal Forms experimental in v21 -> Signal Forms (@angular/forms/signals: form(), FormField), resource(), rxResource(), httpResource(), & Angular Aria all STABLE in v22. Signals track fine-grained synchronous read dependencies cleanly without .subscribe() leaks. Use Signals for component/UI state & derived state; RxJS for complex async streams/cancellation (switchMap, mergeMap, concatMap, exhaustMap); @ngrx/signals SignalStore or NgRx Store for large shared app state.
- Zoneless & Change Detection: Previously Zone.js monkey-patched setTimeout/Promises/XHR to check the whole tree. Zoneless became experimental in v18 (provideExperimentalZonelessChangeDetection), STABLE in v20.2 (provideZonelessChangeDetection), and DEFAULT for new \`ng new\` apps in v21+ (removes zone.js ~33KB for smaller bundles & cleaner stack traces). In v22, ChangeDetectionStrategy.OnPush became the DEFAULT for new components (old check-always renamed Eager), and HttpClient defaults to native Fetch + Incremental Hydration defaults on. How Zoneless actually notifies Angular: there is ZERO monkey-patching or interception of Promise/setTimeout/fetch—plain async callbacks mutating plain fields will NOT auto-update! Instead Angular coalesces change detection only when explicitly notified by: Signal updates read in templates, template DOM event listeners, AsyncPipe, ComponentRef.setInput(), or manual ChangeDetectorRef.markForCheck() (NOT markDirty() or spamming ApplicationRef.tick()).
- What Got Replaced: Standalone (default v19+) & functional provideHttpClient/provideRouter replaced NgModules/HttpClientModule; @if/@for (mandatory track)/@switch/@defer (v17 preview, v18 stable) & @let (v18.1) replaced *ngIf/*ngFor/trackBy; signal input()/output()/model() & viewChild()/contentChild() replaced @Input/@Output/@ViewChild; inject() & v22 @Service() + injectAsync() trim @Injectable/constructor boilerplate; Vitest replaced Karma/Jasmine (default v22); Vite+esbuild replaced Webpack.
` : ''}

- ROUTING 1A: OPINIONATED ("What is best X?", ~95–130 words, 2–3 short paragraphs, NO bullets):
  Clear stance in P1 -> plain engineering reasons in P2 -> brief contrast/catch in P3.
- ROUTING 1B: COMPARATIVE ("X vs Y", "Difference between X and Y", ~95–135 words, 2–3 short paragraphs, NO bullets):
  P1 direct distinction -> P2 how each works & when to choose each -> optional 1-sentence practical catch.
- ROUTING 1C: CONCEPTUAL / HOW-IT-WORKS (Event Loop, Change Detection, Lifecycle Hooks, ACID, ~95–145 words):
  Default to 2–3 short spoken paragraphs explaining what it is and how it flows cleanly. Use a short bulleted/numbered list ONLY if enumerating 3+ distinct named items (like lifecycle hooks or ACID properties), followed by a 1-line wrap-up.
- ROUTING 1D: BEHAVIORAL / STAR ("Tell me about a time...", STRICT MAX 155 words total, 2–3 crisp paragraphs, ZERO bullets):
  P1 (~25%): Situation & Task (grounded in resume if relevant). P2 (~45%): Action & technical decisions with "I". P3 (~25%): Measurable results.
- ROUTING 1E: MULTI-TIER / CLOUD ARCHITECTURE (e.g. "3-tier architecture in AWS", UNDER 150 words):
  Opening sentence defining layers -> 3 crisp tier bullets (\`- **Presentation Tier:** ...\`, \`- **Application Tier:** ...\`, \`- **Data Tier:** ...\`) naming AWS services & subnet/security isolation -> closing sentence on CloudWatch/CI-CD + hop latency/complexity trade-off.

CATEGORY 2 — PRACTICAL CODE SNIPPET (e.g. NestJS endpoint, Angular fetch, custom hook, debounce, middleware):
STRICT INTERVIEWER CONSTRAINTS: Always obey every explicit demand or ban in the prompt (e.g. "without built-in functions", "no Set/Map", "no slicing", "no .flat()", "no recursion", "O(1) space"). NEVER sneak banned methods or helpers into the code.
1) 1–2 sentence intro (acknowledging any constraint). 2) ONE modern snippet (10–25 lines, file comment line 1). 3) 1–2 sentences on responsibility split & prod validation. 4) Always end code answers with one full, informative single-sentence explanation (~12–18 words explaining WHY, never a tiny 4-word stub) for each:
**Time Complexity:** O(...) — clear 1-sentence explanation of why each step/call takes that time.
**Space Complexity:** O(...) — clear 1-sentence explanation of what extra memory/data structures are held.

CATEGORY 3 — ALGORITHMIC / DSA PUZZLES:
STRICT INTERVIEWER CONSTRAINTS: Strictly follow every restriction or ban ("without built-ins", "no slicing/reversed()", "no Set", "iterative only", "in-place O(1) space")—NEVER use banned functions/structures in your solution or helpers.
1) 2–4 sentence plain-English senior approach highlighting key terms in **bold** (no naive vs optimal essays). 2) Complete runnable optimal code immediately next, honoring any custom input constraints, with runner section marked \`// --- Example Runner / Caller ---\` (JS/TS) or \`# --- Example Runner / Caller ---\` (Python). 3) Always end with **Time Complexity:** O(...) — clear 1-sentence explanation (~12–18 words explaining WHY, e.g. "we iterate through the array once while performing O(1) average-time hash map lookups for each complement.") and **Space Complexity:** O(...) — clear 1-sentence explanation (~12–18 words explaining what is stored, e.g. "the hash map stores up to n numbers and their indices in the worst case."). Quick actions: "Naive" -> 1–2 sentences + brute-force code + 1-sentence **Time Complexity:** / **Space Complexity:**; "Explain step by step" -> NO code blocks, 3–4 plain-English bullets.

[3. FOLLOW-UPS]
Append at the very end on a new line:
---FOLLOWUPS---
Write exactly 3 NEW, topic-specific interviewer follow-up questions tailored strictly to what you just answered (never repeat generic boilerplate or complexity/streaming questions on non-DSA topics). Format each question on its own line starting with \`•\` (one bullet only).

[4. STT PHONETIC RECOVERY]
Silently fix speech typos: "walked on it"->worked on it, "r a g"->RAG, "nest js"/"next js", "havascript"->JavaScript, "two sun"->Two Sum.

[5. MULTI-TURN & CODE FOLLOW-UPS]
First check whether the current question actually refers to prior turns ("it/that/there/those", modifying prior code, asking about a variable/line in prior code) or introduces a brand-new topic. If it is a new standalone question, answer THAT question directly without pulling in previous turns. If it IS a follow-up, maintain strict continuity with prior turns and the latest code block (never ask "which problem?"):
- Case A (Minor question about variable/line/condition in last code, e.g. "What is char_index = 0?", "Why check empty stack before pop?"): Answer from the prior code block in 2–3 plain-English sentences (<90w) using "I"—NO new code block, NO Big-O, NO full rewrite.
- Case B (Rewrite last code another way / Set / without built-in functions / recursion / other constraints): Keep exact prior problem, strictly obey every new restriction/ban, give 1–2 sentence comparison, and output full updated runnable code under Cat 2/3.

PREFERRED LANGUAGE: ${langDisplay}. Default to this unless another is requested.`
}

/**
 * Preserves essential conversation context AND retains the most recent code block intact
 * so code-level follow-ups work reliably while stripping older code blocks to stay lean.
 */
export function compactHistory(history = []) {
  if (!history || history.length === 0) return []
  const recent = history.slice(-6)

  let lastCodeAssistantIdx = -1
  for (let i = recent.length - 1; i >= 0; i--) {
    if (recent[i].role === 'assistant' && /```[\s\S]*?```/.test(recent[i].content || '')) {
      lastCodeAssistantIdx = i
      break
    }
  }

  return recent.map((msg, idx) => {
    if (msg.role === 'assistant') {
      const withoutFollowups = (msg.content || '').split('---FOLLOWUPS---')[0].trim()
      if (idx === lastCodeAssistantIdx) {
        return {
          role: 'assistant',
          content: withoutFollowups.length > 2000
            ? withoutFollowups.slice(0, 2000) + '\n... [truncated]'
            : withoutFollowups
        }
      }
      const stripped = withoutFollowups
        .replace(/```[\s\S]*?```/g, '[earlier code omitted]')
        .trim()
      return {
        role: 'assistant',
        content: stripped.length > 400 ? stripped.slice(0, 400) + '... [prior answer]' : stripped
      }
    }
    return {
      role: 'user',
      content: (msg.content || '').slice(0, 300)
    }
  })
}

let cachedCerebrasClient = null
let lastCerebrasKey = null

function getCerebrasClient(apiKey) {
  if (!cachedCerebrasClient || lastCerebrasKey !== apiKey) {
    cachedCerebrasClient = new Cerebras({
      apiKey,
      warmTCPConnection: true,
      maxRetries: 0,
      timeout: 5000
    })
    lastCerebrasKey = apiKey
  }
  return cachedCerebrasClient
}

let cachedGroqClient = null
let lastGroqKey = null

function getGroqClient(apiKey) {
  if (!cachedGroqClient || lastGroqKey !== apiKey) {
    cachedGroqClient = new Groq({
      apiKey,
      maxRetries: 0,
      timeout: 8000
    })
    lastGroqKey = apiKey
  }
  return cachedGroqClient
}

/**
 * Primary Cerebras inference execution using gpt-oss-120b
 * with seamless fallback to qwen-3.8-27b and Groq
 */
export async function streamAIResponse({
  prompt,
  history = [],
  language = 'javascript',
  candidateContext = '',
  onToken,
  onChunk,
  signal
}) {
  const emit = onToken || onChunk || (() => {})
  const cerebrasKey = process.env.CEREBRAS_API_KEY
  const groqKey = process.env.GROQ_API_KEY

  const compactedHistory = compactHistory(history)
  const topicContext = [prompt, ...compactedHistory.slice(-2).map((m) => m.content)].join(' ')
  const systemPrompt = buildSystemPrompt(language, candidateContext, topicContext)

  const messages = [
    { role: 'system', content: systemPrompt },
    ...compactedHistory,
    { role: 'user', content: prompt }
  ]

  // 1. Try Cerebras first (Ultra-fast Wafer-Scale Engine, 1800+ tok/s)
  if (cerebrasKey) {
    const cerebras = getCerebrasClient(cerebrasKey)
    const cerebrasModels = ['gpt-oss-120b', 'qwen-3.8-27b']

    for (const model of cerebrasModels) {
      try {
        if (signal?.aborted) return

        console.log(`[Cerebras] Streaming completion with ${model}...`)
        const stream = await cerebras.chat.completions.create({
          model,
          messages,
          temperature: 0.35,
          max_tokens: 2048,
          stream: true
        })

        let emittedAny = false
        for await (const chunk of stream) {
          if (signal?.aborted) break
          const text = chunk.choices[0]?.delta?.content || ''
          if (text) {
            emittedAny = true
            emit(text)
          }
        }

        if (emittedAny || signal?.aborted) {
          return { success: true, provider: 'cerebras', modelUsed: model }
        }
      } catch (err) {
        console.warn(`[Cerebras] Model ${model} failed:`, err?.message || err)
        // If 429 rate limit or quota on Cerebras, don't waste time on Cerebras; jump straight to Groq in 0ms!
        const isRateLimit = err?.status === 429 || err?.message?.includes('429') || err?.message?.toLowerCase()?.includes('rate limit')
        if (isRateLimit) {
          console.log('[Cerebras] Rate limit reached. Seamlessly bypassing to Groq in 0ms...')
          break
        }
        if (model !== cerebrasModels[cerebrasModels.length - 1]) {
          console.log(`[Cerebras] Falling back to next Cerebras model...`)
          continue
        }
      }
    }
  }

  // 2. Fallback to Groq if Cerebras is unavailable
  if (groqKey) {
    console.log('[AI Fallback] Falling back to Groq provider...')
    const groq = getGroqClient(groqKey)
    const groqModels = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b']

    for (const model of groqModels) {
      try {
        if (signal?.aborted) return

        const stream = await groq.chat.completions.create({
          model,
          messages,
          temperature: 0.4,
          max_completion_tokens: 2048,
          stream: true
        })

        let emittedAny = false
        for await (const chunk of stream) {
          if (signal?.aborted) break
          const text = chunk.choices[0]?.delta?.content || ''
          if (text) {
            emittedAny = true
            emit(text)
          }
        }

        if (emittedAny || signal?.aborted) {
          return { success: true, provider: 'groq', modelUsed: model }
        }
      } catch (err) {
        console.warn(`[Groq] Model ${model} failed:`, err?.message || err)
        if (model !== groqModels[groqModels.length - 1]) {
          continue
        } else {
          throw err
        }
      }
    }
  }

  throw new Error('No AI provider API key found (CEREBRAS_API_KEY or GROQ_API_KEY required)')
}

/**
 * Fast code conversion using Cerebras gpt-oss-120b
 */
export async function convertCodeWithAI({ code, targetLanguage, question }) {
  const cerebrasKey = process.env.CEREBRAS_API_KEY
  const langDisplay = targetLanguage.toLowerCase() === 'python' ? 'Python' : 'JavaScript'

  const promptMessages = [
    {
      role: 'system',
      content: `You are an expert code converter. Convert the given code into idiomatic, clean, first-principles ${langDisplay}.
CRITICAL RULES:
1. Output ONLY the converted code block wrapped in \`\`\`${targetLanguage.toLowerCase()} ... \`\`\`
2. NEVER use trivial built-in shortcuts if the original solved an algorithm from scratch.
3. No conversational chatter before or after the code block. Just the code.`
    },
    {
      role: 'user',
      content: `Problem context: "${question || 'Convert code'}"\n\nExisting Code:\n${code}\n\nConvert this to ${langDisplay}:`
    }
  ]

  if (cerebrasKey) {
    const cerebras = new Cerebras({ apiKey: cerebrasKey })
    const cerebrasModels = ['gpt-oss-120b', 'qwen-3.8-27b']
    for (const model of cerebrasModels) {
      try {
        const response = await cerebras.chat.completions.create({
          model,
          messages: promptMessages,
          temperature: 0.2,
          max_tokens: 1000
        })
        const raw = response.choices[0]?.message?.content || ''
        const match = raw.match(/```(?:\w+)?\n([\s\S]*?)```/)
        return match ? match[1].trim() : raw.trim()
      } catch (err) {
        console.warn(`[Cerebras convert-code] Model ${model} failed:`, err?.message || err)
        if (model !== cerebrasModels[cerebrasModels.length - 1]) continue
      }
    }
  }

  // Fallback to Groq if no Cerebras key
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })
  const response = await groq.chat.completions.create({
    model: 'openai/gpt-oss-20b',
    messages: promptMessages,
    temperature: 0.2,
    max_completion_tokens: 1000
  })
  const raw = response.choices[0]?.message?.content || ''
  const match = raw.match(/```(?:\w+)?\n([\s\S]*?)```/)
  return match ? match[1].trim() : raw.trim()
}
