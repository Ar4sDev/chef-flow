import type { Product } from '@/lib/store';

export interface ProductCsvRow {
  name: string;
  price: string;
  category: string;
  image?: string;
}

export interface ProductImportPreview {
  name: string;
  price: number;
  category: string;
  image: string;
  valid: boolean;
  errors: string[];
}

export function downloadProductTemplate() {
  const headers = ['name', 'price', 'category', 'image'];
  const example = ['X-Burger', '22.90', 'Lanches', 'https://...'];
  const csv = [headers.join(','), example.join(',')].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'modelo-produtos.csv';
  anchor.click();
  URL.revokeObjectURL(url);
}

function parseLine(line: string) {
  const cols = line.split(',').map((col) => col.trim());
  return cols;
}

export async function parseProductCsv(file: File): Promise<{ rows: ProductImportPreview[]; errors: string[] }> {
  const text = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo CSV.'));
    reader.readAsText(file, 'UTF-8');
  });

  const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length <= 1) {
    return { rows: [], errors: ['O arquivo precisa conter cabeçalho e pelo menos uma linha de produto.'] };
  }

  const header = parseLine(lines[0]).map((value) => value.toLowerCase());
  const required = ['name', 'price', 'category'];
  const missing = required.filter((column) => !header.includes(column));
  if (missing.length > 0) {
    return { rows: [], errors: [`Faltam colunas obrigatórias: ${missing.join(', ')}`] };
  }

  const rows = lines.slice(1).map((line, index) => {
    const values = parseLine(line);
    const row: Record<string, string> = {};
    header.forEach((key, idx) => {
      row[key] = values[idx] ?? '';
    });
    const price = parseFloat(row.price.replace(',', '.'));
    const errors: string[] = [];

    if (!row.name) errors.push('Nome obrigatório');
    if (Number.isNaN(price) || price <= 0) errors.push('Preço inválido');
    if (!row.category) errors.push('Categoria obrigatória');

    return {
      name: row.name || '',
      price: price || 0,
      category: row.category || 'Geral',
      image: row.image || '',
      valid: errors.length === 0,
      errors,
      line: index + 2,
    } as ProductImportPreview & { line: number };
  });

  return { rows, errors: [] };
}
