import { Router, Request, Response } from 'express';
import { runDeploy, getGitStatus } from '../services/deploy';

const router = Router();

// Get current git status
router.get('/status', async (_req: Request, res: Response) => {
  try {
    const status = await getGitStatus();
    res.json(status);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get git status' });
  }
});

// Execute deploy
router.post('/update', async (_req: Request, res: Response) => {
  try {
    console.log('Deploy requested from web UI');
    const result = await runDeploy();

    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Deploy failed',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;
