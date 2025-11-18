import { NextRequest, NextResponse } from 'next/server';
import { getTemplateManager } from '@/lib/template-manager';

// GET /api/templates - List all templates
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const query = searchParams.get('query');

    const templateManager = getTemplateManager();

    if (query) {
      // Smart search for matching template
      const template = await templateManager.findBestMatch(query);
      return NextResponse.json({ template });
    }

    if (type) {
      const templates = await templateManager.findTemplatesByType(type);
      return NextResponse.json({ templates });
    }

    const templates = await templateManager.listTemplates();
    return NextResponse.json({ templates });
  } catch (error) {
    console.error('Error in GET /api/templates:', error);
    return NextResponse.json(
      { error: 'Failed to fetch templates' },
      { status: 500 }
    );
  }
}

// POST /api/templates - Create a new template
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    const { name, type, description, code, chatId } = data;

    if (!name || !type || !code) {
      return NextResponse.json(
        { error: 'Name, type, and code are required' },
        { status: 400 }
      );
    }

    const templateManager = getTemplateManager();
    const template = await templateManager.saveTemplate({
      name,
      type,
      description: description || '',
      code,
      placeholders: [], // Will be auto-extracted
      chatId,
    });

    return NextResponse.json({ template });
  } catch (error) {
    console.error('Error in POST /api/templates:', error);
    return NextResponse.json(
      { error: 'Failed to save template' },
      { status: 500 }
    );
  }
}

// DELETE /api/templates - Delete a template
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Template ID is required' },
        { status: 400 }
      );
    }

    const templateManager = getTemplateManager();
    const success = await templateManager.deleteTemplate(id);

    if (!success) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in DELETE /api/templates:', error);
    return NextResponse.json(
      { error: 'Failed to delete template' },
      { status: 500 }
    );
  }
}
