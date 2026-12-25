import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookMarked, Check, CheckSquare, Copy, Square } from 'lucide-react';
import { CODE_TEMPLATES } from '../data/codingTemplates';
import {
  BookCategory,
  filterReferencesByCategory,
} from '../data/authoritativeBooks';

interface CodeAndRoadmapProps {
  checkedTasks: string[];
  onToggleTask: (taskId: string) => void;
  initialSection?: 'bibliography' | null;
  onConsumeInitialSection?: () => void;
}

const ROADMAP_TASKS = [
  {
    id: 'w1-1',
    week: '第 1 周 · 基石筑底',
    title: '手写裂变高并发开团锁奖状态机与 Multi-Head Attention 掩码逻辑',
  },
  {
    id: 'w1-2',
    week: '第 1 周 · 基石筑底',
    title: '刷完 30 道背包 DP、二分查找与 Top-K 堆高频 LeetCode 中等题',
  },
  {
    id: 'w1-3',
    week: '第 1 周 · 基石筑底',
    title: '默写裂变成团率、半截新客统计与新客 7 日留存 SQL 窗口函数',
  },
  {
    id: 'w2-1',
    week: '第 2 周 · 策略核心',
    title: '白板推导多团型 MCKP 凸壳剪枝、拉格朗日对偶与在途负债控速',
  },
  {
    id: 'w2-2',
    week: '第 2 周 · 策略核心',
    title: '理清 X/R-Learner 区别、Qini 曲线手算与剔除互助群假新人的纠偏',
  },
  {
    id: 'w2-3',
    week: '第 2 周 · 策略核心',
    title: '复盘奖金激励与定价内生性谬误、工具变量 IV 与 LightGBM 单调性约束',
  },
  {
    id: 'w3-1',
    week: '第 3 周 · 搜广推前沿',
    title: '精读 ESMM、快手 PEPNet（EPNet/PPNet）与飞猪因果广告/活动混排设计',
  },
  {
    id: 'w3-2',
    week: '第 3 周 · 搜广推前沿',
    title: '吃透快手 OneRec-V2（RQ-VAE、Lazy Dec-Only）与 DPO/GRPO 留存对齐',
  },
  {
    id: 'w4-1',
    week: '第 4 周 · 模拟实战',
    title: '用 STAR-Math 重写裂变或补贴项目经历并梳理图聚类 A/B 隔离讲法',
  },
  {
    id: 'w4-2',
    week: '第 4 周 · 模拟实战',
    title: '完成全部 8 道高压真题自测与 AI Coding 抢坑并发边界拆解演练',
  },
];

export const CodeAndRoadmap: React.FC<CodeAndRoadmapProps> = ({
  checkedTasks,
  onToggleTask,
  initialSection = null,
  onConsumeInitialSection,
}) => {
  const [activeCodeId, setActiveCodeId] = useState(CODE_TEMPLATES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [bookCategory, setBookCategory] = useState<BookCategory | '全部'>('全部');
  const bibliographyRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (initialSection === 'bibliography') {
      setBookCategory('全部');
      const rafId = window.requestAnimationFrame(() => {
        bibliographyRef.current?.scrollIntoView({
          behavior: 'auto',
          block: 'start',
        });
        onConsumeInitialSection?.();
      });
      return () => window.cancelAnimationFrame(rafId);
    }
  }, [initialSection, onConsumeInitialSection]);

  const activeTemplate =
    CODE_TEMPLATES.find((t) => t.id === activeCodeId) || CODE_TEMPLATES[0];

  const filteredBooks = useMemo(
    () => filterReferencesByCategory(bookCategory),
    [bookCategory]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeTemplate.code);
      setCopiedId(activeTemplate.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard API fallback ignored safely
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-16 space-y-12">
      <section>
        <div className="pb-5 border-b border-stone-200 dark:border-stone-800">
          <p className="text-xs tracking-wider uppercase text-stone-500 dark:text-stone-400">
            手撕代码与 SQL 模板库
          </p>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-stone-100 mt-1.5">
            高频工业级笔面试代码模板
          </h2>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-[#F2EDE4] dark:bg-stone-900 rounded-lg mt-6 max-w-full overflow-x-auto w-fit">
          {CODE_TEMPLATES.map((tpl) => {
            const active = tpl.id === activeTemplate.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setActiveCodeId(tpl.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                {tpl.category}
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1C1B1A] overflow-hidden">
          <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-stone-900 dark:text-stone-100">
                {activeTemplate.title}
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 font-mono">
                {activeTemplate.complexity}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors whitespace-nowrap"
            >
              {copiedId === activeTemplate.id ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  已复制代码
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  复制模板
                </>
              )}
            </button>
          </div>

          <pre className="p-5 overflow-x-auto text-xs sm:text-[13px] leading-relaxed font-code bg-[#FBF9F5] dark:bg-[#141413] text-stone-800 dark:text-stone-200">
            <code>{activeTemplate.code}</code>
          </pre>

          <div className="px-5 py-3.5 bg-[#F7F4EE] dark:bg-stone-900 border-t border-stone-200 dark:border-stone-800 text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
            <span className="font-semibold text-[#78350F] dark:text-amber-400 mr-1.5">
              面试官易考边界：
            </span>
            {activeTemplate.pitfalls}
          </div>
        </div>
      </section>

      <section>
        <div className="pb-5 border-b border-stone-200 dark:border-stone-800 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-wider uppercase text-stone-500 dark:text-stone-400">
              30 天复习打卡
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-stone-100 mt-1.5">
              策略算法通关进度清单
            </h2>
          </div>
          <span className="text-sm font-mono tabular-nums font-medium text-stone-700 dark:text-stone-300">
            已完成 {checkedTasks.length} / {ROADMAP_TASKS.length} 项
          </span>
        </div>

        <div className="mt-6 space-y-2.5">
          {ROADMAP_TASKS.map((task) => {
            const done = checkedTasks.includes(task.id);
            return (
              <button
                key={task.id}
                type="button"
                onClick={() => onToggleTask(task.id)}
                className="w-full text-left rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1C1B1A] px-4 py-3.5 flex items-start gap-3 hover:border-stone-300 dark:hover:border-stone-700 transition-colors"
              >
                {done ? (
                  <CheckSquare className="w-5 h-5 text-[#1E3A8A] dark:text-sky-400 shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-5 h-5 text-stone-400 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <div className="text-xs text-stone-500 dark:text-stone-400">
                    {task.week}
                  </div>
                  <div
                    className={`text-sm font-medium mt-0.5 ${
                      done
                        ? 'line-through text-stone-400 dark:text-stone-500'
                        : 'text-stone-900 dark:text-stone-100'
                    }`}
                  >
                    {task.title}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section
        id="bibliography"
        ref={bibliographyRef}
        aria-label="全书权威参考书目与论文索引"
        className="scroll-mt-6"
      >
        <div className="pb-5 border-b border-stone-200 dark:border-stone-800 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-wider uppercase text-stone-500 dark:text-stone-400">
              权威书籍 · 教材 · 顶会实证核验库
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-stone-100 mt-1.5">
              全书推荐书目与参考文献
            </h2>
          </div>
          <span className="text-xs font-mono tabular-nums text-stone-600 dark:text-stone-400">
            共核验 {filteredBooks.length} 部文献（含 ISBN / arXiv / 会议索引）
          </span>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-[#F2EDE4] dark:bg-stone-900 rounded-lg mt-6 max-w-full overflow-x-auto w-fit">
          {(
            ['全部', '因果与营销', '运筹与定价', '搜广推与机制', '实验与增长'] as const
          ).map((cat) => {
            const active = bookCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setBookCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredBooks.map((book) => (
            <article
              key={book.id}
              className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1C1B1A] p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                  <BookMarked className="w-3.5 h-3.5 text-[#1E3A8A] dark:text-sky-400 shrink-0" />
                  <span className="font-semibold text-[#78350F] dark:text-amber-400">
                    {book.kind}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{book.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{book.year}</span>
                </div>
                <h3 className="text-sm sm:text-[15px] font-semibold text-stone-900 dark:text-stone-100 mt-2 leading-snug">
                  {book.title}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1.5 leading-relaxed">
                  {book.authors} · {book.publisherOrVenue} · {book.isbnOrId}
                </p>
                <p className="text-xs text-stone-700 dark:text-stone-300 mt-2.5 leading-relaxed">
                  {book.relevance}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
