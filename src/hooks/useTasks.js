import { useState, useEffect } from 'react';
import dayjs from 'dayjs';

export const useTasks = () => {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('remind_tasks');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('remind_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (newTask) => {
    // 查重：标题和截止时间相同则认为是重复
    const isDuplicate = tasks.some(
      (t) => t.title === newTask.title && t.endTime === newTask.endTime
    );

    if (isDuplicate) {
      return { success: false, message: '任务已存在，请勿重复添加' };
    }

    const taskWithId = {
      ...newTask,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };

    setTasks((prev) => [...prev, taskWithId]);
    return { success: true };
  };

  const updateTaskStatus = (id, newStatus) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t))
    );
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // 按截止时间倒序排列
  const sortedTasks = [...tasks].sort((a, b) => {
    return dayjs(b.endTime).unix() - dayjs(a.endTime).unix();
  });

  return {
    tasks: sortedTasks,
    addTask,
    updateTaskStatus,
    deleteTask,
  };
};
