import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  List,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { EBOOK_CHAPTERS } from './data/ebookChapters';
import { INTERVIEW_QUESTIONS } from './data/interviewQuestions';
import { ChapterReader } from './components/ChapterReader';
import {
  AbTestSimulator,
  ElasticitySimulator,
  LagrangianSimulator,
  UpliftSimulator,
} from './components/Simulators';
import { InterviewDrill } from './components/InterviewDrill';
import { CodeAndRoadmap } from './components/CodeAndRoadmap';
import {
  LearningDepthMode,
  computeReadingProgress,
} from './utils/strategyMath';

type ActiveView = 'reader' | 'lab' | 'interview' | 'roadmap';

const STORAGE_KEYS = {
  completedChapters: 'ecom_ebook_completed_chapters_v1',
  masteredQuestions: 'ecom_ebook_mastered_questions_v1',
  checkedTasks: 'ecom_ebook_checked_tasks_v1',
  activeChapter: 'ecom_ebook_active_chapter_v1',
  darkMode: 'ecom_ebook_dark_mode_v1',
  depthMode: 'ecom_ebook_depth_mode_v1',
  checkpoints: 'ecom_ebook_checkpoints_v1',
};

function readStorageArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('reader');
  const [activeChapterIdx, setActiveChapterIdx] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.activeChapter);
      const num = saved ? Number(saved) : 0;
      return num >= 0 && num < EBOOK_CHAPTERS.length ? num : 0;
    } catch {
      return 0;
    }
  });
  const [completedChapters, setCompletedChapters] = useState<string[]>(() =>
    readStorageArray(STORAGE_KEYS.completedChapters)
  );
  const [masteredQuestions, setMasteredQuestions] = useState<string[]>(() =>
    readStorageArray(STORAGE_KEYS.masteredQuestions)
  );
  const [checkedTasks, setCheckedTasks] = useState<string[]>(() =>
    readStorageArray(STORAGE_KEYS.checkedTasks)
  );
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.darkMode) === 'true';
    } catch {
      return false;
    }
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [activeLabTab, setActiveLabTab] = useState<
    'uplift' | 'lagrangian' | 'elasticity' | 'abtest'
  >('uplift');
  const [roadmapTargetSection, setRoadmapTargetSection] = useState<
    'bibliography' | null
  >(null);
  const [depthMode, setDepthMode] = useState<LearningDepthMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.depthMode);
      if (saved === 'foundation' || saved === 'advanced' || saved === 'all') {
        return saved;
      }
      return 'all';
    } catch {
      return 'all';
    }
  });
  const [checkpointAnswers, setCheckpointAnswers] = useState<
    Record<string, number>
  >(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.checkpoints);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.darkMode, String(darkMode));
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.completedChapters,
        JSON.stringify(completedChapters)
      );
    } catch {
      // Ignore storage errors
    }
  }, [completedChapters]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.masteredQuestions,
        JSON.stringify(masteredQuestions)
      );
    } catch {
      // Ignore storage errors
    }
  }, [masteredQuestions]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.checkedTasks,
        JSON.stringify(checkedTasks)
      );
    } catch {
      // Ignore storage errors
    }
  }, [checkedTasks]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.activeChapter,
        String(activeChapterIdx)
      );
    } catch {
      // Ignore storage errors
    }
  }, [activeChapterIdx]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.depthMode, depthMode);
    } catch {
      // Ignore storage errors
    }
  }, [depthMode]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.checkpoints,
        JSON.stringify(checkpointAnswers)
      );
    } catch {
      // Ignore storage errors
    }
  }, [checkpointAnswers]);

  const readingProgress = useMemo(
    () => computeReadingProgress(completedChapters, EBOOK_CHAPTERS.length),
    [completedChapters]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { chapters: [], questions: [] };

    const chapters = EBOOK_CHAPTERS.map((ch, index) => ({ ch, index })).filter(
      ({ ch }) => {
        const hay = `${ch.title} ${ch.subtitle} ${ch.keyTakeaway} ${JSON.stringify(
          ch.blocks
        )}`.toLowerCase();
        return hay.includes(q);
      }
    );

    const questions = INTERVIEW_QUESTIONS.filter((item) => {
      const hay = `${item.question} ${item.coreAnswer} ${item.category} ${item.companyTag}`.toLowerCase();
      return hay.includes(q);
    });

    return { chapters, questions };
  }, [searchQuery]);

  const handleSelectChapter = (idx: number) => {
    if (idx < 0 || idx >= EBOOK_CHAPTERS.length) return;
    setActiveChapterIdx(idx);
    setActiveView('reader');
    setMobileTocOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleChapterComplete = (id: string) => {
    setCompletedChapters((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleMastered = (id: string) => {
    setMasteredQuestions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleTask = (id: string) => {
    setCheckedTasks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const navItems: { id: ActiveView; label: string }[] = [
    { id: 'reader', label: '电子书阅读' },
    { id: 'lab', label: '交互实验室' },
    { id: 'interview', label: '高频面试题' },
    { id: 'roadmap', label: '代码与冲刺' },
  ];

  const currentChapter = EBOOK_CHAPTERS[activeChapterIdx];

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917] dark:bg-[#141413] dark:text-[#EAE6DF]">
      {/* Top Bar Contract: strictly 3 zones separated by gap-8 */}
      <header className="border-b border-stone-200 dark:border-stone-800 bg-[#FBF9F5] dark:bg-[#141413]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveView('reader');
              setActiveChapterIdx(0);
            }}
            className="font-editorial text-lg font-bold tracking-tight text-stone-900 dark:text-stone-100 whitespace-nowrap shrink-0"
          >
            电商策略算法通关指南
          </a>

          <nav
            aria-label="主导航"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600 dark:text-stone-400"
          >
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveView(item.id);
                    setRoadmapTargetSection(null);
                  }}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#1E3A8A] dark:border-sky-400 text-stone-900 dark:text-stone-100'
                      : 'border-transparent hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setActiveView('interview')}
              className="px-4 py-2 text-xs font-medium text-white bg-[#1E3A8A] hover:bg-[#172D6E] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              开始模拟自测
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Strip (below header, scrollable if narrow) */}
      <div className="md:hidden border-b border-stone-200 dark:border-stone-800 bg-[#F7F4EE] dark:bg-[#1A1918] px-4 py-2 flex items-center gap-2 overflow-x-auto">
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveView(item.id);
                setRoadmapTargetSection(null);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-sm'
                  : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Workspace Utility Toolbar */}
      <div className="border-b border-stone-200/80 dark:border-stone-800/80 bg-white/60 dark:bg-[#181716]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            {activeView === 'reader' && (
              <button
                type="button"
                onClick={() => setMobileTocOpen((v) => !v)}
                className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 whitespace-nowrap"
              >
                <List className="w-3.5 h-3.5" />
                章节目录
              </button>
            )}
            <div className="flex items-center gap-2.5 text-xs text-stone-600 dark:text-stone-400">
              <BookOpen className="w-3.5 h-3.5 text-[#1E3A8A] dark:text-sky-400 shrink-0" />
              <span className="whitespace-nowrap">阅读进度</span>
              <div className="w-24 h-1.5 bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1E3A8A] dark:bg-sky-400 transition-all duration-300"
                  style={{ width: `${readingProgress}%` }}
                />
              </div>
              <span className="font-mono tabular-nums font-medium text-stone-800 dark:text-stone-200">
                {completedChapters.length}/{EBOOK_CHAPTERS.length} ({readingProgress}%)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-1 sm:flex-initial justify-end">
            <div className="relative flex-1 sm:w-64">
              <label htmlFor="ebook-search" className="sr-only">
                搜索章节或面试题
              </label>
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="ebook-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜知识点：成团、裂变、OneRec、拉格朗日..."
                className="w-full pl-8 pr-7 py-1.5 text-xs rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-200 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/30"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="清空搜索"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setDarkMode((v) => !v)}
              aria-label={darkMode ? '切换浅色纸质模式' : '切换深色护眼模式'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0"
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">纸质浅色</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">深色护眼</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Live Search Results Banner */}
      {searchQuery.trim() !== '' && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-6">
          <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1C1B1A] p-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100 dark:border-stone-800">
              <span className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                搜索结果：“{searchQuery}”
              </span>
              <span className="text-xs text-stone-500 font-mono tabular-nums">
                匹配 {searchResults.chapters.length} 个章节 ·{' '}
                {searchResults.questions.length} 道面试题
              </span>
            </div>

            {searchResults.chapters.length === 0 &&
            searchResults.questions.length === 0 ? (
              <p className="text-sm text-stone-500 py-4">
                未找到匹配内容，可尝试搜索 “裂变”、“Uplift”、“成团”、“PEPNet” 或 “SQL”。
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                {searchResults.chapters.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-stone-500">匹配章节</div>
                    {searchResults.chapters.map(({ ch, index }) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          handleSelectChapter(index);
                          setSearchQuery('');
                        }}
                        className="w-full text-left p-2.5 rounded-lg bg-[#F7F4EE] dark:bg-stone-900 hover:bg-[#EBE6DF] dark:hover:bg-stone-800 transition-colors"
                      >
                        <div className="text-xs text-[#1E3A8A] dark:text-sky-400 font-medium">
                          {ch.numberLabel}
                        </div>
                        <div className="text-sm font-medium text-stone-900 dark:text-stone-100 mt-0.5">
                          {ch.title}
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {searchResults.questions.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-stone-500">匹配真题</div>
                    {searchResults.questions.map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          setActiveView('interview');
                          setSearchQuery('');
                        }}
                        className="w-full text-left p-2.5 rounded-lg bg-[#F7F4EE] dark:bg-stone-900 hover:bg-[#EBE6DF] dark:hover:bg-stone-800 transition-colors"
                      >
                        <div className="text-xs text-[#78350F] dark:text-amber-400 font-medium">
                          {q.category} · {q.companyTag}
                        </div>
                        <div className="text-sm font-medium text-stone-900 dark:text-stone-100 mt-0.5">
                          {q.question}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8">
        {activeView === 'reader' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Sidebar Table of Contents */}
            <aside
              aria-label="电子书目录"
              className={`lg:col-span-4 xl:col-span-3 lg:sticky lg:top-6 ${
                mobileTocOpen ? 'block' : 'hidden lg:block'
              }`}
            >
              <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1C1B1A] p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 pb-3 border-b border-stone-100 dark:border-stone-800">
                  全书目录（共 {EBOOK_CHAPTERS.length} 节）
                </div>
                <nav className="mt-3 space-y-1">
                  {EBOOK_CHAPTERS.map((ch, idx) => {
                    const active = idx === activeChapterIdx;
                    const done = completedChapters.includes(ch.id);
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => handleSelectChapter(idx)}
                        className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors flex items-start justify-between gap-2 ${
                          active
                            ? 'bg-[#F4F7FB] dark:bg-sky-950/30 text-[#1E3A8A] dark:text-sky-300'
                            : 'text-stone-700 dark:text-stone-300 hover:bg-[#F7F4EE] dark:hover:bg-stone-800/60'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] font-medium opacity-75">
                            {ch.numberLabel} · {ch.stageLabel}
                          </div>
                          <div className="text-xs font-medium leading-snug mt-0.5 line-clamp-2">
                            {ch.title}
                          </div>
                        </div>
                        {done && (
                          <Check
                            aria-label="已学完"
                            className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1"
                          />
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>
            </aside>

            <div className="lg:col-span-8 xl:col-span-9 min-w-0">
              <ChapterReader
                chapter={currentChapter}
                chapterIndex={activeChapterIdx}
                totalChapters={EBOOK_CHAPTERS.length}
                isCompleted={completedChapters.includes(currentChapter.id)}
                depthMode={depthMode}
                selectedCheckpointOption={checkpointAnswers[currentChapter.id]}
                onChangeDepthMode={setDepthMode}
                onAnswerCheckpoint={(chapterId, optionIndex) =>
                  setCheckpointAnswers((prev) => ({
                    ...prev,
                    [chapterId]: optionIndex,
                  }))
                }
                onToggleComplete={handleToggleChapterComplete}
                onSelectChapter={handleSelectChapter}
                onNavigateView={(view, targetSection) => {
                  setActiveView(view);
                  if (view === 'roadmap' && targetSection === 'bibliography') {
                    setRoadmapTargetSection('bibliography');
                  } else {
                    setRoadmapTargetSection(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
              />
            </div>
          </div>
        )}

        {activeView === 'lab' && (
          <div className="max-w-4xl mx-auto pb-16">
            <div className="pb-6 border-b border-stone-200 dark:border-stone-800">
              <p className="text-xs tracking-wider uppercase text-stone-500 dark:text-stone-400">
                算法直觉沙盘 · 实时参数调优
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-stone-100 mt-1.5">
                电商策略交互实验室
              </h2>
              <p className="text-sm text-stone-600 dark:text-stone-400 mt-2">
                直接拖动模型与业务约束参数，直观理解公式背后的商业权衡与反事实效应。
              </p>
            </div>

            <div className="flex items-center gap-1.5 p-1 bg-[#F2EDE4] dark:bg-stone-900 rounded-lg mt-6 max-w-full overflow-x-auto w-fit">
              {[
                { id: 'uplift', label: '1. 裂变 Uplift 沙盘' },
                { id: 'lagrangian', label: '2. 团型背包分配' },
                { id: 'elasticity', label: '3. 奖励弹性定额' },
                { id: 'abtest', label: '4. 社交池溢出 A/B' },
              ].map((tab) => {
                const active = activeLabTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() =>
                      setActiveLabTab(
                        tab.id as 'uplift' | 'lagrangian' | 'elasticity' | 'abtest'
                      )
                    }
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-sm'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-6">
              {activeLabTab === 'uplift' && <UpliftSimulator />}
              {activeLabTab === 'lagrangian' && <LagrangianSimulator />}
              {activeLabTab === 'elasticity' && <ElasticitySimulator />}
              {activeLabTab === 'abtest' && <AbTestSimulator />}
            </div>
          </div>
        )}

        {activeView === 'interview' && (
          <InterviewDrill
            masteredIds={masteredQuestions}
            onToggleMastered={handleToggleMastered}
            onResetMastered={() => setMasteredQuestions([])}
          />
        )}

        {activeView === 'roadmap' && (
          <CodeAndRoadmap
            checkedTasks={checkedTasks}
            onToggleTask={handleToggleTask}
            initialSection={roadmapTargetSection}
            onConsumeInitialSection={() => setRoadmapTargetSection(null)}
          />
        )}
      </main>

      <footer className="border-t border-stone-200 dark:border-stone-800 py-6 px-4 sm:px-6 text-xs text-stone-500 dark:text-stone-400">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <span>电商策略算法通关指南 · 互动学习手册</span>
          <span>学习进度与打卡状态自动保存至本地浏览器</span>
        </div>
      </footer>
    </div>
  );
}
