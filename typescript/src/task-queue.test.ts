/**
 * Unit tests for TaskQueue
 */

import { TaskQueue, Task, TaskResult, QueueStatus } from './task-queue';

// Helper function to create a delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Helper function to create a simple task
const createTask = (id: string, duration: number = 50, shouldFail: boolean = false, priority?: number): Task => ({
  id,
  name: `Task ${id}`,
  priority,
  execute: async () => {
    await delay(duration);
    if (shouldFail) {
      throw new Error(`Task ${id} failed`);
    }
    return { taskId: id, success: true };
  },
});

describe('TaskQueue', () => {
  // ===== Basic Functionality =====
  
  describe('Basic Operations', () => {
    test('should add tasks to the queue', () => {
      const queue = new TaskQueue({ maxConcurrent: 2 });
      
      queue.add(createTask('1'));
      queue.add(createTask('2'));
      
      const status = queue.getStatus();
      expect(status.pending).toBe(2);
      expect(status.running).toBe(0);
    });

    test('should start processing tasks', async () => {
      const queue = new TaskQueue({ maxConcurrent: 1 });
      const results: TaskResult[] = [];
      
      queue.onTaskComplete((result) => results.push(result));
      queue.add(createTask('1', 50));
      queue.start();
      
      // Wait for task to complete
      await delay(100);
      
      expect(results.length).toBe(1);
      expect(results[0].id).toBe('1');
      expect(results[0].status).toBe('completed');
    });

    test('should process multiple tasks in order', async () => {
      const queue = new TaskQueue({ maxConcurrent: 1 });
      const completionOrder: string[] = [];
      
      queue.onTaskComplete((result) => completionOrder.push(result.id));
      queue.add(createTask('1', 30));
      queue.add(createTask('2', 30));
      queue.add(createTask('3', 30));
      queue.start();
      
      await delay(150);
      
      expect(completionOrder).toEqual(['1', '2', '3']);
    });
  });

  // ===== Concurrency =====
  
  describe('Concurrency Control', () => {
    test('should limit concurrent tasks', async () => {
      const queue = new TaskQueue({ maxConcurrent: 2 });
      let maxConcurrent = 0;
      let currentConcurrent = 0;
      
      const trackingTask = (id: string): Task => ({
        id,
        name: `Task ${id}`,
        execute: async () => {
          currentConcurrent++;
          maxConcurrent = Math.max(maxConcurrent, currentConcurrent);
          await delay(50);
          currentConcurrent--;
          return { id };
        },
      });
      
      queue.add(trackingTask('1'));
      queue.add(trackingTask('2'));
      queue.add(trackingTask('3'));
      queue.add(trackingTask('4'));
      queue.start();
      
      await delay(200);
      
      expect(maxConcurrent).toBe(2);
    });

    test('should process all tasks even with concurrency limit', async () => {
      const queue = new TaskQueue({ maxConcurrent: 2 });
      const results: TaskResult[] = [];
      
      queue.onTaskComplete((result) => results.push(result));
      queue.add(createTask('1', 30));
      queue.add(createTask('2', 30));
      queue.add(createTask('3', 30));
      queue.add(createTask('4', 30));
      queue.start();
      
      await delay(200);
      
      expect(results.length).toBe(4);
      const status = queue.getStatus();
      expect(status.completed).toBe(4);
      expect(status.pending).toBe(0);
    });
  });

  // ===== Error Handling =====
  
  describe('Error Handling', () => {
    test('should handle task failures gracefully', async () => {
      const queue = new TaskQueue({ maxConcurrent: 1 });
      const results: TaskResult[] = [];
      
      queue.onTaskComplete((result) => results.push(result));
      queue.add(createTask('1', 30, true)); // This will fail
      queue.add(createTask('2', 30, false)); // This will succeed
      queue.start();
      
      await delay(150);
      
      expect(results.length).toBe(2);
      expect(results[0].status).toBe('failed');
      expect(results[0].error).toContain('Task 1 failed');
      expect(results[1].status).toBe('completed');
    });

    test('should count failed tasks correctly', async () => {
      const queue = new TaskQueue({ maxConcurrent: 1 });
      
      queue.add(createTask('1', 30, true));
      queue.add(createTask('2', 30, true));
      queue.add(createTask('3', 30, false));
      queue.start();
      
      await delay(200);
      
      const status = queue.getStatus();
      expect(status.failed).toBe(2);
      expect(status.completed).toBe(1);
    });
  });

  // ===== Stop Functionality =====
  
  describe('Stop Functionality', () => {
    test('should stop processing new tasks when stopped', async () => {
      const queue = new TaskQueue({ maxConcurrent: 1 });
      const results: TaskResult[] = [];
      
      queue.onTaskComplete((result) => results.push(result));
      queue.add(createTask('1', 50));
      queue.add(createTask('2', 50));
      queue.add(createTask('3', 50));
      queue.start();
      
      // Stop after first task starts
      await delay(25);
      queue.stop();
      
      // Wait for current task to finish
      await delay(100);
      
      // Only first task should complete
      expect(results.length).toBe(1);
      const status = queue.getStatus();
      expect(status.pending).toBe(2);
    });
  });

  // ===== Priority Queue (Bonus) =====
  
  describe('Priority Queue', () => {
    test('should process higher priority tasks first', async () => {
      const queue = new TaskQueue({ maxConcurrent: 1 });
      const completionOrder: string[] = [];
      
      queue.onTaskComplete((result) => completionOrder.push(result.id));
      
      // Add tasks with different priorities
      queue.add(createTask('low', 30, false, 1));
      queue.add(createTask('high', 30, false, 10));
      queue.add(createTask('medium', 30, false, 5));
      
      queue.start();
      await delay(150);
      
      expect(completionOrder).toEqual(['high', 'medium', 'low']);
    });
  });

  // ===== Pause/Resume (Bonus) =====
  
  describe('Pause and Resume', () => {
    test('should pause and resume processing', async () => {
      const queue = new TaskQueue({ maxConcurrent: 1 });
      const results: TaskResult[] = [];
      
      queue.onTaskComplete((result) => results.push(result));
      queue.add(createTask('1', 30));
      queue.add(createTask('2', 30));
      queue.add(createTask('3', 30));
      queue.start();
      
      // Wait for first task to complete, then pause
      await delay(50);
      queue.pause();
      
      // Wait for any running task to finish
      await delay(50);
      const afterPause = results.length;
      
      // Wait a bit and verify no new tasks completed
      await delay(100);
      expect(results.length).toBe(afterPause);
      
      // Resume and wait for completion
      queue.resume();
      await delay(150);
      
      expect(results.length).toBe(3);
    });
  });

  // ===== Retry Logic (Bonus) =====
  
  describe('Retry Logic', () => {
    test('should retry failed tasks', async () => {
      let attempts = 0;
      const queue = new TaskQueue({ maxConcurrent: 1, retryCount: 2 });
      const results: TaskResult[] = [];
      
      queue.onTaskComplete((result) => results.push(result));
      
      // Task that fails first 2 times, succeeds on 3rd
      queue.add({
        id: 'retry-task',
        name: 'Retry Task',
        execute: async () => {
          attempts++;
          if (attempts < 3) {
            throw new Error('Not yet');
          }
          return { success: true };
        },
      });
      
      queue.start();
      await delay(200);
      
      expect(attempts).toBe(3);
      expect(results.length).toBe(1);
      expect(results[0].status).toBe('completed');
    });

    test('should fail after max retries', async () => {
      let attempts = 0;
      const queue = new TaskQueue({ maxConcurrent: 1, retryCount: 2 });
      const results: TaskResult[] = [];
      
      queue.onTaskComplete((result) => results.push(result));
      
      // Task that always fails
      queue.add({
        id: 'always-fail',
        name: 'Always Fail Task',
        execute: async () => {
          attempts++;
          throw new Error('Always fails');
        },
      });
      
      queue.start();
      await delay(200);
      
      expect(attempts).toBe(3); // Original + 2 retries
      expect(results.length).toBe(1);
      expect(results[0].status).toBe('failed');
    });
  });

  // ===== Task Duration =====
  
  describe('Task Duration', () => {
    test('should track task duration', async () => {
      const queue = new TaskQueue({ maxConcurrent: 1 });
      const results: TaskResult[] = [];
      
      queue.onTaskComplete((result) => results.push(result));
      queue.add(createTask('1', 50));
      queue.start();
      
      await delay(100);
      
      expect(results[0].duration).toBeGreaterThanOrEqual(40);
      expect(results[0].duration).toBeLessThan(100);
    });
  });
});
