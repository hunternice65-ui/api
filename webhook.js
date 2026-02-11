const line = require('@line/bot-sdk');

// 1. ตั้งค่าการเชื่อมต่อ
const config = {
  channelAccessToken: process.env.LINE_ACCESS_TOKEN,
  channelSecret: process.env.LINE_SECRET,
};

const client = new line.Client(config);

// 2. ฟังก์ชันหลักของ Vercel (Serverless Function)
module.exports = async (req, res) => {
  if (req.method === 'POST') {
    try {
      // ตรวจสอบ Signature (LINE บังคับ)
      const signature = req.headers['x-line-signature'];
      if (!line.validateSignature(JSON.stringify(req.body), config.channelSecret, signature)) {
        return res.status(401).send('Invalid Signature');
      }

      const events = req.body.events;
      const results = await Promise.all(events.map(handleEvent));
      res.status(200).json(results);
    } catch (err) {
      console.error(err);
      res.status(500).end();
    }
  } else {
    res.status(405).send('Method Not Allowed');
  }
};

// 3. ฟังก์ชันจัดการเมื่อคนทักมา
async function handleEvent(event) {
  if (event.type !== 'message' || event.message.type !== 'text') {
    return null;
  }

  // ดึง User ID ของคนที่ทักมา
  const userId = event.source.userId;
  
  // ส่งข้อความตอบกลับ พร้อมบอก User ID ของเขา
  return client.replyMessage(event.replyToken, {
    type: 'text',
    text: "สวัสดีครับ! นี่คือ User ID ของคุณสำหรับใส่ในระบบนัดหมาย:\n" + userId
  });
}
