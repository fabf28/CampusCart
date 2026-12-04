import { useEffect, useRef, useState } from 'react';

import { AdminRequest } from './api';
import { errorMessage } from './ui';

type ReadResult<T> = { path: string; revision: number; data?: T; error?: string };

export function useRead<T>(request: AdminRequest, path: string) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<ReadResult<T>>();
  useEffect(() => {
    const controller = new AbortController();
    request<T>(path, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setResult({ path, revision, data });
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setResult({ path, revision, error: errorMessage(error) });
        }
      });
    return () => controller.abort();
  }, [path, request, revision]);

  const current = result?.path === path && result.revision === revision ? result : undefined;
  return {
    data: current?.data,
    error: current?.error,
    loading: current === undefined,
    reload: () => setRevision((value) => value + 1),
  };
}

export function useWrite() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const running = useRef(false);

  async function submit(action: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    setPending(true);
    setError('');
    try {
      await action();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      running.current = false;
      setPending(false);
    }
  }
  return { pending, error, submit };
}
