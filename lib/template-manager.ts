import fs from 'fs/promises';
import path from 'path';

export interface TemplatePlaceholder {
  key: string;
  type: 'string' | 'number' | 'image' | 'array' | 'object';
  description?: string;
}

export interface Template {
  id: string;
  name: string;
  type: string; // e.g., 'employee-card', 'flight-details'
  description: string;
  code: string;
  placeholders: TemplatePlaceholder[];
  createdAt: string;
  updatedAt: string;
  chatId?: string; // V0 chat ID for this template
}

export interface TemplateMetadata {
  type: string;
  keywords: string[];
  examples: string[];
}

const TEMPLATES_DIR = path.join(process.cwd(), 'templates');

export class TemplateManager {
  /**
   * Ensure templates directory exists
   */
  private async ensureTemplatesDir(): Promise<void> {
    try {
      await fs.access(TEMPLATES_DIR);
    } catch {
      await fs.mkdir(TEMPLATES_DIR, { recursive: true });
    }
  }

  /**
   * Extract placeholders from component code
   * Supports patterns like {{placeholder}}, {placeholder}, or $placeholder
   */
  private extractPlaceholders(code: string): TemplatePlaceholder[] {
    const placeholders = new Set<string>();

    // Match {{placeholder}} pattern
    const pattern1 = /\{\{([^}]+)\}\}/g;
    // Match {placeholder} in JSX (but not CSS/objects)
    const pattern2 = /\{([a-zA-Z_$][a-zA-Z0-9_$]*)\}/g;

    let match;

    while ((match = pattern1.exec(code)) !== null) {
      placeholders.add(match[1].trim());
    }

    // For second pattern, we need to be more careful
    // Only extract if it looks like a variable, not a CSS property
    while ((match = pattern2.exec(code)) !== null) {
      const placeholder = match[1].trim();
      // Skip common React/JS keywords
      if (!['children', 'className', 'style', 'key', 'ref'].includes(placeholder)) {
        placeholders.add(placeholder);
      }
    }

    return Array.from(placeholders).map(key => ({
      key,
      type: this.inferPlaceholderType(key),
    }));
  }

  /**
   * Infer placeholder type from its name
   */
  private inferPlaceholderType(key: string): TemplatePlaceholder['type'] {
    const lowerKey = key.toLowerCase();

    if (lowerKey.includes('image') || lowerKey.includes('photo') || lowerKey.includes('avatar') || lowerKey.includes('picture')) {
      return 'image';
    }
    if (lowerKey.includes('count') || lowerKey.includes('number') || lowerKey.includes('age') || lowerKey.includes('id')) {
      return 'number';
    }
    if (lowerKey.includes('list') || lowerKey.includes('items') || lowerKey.includes('array')) {
      return 'array';
    }
    if (lowerKey.includes('data') || lowerKey.includes('details') || lowerKey.includes('info')) {
      return 'object';
    }

    return 'string';
  }

  /**
   * Save a template
   */
  async saveTemplate(template: Omit<Template, 'id' | 'createdAt' | 'updatedAt'>): Promise<Template> {
    await this.ensureTemplatesDir();

    const id = `${template.type}-${Date.now()}`;
    const now = new Date().toISOString();

    // Extract placeholders if not provided
    const placeholders = template.placeholders.length > 0
      ? template.placeholders
      : this.extractPlaceholders(template.code);

    const fullTemplate: Template = {
      ...template,
      id,
      placeholders,
      createdAt: now,
      updatedAt: now,
    };

    const filePath = path.join(TEMPLATES_DIR, `${id}.json`);
    await fs.writeFile(filePath, JSON.stringify(fullTemplate, null, 2), 'utf-8');

    return fullTemplate;
  }

  /**
   * Get a template by ID
   */
  async getTemplate(id: string): Promise<Template | null> {
    try {
      const filePath = path.join(TEMPLATES_DIR, `${id}.json`);
      const content = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(content) as Template;
    } catch {
      return null;
    }
  }

  /**
   * List all templates
   */
  async listTemplates(): Promise<Template[]> {
    await this.ensureTemplatesDir();

    try {
      const files = await fs.readdir(TEMPLATES_DIR);
      const templates: Template[] = [];

      for (const file of files) {
        if (file.endsWith('.json')) {
          const content = await fs.readFile(path.join(TEMPLATES_DIR, file), 'utf-8');
          templates.push(JSON.parse(content) as Template);
        }
      }

      return templates.sort((a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
    } catch {
      return [];
    }
  }

  /**
   * Find templates by type
   */
  async findTemplatesByType(type: string): Promise<Template[]> {
    const templates = await this.listTemplates();
    return templates.filter(t => t.type === type);
  }

  /**
   * Smart template matching based on query
   * Returns the best matching template for a given query
   */
  async findBestMatch(query: string): Promise<Template | null> {
    const templates = await this.listTemplates();
    if (templates.length === 0) return null;

    const queryLower = query.toLowerCase();
    let bestMatch: Template | null = null;
    let highestScore = 0;

    for (const template of templates) {
      let score = 0;

      // Check type match
      if (queryLower.includes(template.type.toLowerCase())) {
        score += 10;
      }

      // Check name match
      if (queryLower.includes(template.name.toLowerCase())) {
        score += 8;
      }

      // Check description match
      const descWords = template.description.toLowerCase().split(' ');
      for (const word of descWords) {
        if (queryLower.includes(word) && word.length > 3) {
          score += 2;
        }
      }

      if (score > highestScore) {
        highestScore = score;
        bestMatch = template;
      }
    }

    // Only return if we have a reasonable match (score > 5)
    return highestScore > 5 ? bestMatch : null;
  }

  /**
   * Delete a template
   */
  async deleteTemplate(id: string): Promise<boolean> {
    try {
      const filePath = path.join(TEMPLATES_DIR, `${id}.json`);
      await fs.unlink(filePath);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Update a template
   */
  async updateTemplate(id: string, updates: Partial<Template>): Promise<Template | null> {
    const template = await this.getTemplate(id);
    if (!template) return null;

    const updatedTemplate: Template = {
      ...template,
      ...updates,
      id, // Preserve ID
      createdAt: template.createdAt, // Preserve creation date
      updatedAt: new Date().toISOString(),
    };

    const filePath = path.join(TEMPLATES_DIR, `${id}.json`);
    await fs.writeFile(filePath, JSON.stringify(updatedTemplate, null, 2), 'utf-8');

    return updatedTemplate;
  }
}

// Singleton instance
let templateManagerInstance: TemplateManager | null = null;

export function getTemplateManager(): TemplateManager {
  if (!templateManagerInstance) {
    templateManagerInstance = new TemplateManager();
  }
  return templateManagerInstance;
}

export default TemplateManager;
