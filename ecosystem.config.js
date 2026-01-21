const path = require('path');
const appDir = path.dirname(__filename);

module.exports = {
  apps: [{
    name: 'uzume',
    script: path.join(appDir, 'backend/dist/index.js'),
    cwd: appDir,
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
      DB_PATH: path.join(appDir, 'backend/data/wol.db')
    },
    instances: 1,
    exec_mode: 'fork',
    autorestart: true,
    watch: false,
    max_memory_restart: '200M',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    error_file: path.join(appDir, 'logs/error.log'),
    out_file: path.join(appDir, 'logs/out.log'),
    merge_logs: true
  }]
};
