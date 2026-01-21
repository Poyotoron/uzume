import { exec } from 'child_process';
import path from 'path';

const PROJECT_ROOT = path.join(__dirname, '../../..');

export interface DeployResult {
  success: boolean;
  message: string;
  output?: string;
  error?: string;
}

export async function runDeploy(): Promise<DeployResult> {
  const commands = [
    'git fetch origin main',
    'git reset --hard origin/main',
    'cd backend && npm ci && npm run build',
    'cd frontend && npm ci && npm run build',
  ];

  const script = commands.join(' && ');

  return new Promise((resolve) => {
    exec(script, { cwd: PROJECT_ROOT, timeout: 300000 }, (error, stdout, stderr) => {
      if (error) {
        resolve({
          success: false,
          message: 'Deploy failed',
          output: stdout,
          error: stderr || error.message,
        });
        return;
      }

      // Schedule PM2 reload after response is sent
      setTimeout(() => {
        exec('pm2 reload uzume', { cwd: PROJECT_ROOT }, (err) => {
          if (err) {
            console.error('PM2 reload failed:', err);
          } else {
            console.log('PM2 reload completed');
          }
        });
      }, 1000);

      resolve({
        success: true,
        message: 'Deploy completed. Server will restart shortly.',
        output: stdout,
      });
    });
  });
}

export async function getGitStatus(): Promise<{ currentCommit: string; branch: string; hasUpdates: boolean; remoteCommit?: string }> {
  return new Promise((resolve) => {
    exec('git rev-parse HEAD && git rev-parse --abbrev-ref HEAD', { cwd: PROJECT_ROOT }, (error, stdout) => {
      if (error) {
        resolve({ currentCommit: 'unknown', branch: 'unknown', hasUpdates: false });
        return;
      }

      const [currentCommit, branch] = stdout.trim().split('\n');

      // Check for remote updates
      exec('git fetch origin main && git rev-parse origin/main', { cwd: PROJECT_ROOT }, (fetchError, remoteStdout) => {
        if (fetchError) {
          resolve({ currentCommit, branch, hasUpdates: false });
          return;
        }

        const remoteCommit = remoteStdout.trim();
        resolve({
          currentCommit,
          branch,
          hasUpdates: currentCommit !== remoteCommit,
          remoteCommit,
        });
      });
    });
  });
}
