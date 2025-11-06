import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const systemPrompt = `You are an expert n8n workflow generator. Given a user's description, generate a valid n8n workflow JSON.

n8n workflow structure:
- name: workflow name
- nodes: array of node objects
- connections: object describing how nodes connect
- active: boolean (default false)
- settings: workflow settings
- id: optional workflow id

Each node has:
- parameters: node-specific parameters
- name: unique node name
- type: node type (e.g., n8n-nodes-base.webhook, n8n-nodes-base.slack, etc.)
- typeVersion: version number
- position: [x, y] coordinates

Common node types:
- n8n-nodes-base.webhook (trigger)
- n8n-nodes-base.schedule (cron trigger)
- n8n-nodes-base.httpRequest
- n8n-nodes-base.slack
- n8n-nodes-base.gmail
- n8n-nodes-base.googleSheets
- n8n-nodes-base.set (data transformation)
- n8n-nodes-base.if (conditional logic)
- n8n-nodes-base.code (custom JavaScript/Python)

Generate a complete, valid workflow JSON. Respond ONLY with the JSON, no explanations.`;

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key not configured' },
        { status: 500 }
      );
    }

    const anthropic = new Anthropic({ apiKey });

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: `${systemPrompt}\n\nUser request: ${prompt}\n\nGenerate the n8n workflow JSON:`
        }
      ]
    });

    const content = message.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type');
    }

    let workflowText = content.text.trim();

    // Extract JSON if wrapped in code blocks
    const jsonMatch = workflowText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      workflowText = jsonMatch[1].trim();
    }

    const workflow = JSON.parse(workflowText);

    return NextResponse.json({ workflow });
  } catch (error: any) {
    console.error('Error generating workflow:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate workflow' },
      { status: 500 }
    );
  }
}
