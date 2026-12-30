
import fs from 'node:fs';
import { prisma } from './src/db/prisma.ts';

async function readTable(tableName: string) {
    if (!['coding_problems', 'coding_test_cases', 'coding_submissions'].includes(tableName)) {
        throw new Error('Invalid table name');
    }

    const result = await prisma.$queryRaw<Array<{ data: unknown }>>`
    SELECT COALESCE(json_agg(row_to_json(t)), '[]'::json) AS data
    FROM (
      SELECT * FROM public.coding_problems
    ) t
  `;

    return result[0]?.data ?? [];
}

async function main() {
    const url = process.env.DATABASE_URL || '';

    if (!url) throw new Error('DATABASE_URL is missing.');

    const hostname = new URL(url).hostname;

    if (!hostname.endsWith('.neon.tech')) {
        throw new Error('Safety check failed: this is not Neon.');
    }

    console.log('Production Neon database verified.');

    const problems = await readTable('coding_problems');

    const testCasesResult = await prisma.$queryRaw<Array<{ data: unknown }>>`
    SELECT COALESCE(json_agg(row_to_json(t)), '[]'::json) AS data
    FROM public.coding_test_cases t
  `;

    const submissionsResult = await prisma.$queryRaw<Array<{ data: unknown }>>`
    SELECT COALESCE(json_agg(row_to_json(t)), '[]'::json) AS data
    FROM public.coding_submissions t
  `;

    const testCases = testCasesResult[0]?.data ?? [];
    const submissions = submissionsResult[0]?.data ?? [];

    const backup = {
        exportedAt: new Date().toISOString(),
        problems,
        testCases,
        submissions
    };

    fs.writeFileSync(
        './production-coding-backup.json',
        JSON.stringify(backup, null, 2),
        'utf8'
    );

    console.log('Production backup successful.');
    console.log('Problems:', Array.isArray(problems) ? problems.length : 0);
    console.log('Test cases:', Array.isArray(testCases) ? testCases.length : 0);
    console.log('Submissions:', Array.isArray(submissions) ? submissions.length : 0);
}

main()
    .catch(error => {
        console.error('Backup failed:', error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
