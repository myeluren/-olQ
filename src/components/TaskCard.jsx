import React from 'react';
import dayjs from 'dayjs';
import { Clock, AlertCircle, CheckCircle, Package, Truck, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';

const STATUS_MAP = {
  '待发货': { icon: Package, color: 'text-orange-500', bg: 'bg-orange-50' },
  '商家已发货': { icon: Truck, color: 'text-blue-500', bg: 'bg-blue-50' },
  '待创作': { icon: Clock, color: 'text-purple-500', bg: 'bg-purple-50' },
  '已结束': { icon: CheckCircle, color: 'text-gray-500', bg: 'bg-gray-50' },
};

const TaskCard = ({ task, onStatusChange, onDelete }) => {
  const isNearDeadline = () => {
    const today = dayjs();
    const deadline = dayjs(task.endTime);
    const diff = deadline.diff(today, 'day');
    return diff >= 0 && diff <= 1; // 截止时间前一天或当天
  };

  const Icon = STATUS_MAP[task.status]?.icon || Clock;

  return (
    <div className={clsx(
      "relative p-4 mb-4 bg-white rounded-xl shadow-sm border transition-all hover:shadow-md",
      isNearDeadline() && task.status !== '已结束' ? "border-red-400 bg-red-50/30" : "border-gray-100"
    )}>
      {isNearDeadline() && task.status !== '已结束' && (
        <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1 animate-pulse">
          <AlertCircle size={12} />
          即将截止
        </div>
      )}

      <div className="flex gap-4">
        {task.image && (
          <img 
            src={task.image} 
            alt="任务截图" 
            className="w-20 h-20 object-cover rounded-lg border border-gray-100"
          />
        )}
        
        <div className="flex-1">
          <h3 className="font-bold text-gray-800 text-lg mb-1">{task.title}</h3>
          
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <Clock size={14} />
              <span>{task.startTime} ~ {task.endTime}</span>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <select
                value={task.status}
                onChange={(e) => onStatusChange(task.id, e.target.value)}
                className={clsx(
                  "text-xs font-medium px-3 py-1.5 rounded-full border-none focus:ring-2 focus:ring-offset-1 outline-none cursor-pointer",
                  STATUS_MAP[task.status]?.bg,
                  STATUS_MAP[task.status]?.color
                )}
              >
                {Object.keys(STATUS_MAP).map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <button 
              onClick={() => onDelete(task.id)}
              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
