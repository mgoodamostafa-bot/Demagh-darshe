import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { storageService } from '../../services/storage';
import {
  Sparkles,
  Calendar,
  Flag,
  ChevronRight,
  ChevronDown,
  LayoutGrid,
  Filter,
  Plus,
  CheckCircle,
  Clock,
  Briefcase
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Task, TaskPriority, TaskStatus } from '../../types';

interface KanbanEngineProps {
  onOpenTaskDetail: (id: string) => void;
  onQuickCreate: () => void;
}

type ColumnId = 'inbox' | 'planned' | 'today' | 'in_progress' | 'review' | 'completed';

export const KanbanEngine: React.FC<KanbanEngineProps> = ({
  onOpenTaskDetail,
  onQuickCreate
}) => {
  const { language } = useLanguage();
  const { tasks, projects, subjects, refreshData } = useApp();

  const [collapsedColumns, setCollapsedColumns] = useState<Record<string, boolean>>({});
  const [groupBy, setGroupBy] = useState<'none' | 'project' | 'priority' | 'subject'>('none');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAiPriorityActive, setIsAiPriorityActive] = useState(false);

  const columns: { id: ColumnId; labelAr: string; labelEn: string; color: string }[] = [
    { id: 'inbox', labelAr: 'صندوق الوارد', labelEn: 'Inbox', color: 'border-slate-400/30 text-slate-500' },
    { id: 'planned', labelAr: 'مخطط', labelEn: 'Planned', color: 'border-blue-500/30 text-blue-500' },
    { id: 'today', labelAr: 'اليوم', labelEn: 'Today', color: 'border-amber-500/30 text-amber-500' },
    { id: 'in_progress', labelAr: 'قيد التنفيذ', labelEn: 'In Progress', color: 'border-indigo-500/30 text-indigo-500' },
    { id: 'review', labelAr: 'تحت المراجعة', labelEn: 'Review', color: 'border-purple-500/30 text-purple-500' },
    { id: 'completed', labelAr: 'مكتمل', labelEn: 'Completed', color: 'border-emerald-500/30 text-emerald-500' },
  ];

  // AI Urgency Score Calculator
  const getAiUrgencyScore = (task: Task): number => {
    let score = 0;
    // Priority multiplier
    if (task.priority === 'urgent') score += 12;
    else if (task.priority === 'high') score += 8;
    else if (task.priority === 'medium') score += 4;
    else score += 1;

    // Due Date calculations
    if (task.dueDate) {
      const today = new Date();
      today.setHours(0,0,0,0);
      const due = new Date(task.dueDate);
      due.setHours(0,0,0,0);
      const diffTime = due.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays < 0) score += 15; // Overdue is extremely urgent
      else if (diffDays === 0) score += 10; // Today
      else if (diffDays === 1) score += 7; // Tomorrow
      else if (diffDays <= 3) score += 4;
      else if (diffDays <= 7) score += 2;
    }

    // Subtask progress (unfinished subtasks increase score weight slightly)
    const subtaskCount = task.subtasks.length;
    if (subtaskCount > 0) {
      const unfinished = task.subtasks.filter(s => !s.completed).length;
      score += unfinished * 1.5;
    }

    return score;
  };

  const isTaskInColumn = (task: Task, colId: ColumnId): boolean => {
    if (task.status === 'archived') return false;
    const todayStr = new Date().toISOString().split('T')[0];

    switch (colId) {
      case 'inbox':
        return task.status === 'inbox';
      case 'planned':
        return task.status === 'planned' && task.dueDate !== todayStr;
      case 'today':
        return task.dueDate === todayStr && task.status !== 'completed';
      case 'in_progress':
        return task.status === 'in_progress' && !task.tags.includes('review');
      case 'review':
        return task.status === 'in_progress' && task.tags.includes('review');
      case 'completed':
        return task.status === 'completed';
      default:
        return false;
    }
  };

  // Drag handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetCol: ColumnId) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (!taskId) return;

    let updates: Partial<Task> = {};
    const todayStr = new Date().toISOString().split('T')[0];

    switch (targetCol) {
      case 'inbox':
        updates = { status: 'inbox' };
        break;
      case 'planned':
        updates = { status: 'planned' };
        break;
      case 'today':
        updates = { status: 'planned', dueDate: todayStr };
        break;
      case 'in_progress':
        const taskIp = tasks.find(t => t.id === taskId);
        const tagsIp = taskIp ? taskIp.tags.filter(t => t !== 'review') : [];
        updates = { status: 'in_progress', tags: tagsIp };
        break;
      case 'review':
        const taskRev = tasks.find(t => t.id === taskId);
        const tagsRev = taskRev ? [...taskRev.tags.filter(t => t !== 'review'), 'review'] : ['review'];
        updates = { status: 'in_progress', tags: tagsRev };
        break;
      case 'completed':
        updates = { status: 'completed' };
        break;
    }

    storageService.updateTask(taskId, updates);
    refreshData();
  };

  const toggleColumnCollapse = (columnId: string) => {
    setCollapsedColumns(prev => ({
      ...prev,
      [columnId]: !prev[columnId]
    }));
  };

  const getPriorityColor = (p: TaskPriority) => {
    switch (p) {
      case 'urgent': return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      case 'high': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'medium': return 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20';
      default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    }
  };

  // Filter tasks
  const filteredTasks = tasks.filter(t => {
    if (t.status === 'archived') return false;
    if (!searchQuery.trim()) return true;
    return t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
           (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));
  });

  // Render column list of tasks
  const renderColumnTasks = (colId: ColumnId, swimlaneKey?: string, swimlaneValue?: string) => {
    let list = filteredTasks.filter(t => isTaskInColumn(t, colId));

    // Apply swimlane filter if set
    if (groupBy === 'project' && swimlaneKey) {
      list = list.filter(t => t.projectId === swimlaneValue);
    } else if (groupBy === 'priority' && swimlaneKey) {
      list = list.filter(t => t.priority === swimlaneValue);
    } else if (groupBy === 'subject' && swimlaneKey) {
      list = list.filter(t => t.subjectId === swimlaneValue);
    }

    // Sort by AI Urgency Score if active
    if (isAiPriorityActive) {
      list = [...list].sort((a, b) => getAiUrgencyScore(b) - getAiUrgencyScore(a));
    }

    return (
      <div className="space-y-2.5 min-h-[150px] transition-all">
        {list.map((task) => {
          const project = projects.find(p => p.id === task.projectId);
          const score = getAiUrgencyScore(task);
          const isHot = score >= 15 && task.status !== 'completed';

          return (
            <div
              key={task.id}
              draggable
              onDragStart={(e) => handleDragStart(e, task.id)}
              onClick={() => onOpenTaskDetail(task.id)}
              className={cn(
                "p-3.5 bg-white dark:bg-[#060421]/90 border border-slate-200/50 dark:border-indigo-500/10 rounded-2xl hover:border-indigo-500 hover:scale-[1.01] cursor-grab active:cursor-grabbing transition-all duration-200 shadow-xs group relative overflow-hidden",
                isHot && "ring-1 ring-rose-500/30 dark:ring-rose-500/20"
              )}
            >
              {isHot && (
                <div className="absolute top-0 right-0 w-1.5 h-1.5 bg-rose-500 rounded-full m-2 animate-ping" />
              )}

              <div className="flex items-start justify-between gap-1.5 mb-2">
                <span className={cn("text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border", getPriorityColor(task.priority))}>
                  {language === 'ar'
                    ? (task.priority === 'urgent' ? 'عاجل 🔥' : task.priority === 'high' ? 'عالٍ' : task.priority === 'medium' ? 'متوسط' : 'منخفض')
                    : task.priority}
                </span>

                {isAiPriorityActive && (
                  <span className="text-[9px] font-black text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                    <Sparkles className="w-2.5 h-2.5" />
                    {score}
                  </span>
                )}
              </div>

              <h4 className={cn("text-xs font-black text-slate-800 dark:text-slate-100 mb-1.5 line-clamp-2", task.status === 'completed' && "line-through text-slate-400")}>
                {task.title}
              </h4>

              {task.description && (
                <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500 line-clamp-2 mb-2">
                  {task.description}
                </p>
              )}

              {/* Subtasks brief */}
              {task.subtasks.length > 0 && (
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 mb-2.5">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>
                    {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length}
                  </span>
                </div>
              )}

              {/* Card Footer tags/projects */}
              <div className="flex items-center justify-between border-t border-slate-100 dark:border-indigo-500/5 pt-2 mt-2">
                {project ? (
                  <span className="flex items-center gap-1 text-[10px] font-black text-slate-500">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: project.color }} />
                    <span className="truncate max-w-[80px]">{project.name}</span>
                  </span>
                ) : (
                  <span />
                )}

                {task.dueDate && (
                  <span className="flex items-center gap-1 text-[9px] font-extrabold text-slate-400">
                    <Clock className="w-3 h-3" />
                    {task.dueDate}
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {list.length === 0 && (
          <div className="border border-dashed border-slate-200/40 dark:border-indigo-500/5 rounded-2xl py-6 text-center">
            <span className="text-[10px] font-bold text-slate-400">
              {language === 'ar' ? 'اسحب المهام هنا' : 'Drop tasks here'}
            </span>
          </div>
        )}
      </div>
    );
  };

  // Get active lanes based on grouping type
  const getSwimlanes = () => {
    if (groupBy === 'none') return [{ key: 'all', label: 'All Items', value: 'all' }];
    if (groupBy === 'priority') {
      return [
        { key: 'urgent', label: language === 'ar' ? '🔥 عاجل جداً' : '🔥 Urgent', value: 'urgent' },
        { key: 'high', label: language === 'ar' ? '⭐ أولوية عالية' : '⭐ High Priority', value: 'high' },
        { key: 'medium', label: language === 'ar' ? '⚡ أولوية متوسطة' : '⚡ Medium Priority', value: 'medium' },
        { key: 'low', label: language === 'ar' ? '📁 أولوية منخفضة' : '📁 Low Priority', value: 'low' },
      ];
    }
    if (groupBy === 'project') {
      return [
        ...projects.map(p => ({ key: p.id, label: p.name, value: p.id, color: p.color })),
        { key: 'none', label: language === 'ar' ? 'مستقل (بدون مشروع)' : 'Standalone (No Project)', value: '' }
      ];
    }
    if (groupBy === 'subject') {
      return [
        ...subjects.map(s => ({ key: s.id, label: s.name, value: s.id, color: s.color })),
        { key: 'none', label: language === 'ar' ? 'مستقل (غير أكاديمي)' : 'Standalone (Personal)', value: '' }
      ];
    }
    return [];
  };

  return (
    <div className="flex flex-col h-full space-y-4 animate-fadeIn">
      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between bg-slate-50/50 dark:bg-indigo-500/3 border border-slate-200/50 dark:border-indigo-500/10 p-3 rounded-2xl">
        <div className="flex items-center gap-2">
          {/* AI Prioritization trigger */}
          <button
            onClick={() => setIsAiPriorityActive(!isAiPriorityActive)}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer shadow-xs",
              isAiPriorityActive
                ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md animate-pulse-subtle"
                : "bg-white hover:bg-slate-50 dark:bg-slate-900/40 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-indigo-500/10"
            )}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>{language === 'ar' ? 'الترتيب بالذكاء الاصطناعي' : 'AI Priority Sorting'}</span>
          </button>

          {/* Group swimlanes select */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-1.5 text-xs font-bold">
            <LayoutGrid className="w-3.5 h-3.5 text-indigo-500" />
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value as any)}
              className="bg-transparent text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none"
            >
              <option value="none">{language === 'ar' ? 'بدون مسارات' : 'No Swimlanes'}</option>
              <option value="priority">{language === 'ar' ? 'تصنيف حسب الأولوية' : 'Group Priority'}</option>
              <option value="project">{language === 'ar' ? 'تصنيف حسب المشروع' : 'Group Project'}</option>
              <option value="subject">{language === 'ar' ? 'تصنيف حسب المادة' : 'Group Subject'}</option>
            </select>
          </div>
        </div>

        {/* Filter Search */}
        <div className="flex items-center gap-2 shrink-0">
          <input
            type="text"
            placeholder={language === 'ar' ? 'بحث وتصفية المهام...' : 'Search tasks...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 w-full sm:w-48"
          />
          <button
            onClick={onQuickCreate}
            className="p-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Kanban Board Container */}
      <div className="flex-1 overflow-x-auto pb-4 scrollbar-thin">
        <div className="flex gap-4 min-w-[1200px] h-full items-start">
          {columns.map((col) => {
            const isCollapsed = collapsedColumns[col.id];
            const colTasks = filteredTasks.filter(t => isTaskInColumn(t, col.id));

            if (isCollapsed) {
              return (
                <div
                  key={col.id}
                  className="w-12 bg-slate-50/50 dark:bg-indigo-500/2 border border-slate-200/50 dark:border-indigo-500/5 rounded-2xl py-4 flex flex-col items-center gap-4 transition-all shrink-0 cursor-pointer hover:bg-slate-100 dark:hover:bg-indigo-500/5"
                  onClick={() => toggleColumnCollapse(col.id)}
                >
                  <button className="text-slate-400 hover:text-indigo-500">
                    <ChevronRight className={cn("w-4 h-4 rotate-90", language === 'ar' && "rotate-270")} />
                  </button>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 [writing-mode:vertical-lr] select-none">
                    {language === 'ar' ? col.labelAr : col.labelEn}
                  </span>
                  <span className="w-6 h-6 rounded-full bg-slate-200/60 dark:bg-indigo-500/10 text-slate-600 dark:text-indigo-400 flex items-center justify-center text-[10px] font-black">
                    {colTasks.length}
                  </span>
                </div>
              );
            }

            return (
              <div
                key={col.id}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, col.id)}
                className="w-72 bg-slate-50/30 dark:bg-[#030214]/30 border border-slate-200/30 dark:border-indigo-500/5 rounded-2xl p-4 flex flex-col flex-1 shrink-0 h-full max-h-[75vh]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-indigo-500/5 mb-4 shrink-0">
                  <div className="flex items-center gap-2">
                    <span className={cn("w-2 h-2 rounded-full", col.id === 'completed' ? "bg-emerald-500" : col.id === 'today' ? "bg-amber-500" : "bg-indigo-500")} />
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
                      {language === 'ar' ? col.labelAr : col.labelEn}
                    </h3>
                    <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 bg-slate-200/40 dark:bg-indigo-500/5 px-2 py-0.5 rounded-full">
                      {colTasks.length}
                    </span>
                  </div>
                  <button
                    onClick={() => toggleColumnCollapse(col.id)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-900"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Swimlanes Scroll Area */}
                <div className="flex-1 overflow-y-auto space-y-4 scrollbar-thin">
                  {getSwimlanes().map((lane) => {
                    const laneHasTasks = filteredTasks.some(
                      t => isTaskInColumn(t, col.id) && (
                        groupBy === 'none' ||
                        (groupBy === 'project' && t.projectId === lane.value) ||
                        (groupBy === 'priority' && t.priority === lane.value) ||
                        (groupBy === 'subject' && t.subjectId === lane.value)
                      )
                    );

                    if (groupBy !== 'none' && !laneHasTasks) return null;

                    return (
                      <div key={lane.key} className="space-y-2">
                        {groupBy !== 'none' && (
                          <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100/30 dark:border-indigo-500/3">
                            {('color' in lane) && (
                              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: lane.color }} />
                            )}
                            <span className="text-[9px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider">
                              {lane.label}
                            </span>
                          </div>
                        )}
                        {renderColumnTasks(col.id, groupBy === 'none' ? undefined : groupBy, lane.value)}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
