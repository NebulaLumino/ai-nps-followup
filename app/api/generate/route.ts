import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { npsData } = await req.json();
    if (!npsData?.trim()) {
      return NextResponse.json({ error: 'NPS data is required' }, { status: 400 });
    }
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'OPENAI_API_KEY not set' }, { status: 500 });
    const OpenAI = (await import('openai')).default;
    const openai = new OpenAI({ apiKey, baseURL: 'https://api.deepseek.com/v1' });
    const completion = await openai.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: `You are an expert customer success and NPS follow-up specialist. For each detractor NPS entry provided, generate a personalized follow-up message strategy.

For each detractor, deliver:
1. **Detractor Profile** — NPS score (0-6), frustration level (Low/Medium/High), and primary pain point theme
2. **Message Tone** — How to approach this person (empathetic/apologetic/action-oriented)
3. **Subject Line** — Compelling email subject line options (3 variants)
4. **Personalized Email Body** — Warm, specific, actionable follow-up that:
   - Acknowledges their specific complaint directly
   - Takes ownership where appropriate
   - Offers a concrete next step or compensation if warranted
   - Doesn't sound corporate or scripted
5. **Delivery Timing** — when to send (immediate/24h/48h)
6. **Secondary Channel** — should this also get a phone call, SMS, or LinkedIn DM?

Also provide an overall **Batch Strategy Summary**: how to prioritize outreach across all detractors, and a recommended compensation budget tier for each score range.

Format with clear headers. Be human, warm, and specific — no generic corporate speak.`,
        },
        { role: 'user', content: `Generate personalized follow-up messages for these detractors:\n\n${npsData}` },
      ],
      temperature: 0.5,
    });
    const result = completion.choices[0]?.message?.content;
    if (!result) throw new Error('No response');
    return NextResponse.json({ result });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Internal error' }, { status: 500 });
  }
}
