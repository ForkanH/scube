const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    // Get first project
    const project = await prisma.project.findFirst();
    if (!project) {
        console.log('No projects found. Please create a project first.');
        return;
    }

    const email = 'employee@scube.com';
    const password = 'Password123!';
    const hashedPassword = await bcrypt.hash(password, 10);

    const permissions = JSON.stringify([project.id]);

    const user = await prisma.user.upsert({
        where: { email },
        update: {
            password: hashedPassword,
            role: 'EMPLOYEE',
            permissions,
        },
        create: {
            name: 'Test Employee',
            email,
            password: hashedPassword,
            role: 'EMPLOYEE',
            permissions,
        },
    });

    console.log('Test Employee User Created/Updated:');
    console.log('Email:', email);
    console.log('Password:', password);
    console.log('Assigned Project:', project.name, `(${project.id})`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
