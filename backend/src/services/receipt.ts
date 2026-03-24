// ============================================
// DonApp Backend — Fiscal Receipt Generation Service
// ============================================

import PDFDocument from 'pdfkit';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from '../index';

/**
 * Number to French words (for fiscal receipt compliance)
 */
function amountToFrenchWords(amount: number): string {
    const units = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf'];
    const teens = ['dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
    const tens = ['', 'dix', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];

    const euros = Math.floor(amount);
    const cents = Math.round((amount - euros) * 100);

    function below100(n: number): string {
        if (n === 0) return '';
        if (n < 10) return units[n];
        if (n < 20) return teens[n - 10];
        const t = Math.floor(n / 10);
        const u = n % 10;
        if (t === 7 || t === 9) {
            const base = t === 7 ? 'soixante' : 'quatre-vingt';
            return u === 0 && t === 9 ? 'quatre-vingts' : `${base}-${teens[(t === 7 ? 10 : 10) + u - 10]}`;
        }
        if (u === 0) return tens[t];
        if (u === 1 && t !== 8) return `${tens[t]} et un`;
        return `${tens[t]}-${units[u]}`;
    }

    let result = euros === 0 ? 'zéro' : below100(euros);
    result += euros <= 1 ? ' euro' : ' euros';
    if (cents > 0) {
        result += ` et ${below100(cents)} centime${cents > 1 ? 's' : ''}`;
    }

    return result;
}

/**
 * Generate a unique receipt number
 * Format: RF-YYYY-XXXXXXXX
 */
function generateReceiptNumber(): string {
    const year = new Date().getFullYear();
    const unique = uuidv4().replace(/-/g, '').substring(0, 8).toUpperCase();
    return `RF-${year}-${unique}`;
}

/**
 * Generate a fiscal receipt PDF for a donation
 */
export async function generateReceipt(donationId: string): Promise<Buffer> {
    // Fetch donation with all related data
    const donation = await prisma.donation.findUnique({
        where: { id: donationId },
        include: {
            campaign: true,
            association: true,
            donor: true,
        },
    });

    if (!donation) {
        throw new Error('Donation introuvable');
    }

    const receiptNumber = generateReceiptNumber();

    // Create PDF
    return new Promise<Buffer>((resolve, reject) => {
        const doc = new PDFDocument({ size: 'A4', margin: 50 });
        const chunks: Buffer[] = [];

        doc.on('data', (chunk: Buffer) => chunks.push(chunk));
        doc.on('end', async () => {
            const pdfBuffer = Buffer.concat(chunks);

            // Save receipt record
            try {
                await prisma.fiscalReceipt.create({
                    data: {
                        donationId,
                        receiptNumber,
                        donorName: donation.donorName || donation.donor?.firstName + ' ' + donation.donor?.lastName || 'Anonyme',
                        donorAddress: donation.donorAddress || donation.donor?.address || '',
                        associationName: donation.association.name,
                        associationAddress: donation.association.address,
                        associationRNA: donation.association.rna,
                        associationSIREN: donation.association.siren,
                        amount: donation.amount,
                        donationDate: donation.createdAt,
                        paymentMethod: donation.paymentMethod,
                    },
                });
            } catch (error) {
                console.error('Error saving receipt record:', error);
            }

            resolve(pdfBuffer);
        });
        doc.on('error', reject);

        // --- PDF Content ---
        const assoc = donation.association;
        const donorName = donation.donorName || donation.donor?.firstName + ' ' + donation.donor?.lastName || 'Anonyme';
        const donorAddress = donation.donorAddress || donation.donor?.address || 'Non renseignée';
        const donationDate = new Date(donation.createdAt).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });

        // Header
        doc.fontSize(18).font('Helvetica-Bold')
            .text('REÇU AU TITRE DES DONS AUX ŒUVRES', { align: 'center' });
        doc.moveDown(0.5);

        doc.fontSize(10).font('Helvetica')
            .text(`N° ${receiptNumber}`, { align: 'center' });
        doc.moveDown();

        doc.fontSize(9).fillColor('#666666')
            .text('Articles 200, 238 bis et 885-0 V bis A du Code Général des Impôts', { align: 'center' });
        doc.moveDown(2);

        // Association info
        doc.fontSize(11).font('Helvetica-Bold').fillColor('#000000')
            .text("ORGANISME BÉNÉFICIAIRE");
        doc.moveDown(0.5);

        doc.fontSize(10).font('Helvetica');
        doc.text(`Nom : ${assoc.name}`);
        doc.text(`Adresse : ${assoc.address}`);
        if (assoc.rna) doc.text(`Numéro RNA : ${assoc.rna}`);
        if (assoc.siren) doc.text(`Numéro SIREN : ${assoc.siren}`);
        doc.text(`Email : ${assoc.email}`);
        doc.text(`Représentant légal : ${assoc.legalRepresentative}`);
        doc.moveDown();

        doc.text('L\'organisme certifie sur l\'honneur que les dons et versements qu\'il reçoit ' +
            'ouvrent droit à la réduction d\'impôt prévue aux articles 200 et 238 bis du CGI.',
            { width: 480 });
        doc.moveDown(1.5);

        // Separator
        doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke('#cccccc');
        doc.moveDown(1.5);

        // Donor info
        doc.fontSize(11).font('Helvetica-Bold')
            .text("DONATEUR");
        doc.moveDown(0.5);

        doc.fontSize(10).font('Helvetica');
        doc.text(`Nom : ${donorName}`);
        doc.text(`Adresse : ${donorAddress}`);
        doc.moveDown(1.5);

        // Separator
        doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke('#cccccc');
        doc.moveDown(1.5);

        // Donation details
        doc.fontSize(11).font('Helvetica-Bold')
            .text("INFORMATIONS DU DON");
        doc.moveDown(0.5);

        doc.fontSize(10).font('Helvetica');
        doc.text(`Date du don : ${donationDate}`);
        doc.text(`Montant : ${donation.amount.toFixed(2)} € (${amountToFrenchWords(donation.amount)})`);
        doc.text(`Mode de paiement : ${donation.paymentMethod === 'card' ? 'Carte bancaire' :
            donation.paymentMethod === 'apple_pay' ? 'Apple Pay' : 'Google Pay'}`);
        doc.text(`Nature du don : Numéraire`);
        doc.moveDown();

        doc.text(`Campagne : ${donation.campaign?.title || 'Don libre'}`);
        doc.moveDown(2);

        // Separator
        doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke('#cccccc');
        doc.moveDown(1.5);

        // Fiscal deduction info
        doc.fontSize(10).font('Helvetica-Bold')
            .text("RÉDUCTION D'IMPÔT");
        doc.moveDown(0.5);

        doc.fontSize(10).font('Helvetica');
        const deduction66 = (donation.amount * 0.66).toFixed(2);
        doc.text(`Ce don ouvre droit à une réduction d'impôt sur le revenu de 66% du montant versé,`);
        doc.text(`dans la limite de 20% du revenu imposable.`);
        doc.text(`Montant estimé de la réduction : ${deduction66} €`);
        doc.moveDown(2);

        // Footer / signature area
        doc.fontSize(9).fillColor('#666666')
            .text(`Fait à ${assoc.address.split(',')[0] || 'Paris'}, le ${donationDate}`, { align: 'right' });
        doc.moveDown(2);

        doc.fontSize(10).fillColor('#000000').font('Helvetica-Bold')
            .text('Signature et cachet de l\'organisme :', { align: 'right' });
        doc.moveDown(0.5);
        doc.fontSize(10).font('Helvetica')
            .text(`${assoc.legalRepresentative}`, { align: 'right' });
        doc.text(`${assoc.name}`, { align: 'right' });
        doc.moveDown(3);

        // Legal notice at bottom
        doc.fontSize(7).fillColor('#999999')
            .text('Ce reçu fiscal est généré automatiquement par DonApp. ' +
                'Il est conforme aux articles 200 et 238 bis du Code Général des Impôts. ' +
                'Le donateur conserve ce document comme justificatif pour sa déclaration d\'impôts.',
                50, doc.page.height - 80,
                { width: 495, align: 'center' }
            );

        doc.end();
    });
}

export default { generateReceipt };
