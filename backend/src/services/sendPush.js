const https = require('https');

async function sendExpoPush(pushToken, title, body) {
  if (!pushToken || !String(pushToken).startsWith('ExponentPushToken')) return;

  const payload = JSON.stringify({
    to: pushToken,
    title,
    body,
    sound: 'default',
    priority: 'high',
  });

  return new Promise((resolve) => {
    const req = https.request(
      {
        hostname: 'exp.host',
        path: '/--/api/v2/push/send',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
        },
      },
      (res) => {
        res.resume();
        resolve();
      }
    );
    req.on('error', () => resolve());
    req.write(payload);
    req.end();
  });
}

module.exports = { sendExpoPush };
