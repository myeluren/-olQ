import React from 'react';
import { useTasks } from './hooks/useTasks';
import ImageUploader from './components/ImageUploader';
import TaskCard from './components/TaskCard';
import { Layout, ListChecks } from 'lucide-react';

function App() {
  const { tasks, addTask, updateTaskStatus, deleteTask } = useTasks();

  const handleTaskParsed = (newTask) => {
    const result = addTask(newTask);
    if (!result.success) {
      alert(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <ListChecks size={20} />
            </div>
            <h1 className="text-xl font-bold text-gray-900">任务提醒助手</h1>
          </div>
          <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-1 rounded">
            {tasks.length} 个任务
          </span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        {/* Upload Section */}
        <ImageUploader onTaskParsed={handleTaskParsed} />

        {/* Task List Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
              <Layout size={16} />
              任务明细
            </h2>
            <p className="text-xs text-gray-400">按截止时间倒序排列</p>
          </div>

          {tasks.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <ListChecks className="text-gray-300" size={32} />
              </div>
              <p className="text-gray-400 font-medium">暂无任务，快去上传截图吧</p>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              {tasks.map((task) => (
                <TaskCard 
                  key={task.id} 
                  task={task} 
                  onStatusChange={updateTaskStatus}
                  onDelete={deleteTask}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Mobile Footer Tab Bar (Optional visual touch) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-8 py-3 flex justify-around">
        <button className="flex flex-col items-center gap-1 text-blue-600">
          <Layout size={20} />
          <span className="text-[10px] font-medium">列表</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-gray-400" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <Upload size={20} />
          <span className="text-[10px] font-medium">上传</span>
        </button>
      </div>
    </div>
  );
}

export default App;
