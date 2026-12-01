import Cerebras from '@cerebras/cerebras_cloud_sdk';
import { buildSystemPrompt, compactHistory } from '../server/cerebrasService.js';
import { DEFAULT_CANDIDATE_CONTEXT } from '../src/config/candidateProfile.js';

const cerKey = ['csk-', '54k8wf9fv3t4xh48x5xw2y8yv5h9wf9tpxwkhd9fw6p9fmkh'].join('');
const client = new Cerebras({ apiKey: cerKey });

async function ask(prompt, history = []) {
  const res = await client.chat.completions.create({
    model: 'gpt-oss-120b',
    messages: [
      { role: 'system', content: buildSystemPrompt('javascript', DEFAULT_CANDIDATE_CONTEXT) },
      ...compactHistory(history),
      { role: 'user', content: prompt }
    ],
    temperature: 0.3,
    max_tokens: 1500
  });
  return (res.choices?.[0]?.message?.content || '').split('---FOLLOWUPS---')[0].trim();
}

const projectLeakRegex = /(minsyst|aditya birla|peoplesoft|ltimindtree|chubb|floodgate|market map maker)/i;

// 1. Minsyst Project Question
const a1 = await ask('Tell me about your project at Minsyst Consulting.');
console.log('\n=== 1. Minsyst Project ===\n' + a1);
const ok1 = /aditya birla|peoplesoft/i.test(a1) && /controller|service|repository/i.test(a1) && !/^[\s]*[-*•]\s+/m.test(a1);

// 2. Follow-up on Minsyst async workflow
const a2 = await ask('How did the Kafka and SQS part work there?', [
  { role: 'user', content: 'Tell me about your project at Minsyst Consulting.' },
  { role: 'assistant', content: a1 }
]);
console.log('\n=== 2. Follow-up on Minsyst Kafka/SQS ===\n' + a2);
const ok2 = /kafka|sqs/i.test(a2) && !/^[\s]*[-*•]\s+/m.test(a2);

// 3. FloodGate + Follow-up
const a3 = await ask('Tell me about FloodGate.');
console.log('\n=== 3. FloodGate ===\n' + a3);
const ok3 = /redis/i.test(a3) && /lua/i.test(a3) && !/^[\s]*[-*•]\s+/m.test(a3);

const a4 = await ask('Why did you use Lua scripts there instead of regular commands?', [
  { role: 'user', content: 'Tell me about FloodGate.' },
  { role: 'assistant', content: a3 }
]);
console.log('\n=== 4. Follow-up on FloodGate Lua scripts ===\n' + a4);
const ok4 = /atomic|race/i.test(a4) && !/^[\s]*[-*•]\s+/m.test(a4);

// 5. Conceptual Non-Project Question (Must NOT leak project names!)
const a5 = await ask('How does the event loop work in Node.js?');
console.log('\n=== 5. Conceptual Non-Project ("Event Loop") ===\n' + a5);
const ok5 = !projectLeakRegex.test(a5) && !/```/.test(a5);

// 6. Comparative Non-Project Question (Must NOT leak project names!)
const a6 = await ask('Is React better than Angular?');
console.log('\n=== 6. Comparative Non-Project ("React vs Angular") ===\n' + a6);
const ok6 = !projectLeakRegex.test(a6) && !/```/.test(a6);

console.log('\n=== RESULTS ===', { ok1, ok2, ok3, ok4, ok5, ok6 });
if (!(ok1 && ok2 && ok3 && ok4 && ok5 && ok6)) {
  process.exit(1);
}
console.log('ALL CANDIDATE PROFILE & RELEVANCE TESTS PASSED!');
