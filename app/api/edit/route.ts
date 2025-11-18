import { NextRequest, NextResponse } from 'next/server';
import { getV0Client } from '@/lib/v0-client';

export async function POST(request: NextRequest) {
  try {
    const { chatId, componentCode, editPrompt } = await request.json();

    if (!chatId || !componentCode || !editPrompt) {
      return NextResponse.json(
        { error: 'chatId, componentCode, and editPrompt are required' },
        { status: 400 }
      );
    }

    const v0Client = getV0Client();
    const updatedCode = await v0Client.editComponent(chatId, componentCode, editPrompt);

    return NextResponse.json({ updatedCode });
  } catch (error) {
    console.error('Error in /api/edit:', error);
    return NextResponse.json(
      { error: 'Failed to edit component' },
      { status: 500 }
    );
  }
}
