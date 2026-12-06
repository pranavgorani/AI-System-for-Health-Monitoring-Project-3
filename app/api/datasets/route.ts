import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const requestedFile = searchParams.get('file');
    const dataDir = path.join(process.cwd(), 'public', 'data');
    const entries = await fs.readdir(dataDir);
    const csvFiles = entries.filter((f) => f.endsWith('.csv')).sort();

    if (requestedFile) {
      const safeName = path.basename(requestedFile);
      if (!csvFiles.includes(safeName)) {
        return NextResponse.json({ error: 'Dataset file not found' }, { status: 404 });
      }
      const content = await fs.readFile(path.join(dataDir, safeName), 'utf-8');
      return NextResponse.json({ file: safeName, csv: content });
    }

    const catalog = await Promise.all(
      csvFiles.map(async (file) => {
        const fullPath = path.join(dataDir, file);
        const [stat, content] = await Promise.all([
          fs.stat(fullPath),
          fs.readFile(fullPath, 'utf-8'),
        ]);
        const lines = content.trim().split(/\r?\n/);
        const headers = lines[0] ? lines[0].split(',') : [];
        return {
          name: file,
          sizeBytes: stat.size,
          rowCount: Math.max(0, lines.length - 1),
          columns: headers,
          url: `/data/${file}`,
        };
      })
    );

    return NextResponse.json({
      datasets: catalog,
      totalFiles: catalog.length,
      totalRows: catalog.reduce((sum, d) => sum + d.rowCount, 0),
    });
  } catch {
    return NextResponse.json({ error: 'Unable to enumerate public/data datasets' }, { status: 500 });
  }
}
