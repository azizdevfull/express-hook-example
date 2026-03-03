const express = require('express');
const crypto = require('crypto');

const app = express();

// Express ga JSON formatdagi body'ni o'qishga ruxsat beramiz
app.use(express.json());

// DIQQAT: Bu yerga WebhookMatrix bazangizdagi endpointga tegishli SECRET ni qo'yasiz
// Misol uchun siz yuqorida tashlagan: "c8506aa07b0fea1f4918096bc143ad4705dca68a14560cd651073b8e14a8f817"
const SECRET = 'c3d1ec7a391ff16b89b0663a15d209f3f564497c4d0c461b157ad526170ee41d';

app.post('/', (req, res) => {
    console.log('\n--- YANGI WEBHOOK KELDI ---');

    // 1. Headerdan imzoni olamiz
    const signature = req.headers['x-webhook-signature'];

    if (!signature) {
        console.log('XATOLIK: Signature topilmadi!');
        return res.status(401).json({ message: 'Unauthorized: Missing signature' });
    }

    // 2. Kelgan ma'lumotni o'zimizdagi secret bilan heshlab ko'ramiz
    const payloadString = JSON.stringify(req.body);
    const expectedSignature = crypto
        .createHmac('sha256', SECRET)
        .update(payloadString)
        .digest('hex');

    // 3. Imzolarni solishtiramiz
    if (signature !== expectedSignature) {
        console.log('XATOLIK: Imzolar mos tushmadi! (Xakerlik xavfi)');
        console.log(`Kutilgan imzo: ${expectedSignature}`);
        console.log(`Kelgan imzo:   ${signature}`);
        return res.status(401).json({ message: 'Unauthorized: Invalid signature' });
    }

    // 4. Agar hammasi joyida bo'lsa
    console.log('MUVAFFAQIYATLI: Imzo tasdiqlandi. Haqiqiy WebhookMatrix dan keldi.');
    console.log('Payload:', req.body);

    // WebhookMatrix'ga hamma narsa joyida ekanligini bildirish uchun 200 OK qaytaramiz
    res.status(200).send('OK');
});

// Portni 8000 qildim, chunki DB da url ni "http://localhost:8000" deb saqlagan edingiz
const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Test B Service (Express) http://localhost:${PORT} da eshitmoqda...`);
});