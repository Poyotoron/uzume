module.exports = {
  apps: [
    {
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
      error_file: './logs/uzume-error.log',
      out_file: './logs/uzume-out.log',
      merge_logs: true
    },
    {
      name: 'uzume-webhook',
      script: './webhook/server.js',
      cwd: __dirname,
      env: {
        NODE_ENV: 'production',
        WEBHOOK_PORT: 9000,
        WEBHOOK_SECRET: '', // Set this in production!
        DEPLOY_SCRIPT: './scripts/deploy.sh',
        TARGET_BRANCH: 'main'
      },
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '100M',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      error_file: './logs/webhook-error.log',
      out_file: './logs/webhook-out.log',
      merge_logs: true
    }
  ]
};
