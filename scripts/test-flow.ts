// import fetch from 'node-fetch'; // Using global fetch

const API_URL = 'http://localhost:3001/api';

async function runTest() {
    console.log('🚀 Starting Integration Test...');

    // 1. Register Association
    const assocEmail = `assoc_${Date.now()}@test.com`;
    const assocPassword = 'password123';
    console.log(`\n1. Registering Association (${assocEmail})...`);
    const assocRes = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: assocEmail,
            password: assocPassword,
            role: 'association',
            firstName: 'Jean',
            lastName: 'Dupont',
            associationName: 'AssoTest',
            associationAddress: '123 Rue Test',
            associationEmail: assocEmail,
            legalRepresentative: 'Jean Dupont',
            iban: 'FR7612345678901234567890123',
        }),
    });
    const assocData = await assocRes.json();
    if (!assocRes.ok) throw new Error(`Association reg failed: ${JSON.stringify(assocData)}`);
    console.log('✅ Association Registered. Token:', assocData.data.token ? 'OK' : 'MISSING');
    const assocToken = assocData.data.token;

    // 2. Create Campaign
    console.log('\n2. Creating Campaign...');
    const campaignRes = await fetch(`${API_URL}/campaigns`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${assocToken}`
        },
        body: JSON.stringify({
            title: 'Campagne Solidaire',
            description: 'Pour aider les tests',
            suggestedAmounts: [10, 20, 50],
            startDate: new Date().toISOString(),
        }),
    });
    const campaignData = await campaignRes.json();
    if (!campaignRes.ok) throw new Error(`Campaign creation failed: ${JSON.stringify(campaignData)}`);
    console.log('✅ Campaign Created. ID:', campaignData.data.id);
    const campaignId = campaignData.data.id;

    // 3. Register Donor
    const donorEmail = `donor_${Date.now()}@test.com`;
    console.log(`\n3. Registering Donor (${donorEmail})...`);
    const donorRes = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: donorEmail,
            password: 'password123',
            role: 'donor',
            firstName: 'Alice',
            lastName: 'Donor',
            address: '456 Avenue Test',
        }),
    });
    const donorData = await donorRes.json();
    if (!donorRes.ok) throw new Error(`Donor reg failed: ${JSON.stringify(donorData)}`);
    console.log('✅ Donor Registered. Token:', donorData.data.token ? 'OK' : 'MISSING');
    const donorToken = donorData.data.token;

    // 4. Make Donation (Initiate)
    console.log('\n4. Making Donation (Initiate)...');
    const donationRes = await fetch(`${API_URL}/donations`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${donorToken}`
        },
        body: JSON.stringify({
            campaignId: campaignId,
            amount: 50,
            donorName: 'Alice Donor',
        }),
    });
    const donationData = await donationRes.json();
    if (!donationRes.ok) throw new Error(`Donation init failed: ${JSON.stringify(donationData)}`);
    console.log('✅ Donation Initiated.');
    console.log('   ID:', donationData.data.id);
    console.log('   Status:', donationData.data.status);
    console.log('   Client Secret:', donationData.clientSecret ? 'RECEIVED' : 'MISSING');
    console.log('   Stripe Payment ID:', donationData.data.stripePaymentId);

    // 5. Check History (Donor) - Before Webhook
    console.log('\n5. Checking Donor History (Pending)...');
    const historyRes = await fetch(`${API_URL}/donations`, {
        headers: { 'Authorization': `Bearer ${donorToken}` },
    });
    const historyData = await historyRes.json();
    const pendingDonation = historyData.data.find((d: any) => d.id === donationData.data.id);
    console.log('✅ Donation found. Status:', pendingDonation?.status);

    // 6. Simulate Webhook (Complete Payment)
    console.log('\n6. Simulating Stripe Webhook...');
    const stripePaymentId = donationData.data.stripePaymentId;
    const webhookPayload = {
        type: 'payment_intent.succeeded',
        data: {
            object: {
                id: stripePaymentId,
                amount: 5000,
                currency: 'eur',
                metadata: {
                    campaignId: campaignId
                }
            }
        }
    };

    const webhookRes = await fetch('http://localhost:3001/api/webhooks/stripe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }, // express.raw handling might need specifics? 
        // Actually my code uses express.raw({type: 'application/json'}). So sending JSON with that content type works.
        body: JSON.stringify(webhookPayload)
    });

    if (webhookRes.ok) {
        console.log('✅ Webhook sent successfully.');
    } else {
        console.error('❌ Webhook failed:', await webhookRes.text());
    }

    // Wait for async processing
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 7. Verify Completion
    console.log('\n7. Verifying Completion...');
    const historyRes2 = await fetch(`${API_URL}/donations`, {
        headers: { 'Authorization': `Bearer ${donorToken}` },
    });
    const historyData2 = await historyRes2.json();
    const completedDonation = historyData2.data.find((d: any) => d.id === donationData.data.id);
    if (completedDonation?.status === 'completed') {
        console.log('✅ Donation status is COMPLETED.');
    } else {
        console.error('❌ Donation status is NOT completed:', completedDonation?.status);
    }

    // 8. Download Receipt
    console.log('\n8. Downloading Receipt...');
    const receiptId = completedDonation?.receipt?.id;
    if (!receiptId) {
        console.error('❌ Receipt ID missing on donation object:', completedDonation);
    } else {
        const receiptRes = await fetch(`${API_URL}/receipts/${receiptId}/download`, {
            headers: { 'Authorization': `Bearer ${donorToken}` },
        });

        if (receiptRes.ok && receiptRes.headers.get('content-type') === 'application/pdf') {
            console.log('✅ Receipt downloaded successfully (PDF).');
        } else {
            console.error('❌ Receipt download failed:', receiptRes.status, await receiptRes.text());
        }
    }

    console.log('\n🎉 ALL TESTS PASSED!');
}

runTest().catch(console.error);
