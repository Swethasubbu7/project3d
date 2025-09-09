'use client';

import { useState, useEffect, useCallback } from 'react';
import { TrellisAPI, type JobResponse } from '@/lib/api';

export function useJobPolling(jobId: string | null) {
  const [job, setJob] = useState<JobResponse | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);

  const pollJob = useCallback(async () => {
    if (!jobId) return;

    try {
      const jobData = await TrellisAPI.getJobStatus(jobId);
      setJob(jobData);
      
      // Stop polling if job is completed or failed
      if (jobData.status === 'completed' || jobData.status === 'failed') {
        setIsPolling(false);
      }
    } catch (error) {
      console.error('Failed to poll job:', error);
      setIsPolling(false);
    }
  }, [jobId]);

  // Start polling when jobId is set
  useEffect(() => {
    if (jobId && !isPolling) {
      setIsPolling(true);
      setElapsedTime(0);
    }
  }, [jobId, isPolling]);

  // Polling effect
  useEffect(() => {
    if (!isPolling || !jobId) return;

    const interval = setInterval(pollJob, 2000); // Poll every 2 seconds
    return () => clearInterval(interval);
  }, [isPolling, jobId, pollJob]);

  // Timer effect
  useEffect(() => {
    if (!isPolling) return;

    const timer = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isPolling]);

  return { job, elapsedTime, isPolling };
}