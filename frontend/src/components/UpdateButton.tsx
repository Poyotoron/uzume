import { useState, useEffect } from 'react';
import { fetchGitStatus, triggerDeploy, GitStatus } from '../api/client';

interface UpdateButtonProps {
  onMessage: (message: string, type: 'success' | 'error' | 'info') => void;
}

export function UpdateButton({ onMessage }: UpdateButtonProps) {
  const [status, setStatus] = useState<GitStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);

  const checkStatus = async () => {
    setIsLoading(true);
    try {
      const result = await fetchGitStatus();
      setStatus(result);
    } catch (error) {
      console.error('Failed to fetch git status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkStatus();
    // Check every 5 minutes
    const interval = setInterval(checkStatus, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const handleDeploy = async () => {
    if (!confirm('アプリケーションを更新しますか？\nサーバーが再起動されます。')) {
      return;
    }

    setIsDeploying(true);
    onMessage('更新を開始しています...', 'info');

    try {
      const result = await triggerDeploy();
      if (result.success) {
        onMessage('更新が完了しました。ページを再読み込みしてください。', 'success');
        setStatus(prev => prev ? { ...prev, hasUpdates: false } : null);
      } else {
        onMessage(`更新に失敗しました: ${result.error || result.message}`, 'error');
      }
    } catch (error) {
      onMessage(`更新に失敗しました: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    } finally {
      setIsDeploying(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {status?.hasUpdates && (
        <span className="text-xs text-amber-600 bg-amber-100 px-2 py-1 rounded">
          更新あり
        </span>
      )}
      <button
        onClick={handleDeploy}
        disabled={isDeploying || isLoading}
        className={`
          flex items-center gap-1 px-3 py-1.5 text-sm rounded-lg transition-colors
          ${isDeploying
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : status?.hasUpdates
              ? 'bg-amber-500 hover:bg-amber-600 text-white'
              : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
          }
        `}
        title={status ? `Current: ${status.currentCommit.slice(0, 7)}` : 'Loading...'}
      >
        {isDeploying ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span>更新中...</span>
          </>
        ) : (
          <>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>更新</span>
          </>
        )}
      </button>
    </div>
  );
}
