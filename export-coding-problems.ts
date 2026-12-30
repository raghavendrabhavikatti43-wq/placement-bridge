
import fs from 'node:fs';
import { prisma } from './src/db/prisma.ts';

async function main() {
    const problems = await prisma.codingProblem.findMany({
        include: {
            testCases: true,
        },
        orderBy: {
            title: 'asc',
        },
    });

    fs.writeFileSync(
        './coding-problems-export.json',
        JSON.stringify(problems, null, 2),
        'utf8'
    );

    console.log('Export successful');
    console.log('Problems:', problems.length);
    console.log(
        'Test cases:',
        problems.reduce((total, problem) => total + problem.testCases.length, 0)
    );
}

main()
    .catch(console.error)
    .finally(async () => {
        await prisma.$disconnect();
    });
