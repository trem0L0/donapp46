import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding test accounts...');

    const passwordHash = await bcrypt.hash('password123', 10);

    // 1. Create Test Donor
    const donorEmail = 'test.donor@donapp.com';
    const existingDonor = await prisma.user.findUnique({ where: { email: donorEmail } });

    if (!existingDonor) {
        await prisma.user.create({
            data: {
                email: donorEmail,
                password: passwordHash,
                role: 'donor',
                firstName: 'Test',
                lastName: 'Donor',
                address: '123 Avenue des Champs-Élysées, Paris',
                phone: '+33612345678',
            },
        });
        console.log(`Created test donor: ${donorEmail} / password123`);
    } else {
        console.log(`Test donor ${donorEmail} already exists.`);
    }

    // 2. Create Test Association
    const assoEmail = 'test.asso@donapp.com';
    const existingAsso = await prisma.user.findUnique({ where: { email: assoEmail } });

    if (!existingAsso) {
        const assoUser = await prisma.user.create({
            data: {
                email: assoEmail,
                password: passwordHash,
                role: 'association',
                firstName: 'Admin',
                lastName: 'Association',
            },
        });

        await prisma.association.create({
            data: {
                userId: assoUser.id,
                name: 'Croix-Rouge Test',
                rna: 'W123456789',
                siren: '123456789',
                address: '98 Rue Didot, 75014 Paris',
                email: 'contact@croix-rouge-test.fr',
                legalRepresentative: 'Admin Association',
                iban: 'FR7612345678901234567890123',
                verified: true,
                description: 'Association de test pour vérifier les fonctionnalités de DonApp.',
            },
        });

        // Add a test campaign for the association
        const asso = await prisma.association.findUnique({ where: { userId: assoUser.id } });
        if (asso) {
            await prisma.campaign.create({
                data: {
                    associationId: asso.id,
                    title: 'Campagne de Solidarité',
                    description: 'Aidez-nous à financer nos actions sur le terrain.',
                    suggestedAmounts: '[5, 10, 20, 50]',
                }
            });
        }

        console.log(`Created test association: ${assoEmail} / password123`);
    } else {
        console.log(`Test association ${assoEmail} already exists.`);
    }

    console.log('Seed completed successfully!');
}

main()
    .catch((e) => {
        console.error('Error seeding data:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
