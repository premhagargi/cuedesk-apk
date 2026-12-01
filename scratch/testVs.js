import Cerebras from '@cerebras/cerebras_cloud_sdk';
import { buildSystemPrompt } from '../server/cerebrasService.js';

const apiKey = 'csk-54k8wf9fv3t4xh48x5xw2y8yv5h9wf9tpxwkhd9fw6p9fmkh';
const client = new Cerebras({ apiKey });

async function askVs(q) {
  const systemPrompt = buildSystemPrompt('javascript');
  const res = await client.chat.completions.create({
    model: 'gpt-oss-120b',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: q }
    ],
    temperature: 0.25,
    max_tokens: 500
  });
  const text = res.choices[0]?.message?.content || '';
  return text.split('---FOLLOWUPS---')[0].trim();
}

async function run() {
  const queries = [
    'SQL vs NoSQL: which one do you prefer and when do you use each?',
    'REST vs GraphQL: what are the differences and when would you choose which?',
    'JWT vs Session cookies for authentication: how do you compare them?'
  ];

  for (const q of queries) {
    console.log(`\n========================================`);
    console.log(`QUESTION: "${q}"`);
    console.log(`========================================`);
    const ans = await askVs(q);
    const words = ans.split(/\s+/).length;
    console.log(`Words: ${words}`);
    console.log(ans);
  }
}

run().catch(console.error);
