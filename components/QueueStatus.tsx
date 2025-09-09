'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, Server, Activity } from 'lucide-react';
import { motion } from 'framer-motion';
import { TrellisAPI, type QueueStatus } from '@/lib/api';

export default function QueueStatusDisplay() {
  const [queueStatus, setQueueStatus] = useState<QueueStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchQueueStatus = async () => {
      try {
        const status = await TrellisAPI.getQueueStatus();
        setQueueStatus(status);
      } catch (error) {
        console.error('Failed to fetch queue status:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchQueueStatus();
    const interval = setInterval(fetchQueueStatus, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, []);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-muted rounded w-1/2"></div>
            <div className="h-8 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!queueStatus) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Server className="h-4 w-4" />
            Server Status
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Users className="h-3 w-3" />
                <span className="text-xs font-medium">Queue</span>
              </div>
              <div className="text-lg font-bold">
                {queueStatus.queue_size}/{queueStatus.max_queue_size}
              </div>
            </div>
            
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Activity className="h-3 w-3" />
                <span className="text-xs font-medium">Processing</span>
              </div>
              <div className="text-lg font-bold">
                {queueStatus.processing_jobs}
              </div>
            </div>
          </div>
          
          <div className="flex gap-2 justify-center flex-wrap">
            <Badge variant="secondary" className="text-xs">
              {queueStatus.completed_jobs} completed
            </Badge>
            <Badge variant="outline" className="text-xs">
              {queueStatus.pending_jobs} pending
            </Badge>
            {queueStatus.failed_jobs > 0 && (
              <Badge variant="destructive" className="text-xs">
                {queueStatus.failed_jobs} failed
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}