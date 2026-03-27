"use client";

import { toggleTask, deleteTask } from "@/app/dashboard/houses/[id]/actions";

type Task = {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  assigned_to: string | null;
  house_id: string;
  assignee_name: string | null;
};

export default function TaskItem({ task }: { task: Task }) {
  return (
    <li className="flex items-start gap-3 py-3 border-b border-slate-100 last:border-0">
      <button
        onClick={() => toggleTask(task.id, !task.completed, task.house_id)}
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
          task.completed
            ? "border-green-500 bg-green-500 text-white"
            : "border-slate-300 hover:border-blue-400"
        }`}
      >
        {task.completed && (
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>

      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${task.completed ? "line-through text-slate-400" : "text-slate-800"}`}>
          {task.title}
        </p>
        {task.description && (
          <p className="text-xs text-slate-400 mt-0.5">{task.description}</p>
        )}
        {task.assignee_name && (
          <p className="text-xs text-blue-500 mt-0.5">→ {task.assignee_name}</p>
        )}
      </div>

      <button
        onClick={() => deleteTask(task.id, task.house_id)}
        className="text-slate-300 hover:text-red-400 transition-colors text-lg leading-none"
        title="Eliminar tarea"
      >
        ×
      </button>
    </li>
  );
}
