import { Template, TemplatePlaceholder } from './template-manager';

export interface MockDataGeneratorOptions {
  seed?: number;
}

export class DataBinder {
  /**
   * Replace placeholders in component code with actual data
   */
  bindData(code: string, data: Record<string, any>): string {
    let boundCode = code;

    // Replace {{placeholder}} pattern
    for (const [key, value] of Object.entries(data)) {
      const pattern1 = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      const pattern2 = new RegExp(`\\{${key}\\}`, 'g');

      const stringValue = this.formatValue(value);

      boundCode = boundCode.replace(pattern1, stringValue);
      // Be careful with second pattern - only replace in JSX context
      boundCode = boundCode.replace(pattern2, stringValue);
    }

    return boundCode;
  }

  /**
   * Format a value for insertion into code
   */
  private formatValue(value: any): string {
    if (typeof value === 'string') {
      return value;
    }
    if (typeof value === 'number') {
      return String(value);
    }
    if (Array.isArray(value)) {
      return JSON.stringify(value);
    }
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value);
    }
    return String(value);
  }

  /**
   * Generate mock data for template placeholders
   */
  generateMockData(placeholders: TemplatePlaceholder[], context?: string): Record<string, any> {
    const mockData: Record<string, any> = {};

    for (const placeholder of placeholders) {
      mockData[placeholder.key] = this.generateMockValue(placeholder, context);
    }

    return mockData;
  }

  /**
   * Generate a single mock value based on placeholder type and key
   */
  private generateMockValue(placeholder: TemplatePlaceholder, context?: string): any {
    const key = placeholder.key.toLowerCase();

    switch (placeholder.type) {
      case 'string':
        return this.generateMockString(key, context);
      case 'number':
        return this.generateMockNumber(key);
      case 'image':
        return this.generateMockImage(key);
      case 'array':
        return this.generateMockArray(key, context);
      case 'object':
        return this.generateMockObject(key, context);
      default:
        return 'Sample Data';
    }
  }

  /**
   * Generate mock string based on key patterns
   */
  private generateMockString(key: string, context?: string): string {
    // Employee-related
    if (key.includes('name')) {
      return 'John Doe';
    }
    if (key.includes('email')) {
      return 'john.doe@example.com';
    }
    if (key.includes('title') || key.includes('role') || key.includes('position')) {
      return 'Senior Software Engineer';
    }
    if (key.includes('department')) {
      return 'Engineering';
    }
    if (key.includes('phone')) {
      return '+1 (555) 123-4567';
    }

    // Flight-related
    if (key.includes('airline')) {
      return 'United Airlines';
    }
    if (key.includes('flight') && key.includes('number')) {
      return 'UA1234';
    }
    if (key.includes('departure') || key.includes('from')) {
      return 'San Francisco (SFO)';
    }
    if (key.includes('arrival') || key.includes('to') || key.includes('destination')) {
      return 'New York (JFK)';
    }
    if (key.includes('gate')) {
      return 'A12';
    }
    if (key.includes('seat')) {
      return '23A';
    }

    // Date/Time
    if (key.includes('date')) {
      return new Date().toLocaleDateString();
    }
    if (key.includes('time')) {
      return '10:30 AM';
    }

    // Status
    if (key.includes('status')) {
      return 'Active';
    }

    // Description
    if (key.includes('description') || key.includes('desc')) {
      return 'This is a sample description for the component.';
    }

    return 'Sample Text';
  }

  /**
   * Generate mock number based on key patterns
   */
  private generateMockNumber(key: string): number {
    if (key.includes('id')) {
      return Math.floor(Math.random() * 10000);
    }
    if (key.includes('age')) {
      return Math.floor(Math.random() * 40) + 25;
    }
    if (key.includes('count') || key.includes('total')) {
      return Math.floor(Math.random() * 100);
    }
    if (key.includes('score') || key.includes('rating')) {
      return Math.floor(Math.random() * 5) + 1;
    }
    if (key.includes('price') || key.includes('cost')) {
      return Math.floor(Math.random() * 1000);
    }
    if (key.includes('percentage') || key.includes('percent')) {
      return Math.floor(Math.random() * 100);
    }

    return 42;
  }

  /**
   * Generate mock image URL
   */
  private generateMockImage(key: string): string {
    if (key.includes('avatar') || key.includes('profile') || key.includes('photo')) {
      return `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70)}`;
    }
    if (key.includes('logo')) {
      return 'https://via.placeholder.com/150x50?text=Logo';
    }

    // Default placeholder image
    const width = 300;
    const height = 200;
    return `https://via.placeholder.com/${width}x${height}?text=${encodeURIComponent(key)}`;
  }

  /**
   * Generate mock array
   */
  private generateMockArray(key: string, context?: string): any[] {
    const length = Math.floor(Math.random() * 3) + 2; // 2-4 items

    if (key.includes('performance') || key.includes('history')) {
      return Array.from({ length }, (_, i) => ({
        date: `2024-${String(12 - i).padStart(2, '0')}-01`,
        score: Math.floor(Math.random() * 30) + 70,
      }));
    }

    if (key.includes('case') || key.includes('ticket')) {
      return Array.from({ length }, (_, i) => ({
        id: `CASE-${1000 + i}`,
        title: `Support Case ${i + 1}`,
        status: i === 0 ? 'Open' : 'Closed',
      }));
    }

    if (key.includes('leave') || key.includes('absence')) {
      return Array.from({ length }, (_, i) => ({
        type: i === 0 ? 'Vacation' : 'Sick Leave',
        date: `2024-${String(12 - i).padStart(2, '0')}-15`,
        days: Math.floor(Math.random() * 5) + 1,
      }));
    }

    // Default array of strings
    return Array.from({ length }, (_, i) => `Item ${i + 1}`);
  }

  /**
   * Generate mock object
   */
  private generateMockObject(key: string, context?: string): Record<string, any> {
    if (key.includes('performance')) {
      return {
        overall: 4.5,
        communication: 5,
        technical: 4,
        leadership: 4.5,
      };
    }

    if (key.includes('address')) {
      return {
        street: '123 Main St',
        city: 'San Francisco',
        state: 'CA',
        zip: '94105',
      };
    }

    if (key.includes('contact')) {
      return {
        email: 'contact@example.com',
        phone: '+1 (555) 123-4567',
      };
    }

    // Default object
    return {
      key1: 'value1',
      key2: 'value2',
    };
  }

  /**
   * Bind data to a template
   */
  bindTemplate(template: Template, data?: Record<string, any>): string {
    const bindData = data || this.generateMockData(template.placeholders, template.type);
    return this.bindData(template.code, bindData);
  }
}

// Singleton instance
let dataBinderInstance: DataBinder | null = null;

export function getDataBinder(): DataBinder {
  if (!dataBinderInstance) {
    dataBinderInstance = new DataBinder();
  }
  return dataBinderInstance;
}

export default DataBinder;
