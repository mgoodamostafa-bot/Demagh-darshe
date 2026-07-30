export interface WidgetConfig {
  id: string;
  titleEn: string;
  titleAr: string;
  isVisible: boolean;
  isPinned: boolean;
  isCollapsed: boolean;
  order: number;
}

export const DEFAULT_WIDGETS: WidgetConfig[] = [
  { id: 'ai_briefing', titleEn: 'AI Briefing', titleAr: 'الإيجاز الذكي', isVisible: true, isPinned: true, isCollapsed: false, order: 1 },
  { id: 'today_agenda', titleEn: 'Today’s Agenda', titleAr: 'جدول أعمال اليوم', isVisible: true, isPinned: true, isCollapsed: false, order: 2 },
  { id: 'quick_actions', titleEn: 'Quick Actions', titleAr: 'إجراءات سريعة', isVisible: true, isPinned: false, isCollapsed: false, order: 3 },
  { id: 'active_projects', titleEn: 'Active Projects', titleAr: 'المشاريع النشطة', isVisible: true, isPinned: false, isCollapsed: false, order: 4 },
  { id: 'knowledge_snapshot', titleEn: 'Knowledge Snapshot', titleAr: 'لقطة المعرفة', isVisible: true, isPinned: false, isCollapsed: false, order: 5 },
  { id: 'daily_progress', titleEn: 'Daily Progress Stats', titleAr: 'مؤشرات الإنجاز والتقدم', isVisible: true, isPinned: true, isCollapsed: false, order: 6 },
  { id: 'upcoming_deadlines', titleEn: 'Upcoming Deadlines', titleAr: 'المواعيد النهائية القادمة', isVisible: true, isPinned: false, isCollapsed: false, order: 7 },
  { id: 'focus_timer_compact', titleEn: 'Compact Focus Engine', titleAr: 'مؤقت التركيز السريع', isVisible: true, isPinned: false, isCollapsed: false, order: 8 },
];

const WIDGETS_KEY = 'demagh_darsh_widgets_v1';

export const widgetService = {
  getWidgets(): WidgetConfig[] {
    const raw = localStorage.getItem(WIDGETS_KEY);
    if (!raw) {
      return [...DEFAULT_WIDGETS];
    }
    try {
      const parsed = JSON.parse(raw) as WidgetConfig[];
      // Merge with default list to prevent errors from newer versions
      const merged = DEFAULT_WIDGETS.map((def) => {
        const found = parsed.find((p) => p.id === def.id);
        return found ? { ...def, ...found } : def;
      });
      return merged.sort((a, b) => a.order - b.order);
    } catch {
      return [...DEFAULT_WIDGETS];
    }
  },

  saveWidgets(widgets: WidgetConfig[]): void {
    localStorage.setItem(WIDGETS_KEY, JSON.stringify(widgets));
  },

  toggleVisibility(id: string): WidgetConfig[] {
    const list = this.getWidgets().map((w) => w.id === id ? { ...w, isVisible: !w.isVisible } : w);
    this.saveWidgets(list);
    return list;
  },

  togglePin(id: string): WidgetConfig[] {
    const list = this.getWidgets().map((w) => w.id === id ? { ...w, isPinned: !w.isPinned } : w);
    this.saveWidgets(list);
    return list;
  },

  toggleCollapse(id: string): WidgetConfig[] {
    const list = this.getWidgets().map((w) => w.id === id ? { ...w, isCollapsed: !w.isCollapsed } : w);
    this.saveWidgets(list);
    return list;
  },

  moveUp(id: string): WidgetConfig[] {
    const list = this.getWidgets();
    const index = list.findIndex((w) => w.id === id);
    if (index > 0) {
      // Swap order field
      const temp = list[index].order;
      list[index].order = list[index - 1].order;
      list[index - 1].order = temp;
      this.saveWidgets(list);
    }
    return this.getWidgets();
  },

  moveDown(id: string): WidgetConfig[] {
    const list = this.getWidgets();
    const index = list.findIndex((w) => w.id === id);
    if (index >= 0 && index < list.length - 1) {
      // Swap order field
      const temp = list[index].order;
      list[index].order = list[index + 1].order;
      list[index + 1].order = temp;
      this.saveWidgets(list);
    }
    return this.getWidgets();
  }
};
