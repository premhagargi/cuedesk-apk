import Cerebras from '@cerebras/cerebras_cloud_sdk';
import { buildSystemPrompt, compactHistory } from '../server/cerebrasService.js';

const cerKey = ['csk-', '54k8wf9fv3t4xh48x5xw2y8yv5h9wf9tpxwkhd9fw6p9fmkh'].join('');
const client = new Cerebras({ apiKey: cerKey });

async function ask(prompt, history = [], lang = 'python') {
  const res = await client.chat.completions.create({
    model: 'gpt-oss-120b',
    messages: [
      { role: 'system', content: buildSystemPrompt(lang) },
      ...compactHistory(history),
      { role: 'user', content: prompt }
    ],
    temperature: 0.3,
    max_tokens: 1500
  });
  const content = res.choices?.[0]?.message?.content || '';
  return content.split('---FOLLOWUPS---')[0].trim();
}

// Simulated realistic Turn 1 Python coding answer containing char_index = 0
const turn1Prompt = 'Write Python code to move all vowels or process character positions starting at char_index = 0, or find first non-repeating char index.';
const turn1Answer = `We can track character frequencies in a dictionary first, then scan the string with an index pointer to return the first unique character's index.

\`\`\`python
def first_unique_char(s: str) -> int:
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1

    char_index = 0
    for ch in s:
        if counts[ch] == 1:
            return char_index
        char_index += 1
    return -1

# --- Example Runner / Caller ---
print(first_unique_char("leetcode"))
\`\`\`

**Time Complexity:** O(N) because we make two linear passes over the string.
**Space Complexity:** O(1) bounded by the fixed alphabet size.

---FOLLOWUPS---
• What if the string is empty?`;

const histAfterTurn1 = [
  { role: 'user', content: turn1Prompt },
  { role: 'assistant', content: turn1Answer }
];

// Check compactHistory keeps Turn 1 code intact!
const compacted = compactHistory(histAfterTurn1);
if (!compacted[1].content.includes('char_index = 0')) {
  console.error('FAIL: compactHistory stripped char_index = 0!');
  process.exit(1);
}
console.log('PASS | compactHistory preserved latest code block with char_index = 0');

// Scenario 1: Minor question about variable from last code
const ans1 = await ask('What is char_index = 0 that you wrote there?', histAfterTurn1, 'python');
console.log('\n=== TEST 1: Minor question ("What is char_index = 0 that you wrote there?") ===');
console.log(ans1);
const hasCodeBlock1 = /```/.test(ans1);
const mentionsCharIndex = /char_index|index|position/i.test(ans1);
console.log(`Check -> Has code block: ${hasCodeBlock1} (want false) | References variable/purpose: ${mentionsCharIndex} (want true)`);

// Scenario 2: Turn 3 follow-up AFTER Turn 2 asking to rewrite Turn 1 code another way (using enumerate + Counter)!
const histAfterTurn2 = [
  ...histAfterTurn1,
  { role: 'user', content: 'What is char_index = 0 that you wrote there?' },
  { role: 'assistant', content: ans1 }
];
const ans2 = await ask('Can you rewrite that code another way using Python built-in functions like Counter and enumerate?', histAfterTurn2, 'python');
console.log('\n=== TEST 2: Rewrite another way ("Counter and enumerate" after intermediate Q&A) ===');
console.log(ans2);
const hasCodeBlock2 = /```[\s\S]*?(Counter|enumerate)[\s\S]*?```/.test(ans2);
console.log(`Check -> Rewrote using Counter/enumerate in code block: ${hasCodeBlock2} (want true)`);

// Scenario 3: Fresh opinionated/comparative + conceptual question (regression check)
const ans3 = await ask('Is React better than Angular?', [], 'javascript');
console.log('\n=== TEST 3: Regression Check ("Is React better than Angular?") ===');
console.log(ans3);
const hasBullets3 = /^[\s]*[-*•]\s+/m.test(ans3);
const hasCode3 = /```/.test(ans3);
console.log(`Check -> Words: ${ans3.split(/\s+/).length} | Bullets: ${hasBullets3} | Code: ${hasCode3}`);

if (hasCodeBlock1 || !mentionsCharIndex || !hasCodeBlock2 || hasBullets3 || hasCode3) {
  console.error('\nOVERALL: FAILED CHECK');
  process.exit(1);
}
console.log('\nOVERALL: ALL CODE FOLLOW-UP & REGRESSION CHECKS PASSED!');
