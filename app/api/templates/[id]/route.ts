import { NextRequest, NextResponse } from 'next/server';
import { getTemplateManager } from '@/lib/template-manager';
import { getDataBinder } from '@/lib/data-binder';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// GET /api/templates/[id] - Get a specific template
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const bindData = searchParams.get('bind') === 'true';

    const templateManager = getTemplateManager();
    const template = await templateManager.getTemplate(id);

    if (!template) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      );
    }

    if (bindData) {
      // Return template with mock data bound
      const dataBinder = getDataBinder();
      const boundCode = dataBinder.bindTemplate(template);
      return NextResponse.json({ template, boundCode });
    }

    return NextResponse.json({ template });
  } catch (error) {
    console.error('Error in GET /api/templates/[id]:', error);
    return NextResponse.json(
      { error: 'Failed to fetch template' },
      { status: 500 }
    );
  }
}

// PATCH /api/templates/[id] - Update a template
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const updates = await request.json();

    const templateManager = getTemplateManager();
    const template = await templateManager.updateTemplate(id, updates);

    if (!template) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ template });
  } catch (error) {
    console.error('Error in PATCH /api/templates/[id]:', error);
    return NextResponse.json(
      { error: 'Failed to update template' },
      { status: 500 }
    );
  }
}
