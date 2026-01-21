const express = require('express');
const crypto = require('crypto');
const { exec } = require('child_process');
const path = require('path');

const app = express();
const PORT = process.env.WEBHOOK_PORT || 9000;
const SECRET = process.env.WEBHOOK_SECRET || '';
const DEPLOY_SCRIPT = process.env.DEPLOY_SCRIPT || path.join(__dirname, '../scripts/deploy.sh');
const TARGET_BRANCH = process.env.TARGET_BRANCH || 'main';

// Raw body for signature verification
app.use(express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));

// Verify GitHub webhook signature
function verifySignature(req) {
  if (!SECRET) {
    console.log('Warning: WEBHOOK_SECRET not set, skipping signature verification');
    return true;
  }

  const signature = req.headers['x-hub-signature-256'];
  if (!signature) {
    return false;
  }

  const hmac = crypto.createHmac('sha256', SECRET);
  const digest = 'sha256=' + hmac.update(req.rawBody).digest('hex');

  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Webhook endpoint
app.post('/webhook', (req, res) => {
  const event = req.headers['x-github-event'];

  console.log(`[${new Date().toISOString()}] Received event: ${event}`);

  // Verify signature
  if (!verifySignature(req)) {
    console.log('Invalid signature');
    return res.status(401).json({ error: 'Invalid signature' });
  }

  // Only handle push events
  if (event !== 'push') {
    console.log(`Ignoring event: ${event}`);
    return res.json({ message: `Ignored event: ${event}` });
  }

  const payload = req.body;
  const ref = payload.ref;
  const branch = ref ? ref.replace('refs/heads/', '') : '';

  console.log(`Push to branch: ${branch}`);

  // Only deploy on target branch
  if (branch !== TARGET_BRANCH) {
    console.log(`Ignoring push to ${branch}, target is ${TARGET_BRANCH}`);
    return res.json({ message: `Ignored push to ${branch}` });
  }

  // Send immediate response
  res.json({ message: 'Deployment started' });

  // Execute deploy script
  console.log('Starting deployment...');
  exec(`bash ${DEPLOY_SCRIPT}`, (error, stdout, stderr) => {
    if (error) {
      console.error(`Deployment failed: ${error.message}`);
      console.error(stderr);
      return;
    }
    console.log('Deployment output:');
    console.log(stdout);
    if (stderr) {
      console.error('Stderr:', stderr);
    }
    console.log('Deployment completed');
  });
});

app.listen(PORT, () => {
  console.log(`
  ========================================
  Uzume Webhook Server
  ========================================
  Port: ${PORT}
  Target branch: ${TARGET_BRANCH}
  Deploy script: ${DEPLOY_SCRIPT}
  Secret configured: ${SECRET ? 'Yes' : 'No (WARNING)'}
  ========================================

  Endpoints:
  - GET  /health  - Health check
  - POST /webhook - GitHub webhook receiver
  `);
});
