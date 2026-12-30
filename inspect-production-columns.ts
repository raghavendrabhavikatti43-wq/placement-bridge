import { prisma } from './src/db/prisma.ts';

async function main() {
    const columns = await prisma.$queryRaw`
    SELECT column_name, data_type
    FROM information_schema.columns
    WHERE table_name = 'coding_test_cases'
    ORDER BY ordinal_position
  `;

    console.log('Production coding_test_cases columns:');
    console.table(columns);
}

main()
    .catch(console.error)
    .finally(async () => {
        await prisma.$disconnect();
    });