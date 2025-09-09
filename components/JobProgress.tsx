'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Clock, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import type { JobResponse } from '@/lib/api';

interface JobProgressProps {
  job: JobResponse | null;
  elapsedTime: number;
}

export default function JobProgress({ job, elapsedTime }: JobProgressProps) {
  if (!job) return null;

  const getStatusIcon = () => {
    switch (job.status) {
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'processing':
        return <Loader2 className="h-4 w-4 animate-spin" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      case 'failed':
        return <XCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusColor = () => {
    switch (job.status) {
      case 'pending':
        return 'bg-yellow-500';
      case 'processing':
        return 'bg-blue-500';
      case 'completed':
        return 'bg-green-500';
      case 'failed':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getProgressValue = () => {
    switch (job.status) {
      case 'pending':
        return 0;
      case 'processing':
        return 50; 
      case 'completed':
        return 100;
      case 'failed':
        return 0;
      default:
        return 0;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center justify-between">
            <span>Generation Progress</span>
            <Badge 
              variant="secondary" 
              className={`${getStatusColor()} text-white border-0`}
            >
              <span className="flex items-center gap-1">
                {getStatusIcon()}
                {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
              </span>
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span>{getProgressValue()}%</span>
            </div>
            <Progress value={getProgressValue()} className="h-2" />
          </div>
          
          <div className="flex justify-between items-center text-sm text-muted-foreground">
            <span>Job ID: {job.job_id.slice(0, 8)}...</span>
            <span>Elapsed: {formatTime(elapsedTime)}</span>
          </div>
          
          {job.status === 'failed' && job.message && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">{job.message}</p>
            </div>
          )}
          
          {job.status === 'processing' && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                Generating your 3D model... This may take a few minutes.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}