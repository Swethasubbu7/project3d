const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface GenerationRequest {
  seed?: number;
  randomize_seed?: boolean;
  ss_guidance_strength?: number;
  ss_sampling_steps?: number;
  slat_guidance_strength?: number;
  slat_sampling_steps?: number;
  mesh_simplify?: number;
  texture_size?: number;
}

export interface JobResponse {
  job_id: string;
  status: "pending" | "processing" | "completed" | "failed";
  created_at: string;
  message?: string;
  glb_url?: string;
  gaussian_url?: string;
  video_url?: string;
}

export interface QueueStatus {
  queue_size: number;
  max_queue_size: number;
  total_jobs: number;
  pending_jobs: number;
  processing_jobs: number;
  completed_jobs: number;
  failed_jobs: number;
}

export class TrellisAPI {
  static async uploadImage(file: File, params: GenerationRequest): Promise<JobResponse> {
    try {
      // 1️⃣ Remove background first via Next.js API route
      const bgFormData = new FormData();
      bgFormData.append("file", file);

      let processedFile: Blob | File = file;

      try {
        const bgResponse = await fetch("/api/remove-bg", {
          method: "POST",
          body: bgFormData,
        });

        if (bgResponse.ok) {
          processedFile = await bgResponse.blob(); // ✅ background removed image
          console.log("✅ Background removed successfully!");
        } else {
          console.warn("⚠️ Background removal failed, using original image.");
        }
      } catch (err) {
        console.warn("⚠️ Background removal request failed:", err);
      }

      // 2️⃣ Prepare final formData for your backend
      const formData = new FormData();
      formData.append("file", processedFile);

      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          formData.append(key, String(value));
        }
      });

      // 3️⃣ Send to your backend /generate endpoint
      const response = await fetch(`${API_BASE_URL}/generate`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: "Network error" }));
        throw new Error(error.detail || "Failed to start generation");
      }

      return response.json();
    } catch (error) {
      console.error("🚨 uploadImage failed:", error);
      throw error;
    }
  }

  static async getJobStatus(jobId: string): Promise<JobResponse> {
    const response = await fetch(`${API_BASE_URL}/jobs/${jobId}`);
    if (!response.ok) throw new Error("Failed to get job status");
    return response.json();
  }

  static async getQueueStatus(): Promise<QueueStatus> {
    const response = await fetch(`${API_BASE_URL}/queue/status`);
    if (!response.ok) throw new Error("Failed to get queue status");
    return response.json();
  }

  static getDownloadUrl(jobId: string, fileType: "glb" | "gaussian" | "video"): string {
    return `${API_BASE_URL}/download/${jobId}/${fileType}`;
  }

  static async cleanupJob(jobId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/jobs/${jobId}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Failed to cleanup job");
  }
}
