import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { storageService } from '../../services/storage';
import { Gift, Sparkles, CheckCircle2, Lock, Plus, Trophy } from 'lucide-react';

export const RewardsView: React.FC = () => {
  const { rewards, stats } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [xpCost, setXpCost] = useState(150);

  const handleRedeem = (rewardId: string) => {
    storageService.redeemReward(rewardId);
  };

  const handleCreateReward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || xpCost <= 0) return;

    storageService.createReward({
      title: title.trim(),
      description: description.trim() || undefined,
      xpCost: Number(xpCost),
    });
    setTitle('');
    setDescription('');
    setXpCost(150);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-20 md:pb-10 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Gift className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <span>متجر المكافآت الشخصية</span>
          </h2>
          <span className="text-xs text-slate-500">
            استبدل نقاط خبرتك (XP) بمكافآت واقعية تحفزك على مواصلة الانضباط والتركيز
          </span>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => setIsModalOpen(true)}
          icon={<Plus className="w-4 h-4" />}
        >
          إضافة مكافأة خاصة
        </Button>
      </div>

      {/* XP Balance Header */}
      <Card className="p-6 bg-gradient-to-r from-indigo-900 to-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
            <Trophy className="w-7 h-7" />
          </div>
          <div>
            <span className="text-xs text-indigo-200 font-semibold uppercase tracking-wider block">
              رصيدك الحالي من نقاط الخبرة
            </span>
            <div className="text-2xl font-black text-white flex items-center gap-2">
              <span>{stats.xp} XP</span>
              <span className="text-xs font-normal text-indigo-300 bg-indigo-500/30 px-2.5 py-0.5 rounded-full border border-indigo-400/20">
                المستوى {stats.level}
              </span>
            </div>
          </div>
        </div>

        <div className="text-xs text-indigo-200 text-center sm:text-end">
          كافئ نفسك عند تحقيق إنجازات حقيقية دون الشعور بالتقصير!
        </div>
      </Card>

      {/* Rewards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rewards.map((rew) => {
          const canAfford = stats.xp >= rew.xpCost;
          return (
            <Card
              key={rew.id}
              className={`p-5 flex flex-col justify-between space-y-4 transition-all ${
                rew.isUnlocked
                  ? 'border-emerald-500/40 bg-emerald-500/5'
                  : 'hover:border-indigo-500/40'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                    {rew.title}
                  </h3>
                  <Badge variant={rew.isUnlocked ? 'success' : 'indigo'} size="sm">
                    {rew.xpCost} XP
                  </Badge>
                </div>

                {rew.description && (
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {rew.description}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                {rew.isUnlocked ? (
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" />
                    تم الفتح والمكافأة
                  </span>
                ) : (
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" />
                    مقفل
                  </span>
                )}

                {!rew.isUnlocked && (
                  <Button
                    variant={canAfford ? 'primary' : 'secondary'}
                    size="sm"
                    disabled={!canAfford}
                    onClick={() => handleRedeem(rew.id)}
                  >
                    {canAfford ? 'استبدال الآن' : 'نقاط غير كافية'}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="إضافة مكافأة شخصية جديدة"
      >
        <form onSubmit={handleCreateReward} className="space-y-4">
          <Input
            label="اسم المكافأة"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثال: طلب وجبة بيتزا / لعب ساعة سوني"
            required
            autoFocus
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              الوصف
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="وصف مختصر لمناسبة هذه المكافأة..."
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              تكلفة النقاط (XP)
            </label>
            <input
              type="number"
              value={xpCost}
              onChange={(e) => setXpCost(Number(e.target.value))}
              min={10}
              step={10}
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100"
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="ghost"
              size="sm"
              type="button"
              onClick={() => setIsModalOpen(false)}
            >
              إلغاء
            </Button>
            <Button variant="primary" size="sm" type="submit">
              حفظ المكافأة
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
