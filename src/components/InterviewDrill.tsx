import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import {
  INTERVIEW_QUESTIONS,
  QuestionCategory,
} from '../data/interviewQuestions';

interface InterviewDrillProps {
  masteredIds: string[];
  onToggleMastered: (id: string) => void;
  onResetMastered: () => void;
}

const CATEGORIES: ('全部' | QuestionCategory)[] = [
  '全部',
  '因果与营销',
  '运筹与定价',
  '搜广推与大模型',
  'A/B实验与归因',
];

export const InterviewDrill: React.FC<InterviewDrillProps> = ({
  masteredIds,
  onToggleMastered,
  onResetMastered,
}) => {
  const [category, setCategory] = useState<'全部' | QuestionCategory>('全部');
  const [openAnswers, setOpenAnswers] = useState<Record<string, boolean>>({});
  const [openFollowUps, setOpenFollowUps] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    if (category === '全部') return INTERVIEW_QUESTIONS;
    return INTERVIEW_QUESTIONS.filter((q) => q.category === category);
  }, [category]);

  const toggleAnswer = (id: string) => {
    setOpenAnswers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleFollowUp = (key: string) => {
    setOpenFollowUps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="max-w-4xl mx-auto pb-16">
      <div className="pb-6 border-b border-stone-200 dark:border-stone-800 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-wider uppercase text-stone-500 dark:text-stone-400">
            模拟面试自测 · 含 3 层连环追问
          </p>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-stone-100 mt-1.5">
            大厂高频真题通关题库
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-2">
            建议先自己口述 2 分钟思路，再展开标准回答与面试官连环追问要点。
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-stone-700 dark:text-stone-300 font-mono tabular-nums">
            已掌握 {masteredIds.length} / {INTERVIEW_QUESTIONS.length} 题
          </span>
          {masteredIds.length > 0 && (
            <button
              type="button"
              onClick={onResetMastered}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 border border-stone-200 dark:border-stone-700 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              清空记录
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 p-1 bg-[#F2EDE4] dark:bg-stone-900 rounded-lg mt-6 max-w-full overflow-x-auto w-fit">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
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

      <div className="mt-6 space-y-5">
        {filtered.map((q) => {
          const isMastered = masteredIds.includes(q.id);
          const answerVisible = !!openAnswers[q.id];

          return (
            <section
              key={q.id}
              className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1C1B1A] p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                  <span className="font-medium text-[#1E3A8A] dark:text-sky-400">
                    {q.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{q.difficulty}</span>
                  <span aria-hidden="true">·</span>
                  <span>{q.companyTag}</span>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleMastered(q.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isMastered
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                      : 'border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  {isMastered ? '已掌握' : '标记已掌握'}
                </button>
              </div>

              <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-100 mt-3 leading-snug">
                {q.question}
              </h3>

              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => toggleAnswer(q.id)}
                  aria-expanded={answerVisible}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1E3A8A] dark:text-sky-400 hover:underline"
                >
                  {answerVisible ? (
                    <>
                      <ChevronUp className="w-4 h-4" />
                      收起参考回答与追问
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      查看满分回答与 {q.followUps.length} 层追问
                    </>
                  )}
                </button>
              </div>

              {answerVisible && (
                <div className="mt-4 pt-4 border-t border-stone-100 dark:border-stone-800 space-y-4">
                  <div className="rounded-lg bg-[#F7F4EE] dark:bg-stone-900 p-4 text-sm leading-relaxed text-stone-800 dark:text-stone-200">
                    <div className="font-semibold text-stone-900 dark:text-stone-100 mb-1.5">
                      核心作答主干：
                    </div>
                    {q.coreAnswer}
                  </div>

                  <div className="space-y-2.5">
                    {q.followUps.map((f, fIdx) => {
                      const fKey = `${q.id}-${fIdx}`;
                      const fOpen = !!openFollowUps[fKey];
                      return (
                        <div
                          key={fKey}
                          className="rounded-lg border border-stone-200 dark:border-stone-800 bg-[#FBF9F5] dark:bg-stone-900/40 p-3.5"
                        >
                          <button
                            type="button"
                            onClick={() => toggleFollowUp(fKey)}
                            aria-expanded={fOpen}
                            className="w-full flex items-center justify-between gap-3 text-left"
                          >
                            <div className="text-sm font-medium text-stone-900 dark:text-stone-100">
                              <span className="text-[#78350F] dark:text-amber-400 mr-2">
                                {f.level}
                              </span>
                              {f.prompt}
                            </div>
                            {fOpen ? (
                              <ChevronUp className="w-4 h-4 text-stone-500 shrink-0" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-stone-500 shrink-0" />
                            )}
                          </button>

                          {fOpen && (
                            <p className="mt-2.5 pt-2.5 border-t border-stone-200/70 dark:border-stone-800 text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                              {f.answer}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
