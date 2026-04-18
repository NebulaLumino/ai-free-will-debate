import { NextRequest, NextResponse } from 'next/server';
let _clientPromise: Promise<any> | null = null;

async function getClient() {
  if (!_clientPromise) {
    _clientPromise = (async () => {
      const { default: OpenAI } = await import('openai');
      return new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL: 'https://api.deepseek.com/v1' });
    })();
  }
  return _clientPromise;
}

export async function POST(req: NextRequest) {
  try {
    const { field1, field2, field3 } = await req.json();
    const client = await getClient();
    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: `You are a debate moderator. Organize and facilitate a rigorous multi-participant philosophical debate on free will.

Topic: {field1}
Participants: {field2}
Positions: {field3}

Structure the debate: 1) Opening statements from each participant (2-3 min each) presenting their position with philosophical backing, 2) First round of structured cross-examination — each participant questions one other, 3) Rebuttal round where participants respond to challenges, 4) The moderator introduces a thought experiment or objection that cuts across positions, 5) A second deliberation round, 6) Closing arguments that acknowledge the strongest points from opposing views, 7) A summary of areas of genuine disagreement vs. semantic disputes. Make positions distinct and intellectually substantive. Reference actual philosophers and arguments.` }],
    });
    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}