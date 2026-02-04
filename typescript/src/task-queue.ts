/**
 * Task Queue System
 * Processes tasks asynchronously with configurable concurrency.
 */

/**
 * Represents a task to be executed in the queue.
 */
export interface Task {
  id: string;
  name: string;
  execute: () => Promise<any>;
  priority?: number; // Optional: higher number = higher priority
}

/**
 * Represents the result of a completed task.
 */
export interface TaskResult {
  id: string;
  status: 'completed' | 'failed';
  result?: any;
  error?: string;
  duration: number; // milliseconds
}

/**
 * Represents the current status of the queue.
 */
export interface QueueStatus {
  pending: number;
  running: number;
  completed: number;
  failed: number;
}

/**
 * Configuration options for TaskQueue.
 */
export interface TaskQueueOptions {
  maxConcurrent?: number;
  retryCount?: number; // Bonus: number of retries for failed tasks
}

/**
 * A task queue that processes tasks asynchronously with configurable concurrency.
 */
export class TaskQueue {
  private pendingTasks: Task[] = [];
  private runningTasks: Map<string, Task> = new Map();
  private completedCount: number = 0;
  private failedCount: number = 0;
  private maxConcurrent: number;
  private retryCount: number;
  private isRunning: boolean = false;
  private isPaused: boolean = false;
  private completionCallbacks: ((result: TaskResult) => void)[] = [];
  private taskRetries: Map<string, number> = new Map();

  /**
   * Creates a new TaskQueue instance.
   * @param options - Configuration options for the queue.
   */
  constructor(options: TaskQueueOptions = {}) {
    this.maxConcurrent = options.maxConcurrent ?? 1;
    this.retryCount = options.retryCount ?? 0;
  }

  /**
   * Add a task to the queue.
   * Tasks with higher priority will be executed first.
   * @param task - The task to add to the queue.
   */
  add(task: Task): void {
    this.pendingTasks.push(task);
    
    // Sort by priority (higher priority first)
    this.pendingTasks.sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
    
    // If queue is running and not paused, try to process
    if (this.isRunning && !this.isPaused) {
      this.processNext();
    }
  }

  /**
   * Start processing the queue.
   */
  start(): void {
    this.isRunning = true;
    this.isPaused = false;
    this.processNext();
  }

  /**
   * Stop processing the queue.
   * Currently running tasks will finish, but no new tasks will start.
   */
  stop(): void {
    this.isRunning = false;
  }

  /**
   * Pause processing the queue.
   * Currently running tasks will finish, but no new tasks will start.
   */
  pause(): void {
    this.isPaused = true;
  }

  /**
   * Resume processing the queue after being paused.
   */
  resume(): void {
    this.isPaused = false;
    if (this.isRunning) {
      this.processNext();
    }
  }

  /**
   * Get the current status of the queue.
   * @returns The current queue status.
   */
  getStatus(): QueueStatus {
    return {
      pending: this.pendingTasks.length,
      running: this.runningTasks.size,
      completed: this.completedCount,
      failed: this.failedCount,
    };
  }

  /**
   * Register a callback to be called when a task completes.
   * @param callback - The callback function to register.
   */
  onTaskComplete(callback: (result: TaskResult) => void): void {
    this.completionCallbacks.push(callback);
  }

  /**
   * Process the next available task(s) in the queue.
   */
  private processNext(): void {
    if (!this.isRunning || this.isPaused) {
      return;
    }

    // Fill up to maxConcurrent running tasks
    while (
      this.runningTasks.size < this.maxConcurrent &&
      this.pendingTasks.length > 0
    ) {
      const task = this.pendingTasks.shift();
      if (task) {
        this.executeTask(task);
      }
    }
  }

  /**
   * Execute a single task.
   * @param task - The task to execute.
   */
  private async executeTask(task: Task): Promise<void> {
    this.runningTasks.set(task.id, task);
    const startTime = Date.now();

    try {
      const result = await task.execute();
      const duration = Date.now() - startTime;

      this.runningTasks.delete(task.id);
      this.completedCount++;
      this.taskRetries.delete(task.id);

      const taskResult: TaskResult = {
        id: task.id,
        status: 'completed',
        result,
        duration,
      };

      this.notifyCompletion(taskResult);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.runningTasks.delete(task.id);

      // Check if we should retry
      const currentRetries = this.taskRetries.get(task.id) ?? 0;
      if (currentRetries < this.retryCount) {
        // Retry the task
        this.taskRetries.set(task.id, currentRetries + 1);
        this.pendingTasks.unshift(task); // Add to front for immediate retry
      } else {
        // Max retries reached, mark as failed
        this.failedCount++;
        this.taskRetries.delete(task.id);

        const taskResult: TaskResult = {
          id: task.id,
          status: 'failed',
          error: error instanceof Error ? error.message : String(error),
          duration,
        };

        this.notifyCompletion(taskResult);
      }
    }

    // Process next task
    this.processNext();
  }

  /**
   * Notify all registered callbacks of a task completion.
   * @param result - The task result to notify about.
   */
  private notifyCompletion(result: TaskResult): void {
    for (const callback of this.completionCallbacks) {
      try {
        callback(result);
      } catch {
        // Ignore callback errors
      }
    }
  }
}
