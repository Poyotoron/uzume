module.exports = {
  apps: [{
    name: 'uzume',
    script: './backend/dist/index.js',
    cwd: __dirname,
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
      DB_PATH: './backend/data/wol.db'
    },
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '200M',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    error_file: './logs/error.log',
    out_file: './logs/out.log',
    merge_logs: true
  }]
};
