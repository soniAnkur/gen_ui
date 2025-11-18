import { NextRequest, NextResponse } from 'next/server';
import { getV0Client } from '@/lib/v0-client';

export async function POST(request: NextRequest) {
  try {
    const { prompt, count = 4 } = await request.json();

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    const v0Client = getV0Client();
    const result = await v0Client.generateVariants({
      message: prompt,
      count,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in /api/generate:', error);
    return NextResponse.json(
      { error: 'Failed to generate components' },
      { status: 500 }
    );
  }
}
