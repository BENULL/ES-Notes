import React, { useMemo, useState } from 'react';
import strategyCoverImg from '../assets/images/ebook_strategy_cover_1797431086448.jpg';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  Clock,
  Lightbulb,
} from 'lucide-react';
import {
  AUTHORITATIVE_BOOKS,
  getChapterReferences,
} from '../data/authoritativeBooks';
import {
  ChapterBlock,
  EbookChapter,
  SimulatorKind,
  TIER_META,
} from '../data/ebookChapters';
import {
  ChapterTier,
  LearningDepthMode,
  gradeCheckpoint,
  shouldRenderBlockForDepth,
} from '../utils/strategyMath';
import {
  AbTestSimulator,
  ElasticitySimulator,
  LagrangianSimulator,
  UpliftSimulator,
} from './Simulators';

interface ChapterReaderProps {
  chapter: EbookChapter;
  chapterIndex: number;
  totalChapters: number;
  isCompleted: boolean;
  depthMode: LearningDepthMode;
  selectedCheckpointOption: number | undefined;
  onChangeDepthMode: (mode: LearningDepthMode) => void;
  onAnswerCheckpoint: (chapterId: string, optionIndex: number) => void;
  onToggleComplete: (id: string) => void;
  onSelectChapter: (index: number) => void;
  onNavigateView: (
    view: 'lab' | 'interview' | 'roadmap',
    targetSection?: 'bibliography'
  ) => void;
}

const renderSimulator = (kind: SimulatorKind) => {
  switch (kind) {
    case 'uplift':
      return <UpliftSimulator />;
    case 'lagrangian':
      return <LagrangianSimulator />;
    case 'elasticity':
      return <ElasticitySimulator />;
    case 'abtest':
      return <AbTestSimulator />;
  }
};

const TierKicker: React.FC<{ tier: ChapterTier }> = ({ tier }) => {
  const meta = TIER_META[tier];
  const colorClass =
    tier === 1
      ? 'text-emerald-800 dark:text-emerald-400'
      : tier === 2
      ? 'text-[#1E3A8A] dark:text-sky-400'
      : tier === 3
      ? 'text-[#78350F] dark:text-amber-400'
      : 'text-stone-700 dark:text-stone-300';

  return (
    <div className="flex items-center gap-2 text-xs mb-2">
      <span className={`font-mono font-semibold ${colorClass}`}>{meta.code}</span>
      <span aria-hidden="true" className="text-stone-300 dark:text-stone-700">
        ·
      </span>
      <span className="font-medium text-stone-700 dark:text-stone-300">
        {meta.name}
      </span>
      <span aria-hidden="true" className="text-stone-300 dark:text-stone-700">
        ·
      </span>
      <span className="text-stone-500 dark:text-stone-400">{meta.desc}</span>
    </div>
  );
};

export const ChapterReader: React.FC<ChapterReaderProps> = ({
  chapter,
  chapterIndex,
  totalChapters,
  isCompleted,
  depthMode,
  selectedCheckpointOption,
  onChangeDepthMode,
  onAnswerCheckpoint,
  onToggleComplete,
  onSelectChapter,
  onNavigateView,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const visibleBlocks = useMemo(
    () =>
      chapter.blocks.filter((block: ChapterBlock) =>
        shouldRenderBlockForDepth(block.tier, depthMode)
      ),
    [chapter.blocks, depthMode]
  );

  const checkpointResult = gradeCheckpoint(
    selectedCheckpointOption,
    chapter.checkpoint.correctIndex
  );

  const chapterRefs = useMemo(
    () => getChapterReferences(chapter.id),
    [chapter.id]
  );

  return (
    <article className="max-w-3xl mx-auto pb-16">
      {chapterIndex === 0 && (
        <section className="mb-10 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1C1B1A] overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
            <div className="md:col-span-7 p-7 flex flex-col justify-between">
              <div>
                <p className="text-xs tracking-widest uppercase text-stone-500 dark:text-stone-400">
                  2026 版 · 4 阶递进式实战手册
                </p>
                <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-stone-100 mt-2.5 leading-snug text-balance">
                  电商策略算法通关指南
                </h1>
                <p className="text-sm text-stone-600 dark:text-stone-300 mt-3 leading-relaxed">
                  拒绝纯公式堆砌，按“直觉破冰 → 原理与手算 → 工业实战 → 进阶抗压”四层学习曲线编排，结合美团、阿里、快手、京东真实算法落地与交互沙盘。
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 mt-6 pt-4 border-t border-stone-100 dark:border-stone-800 text-xs text-stone-500 dark:text-stone-400">
                <span>10 节精编体系</span>
                <span aria-hidden="true">·</span>
                <span>每章手算例题与过关检验</span>
                <span aria-hidden="true">·</span>
                <span>4 个实时算法沙盘</span>
              </div>
            </div>

            <div className="md:col-span-5 bg-[#F4EFE6] dark:bg-stone-900 relative min-h-[200px]">
              {!imgFailed ? (
                <img
                  src={strategyCoverImg}
                  alt="几何天平与供需平衡曲线插画，象征电商策略算法中的权衡与优化"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                  <BookOpen className="w-8 h-8 text-[#1E3A8A] dark:text-sky-400 mb-2" />
                  <span className="text-xs font-medium text-stone-600 dark:text-stone-300">
                    电商策略算法图谱
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <header className="pb-6 border-b border-stone-200 dark:border-stone-800">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500 dark:text-stone-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-[#1E3A8A] dark:text-sky-400">
              {chapter.stageLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{chapter.partLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-stone-800 dark:text-stone-200">
              {chapter.numberLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              约 {chapter.readMinutes} 分钟
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleComplete(chapter.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              isCompleted
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-50 dark:bg-stone-900 dark:text-stone-200 dark:border-stone-700'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            {isCompleted ? '本章已学完' : '标记本章已学'}
          </button>
        </div>

        <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-stone-100 mt-4 leading-tight text-balance">
          {chapter.title}
        </h2>
        <p className="text-base text-stone-600 dark:text-stone-400 mt-2.5 leading-relaxed">
          {chapter.subtitle}
        </p>

        <div className="mt-5 rounded-lg bg-[#F4EFE6] dark:bg-[#22201E] px-4 py-3.5 text-sm text-stone-800 dark:text-stone-200 leading-relaxed">
          <span className="font-semibold text-[#78350F] dark:text-amber-400 mr-2">
            核心要点：
          </span>
          {chapter.keyTakeaway}
        </div>

        {/* Learning Curve Depth Control */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-stone-100 dark:border-stone-800">
          <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
            章节学习深度切换：
          </span>
          <div className="flex items-center gap-1 p-1 bg-[#F2EDE4] dark:bg-stone-900 rounded-lg max-w-full overflow-x-auto">
            {[
              { id: 'all', label: '全量精读 (Lv.1–Lv.4)' },
              { id: 'foundation', label: '筑基模式 (Lv.1–Lv.2 直觉与手算)' },
              { id: 'advanced', label: '拔高模式 (Lv.3–Lv.4 工业与抗压)' },
            ].map((item) => {
              const active = depthMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeDepthMode(item.id as LearningDepthMode)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-sm'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div className="mt-8 space-y-8">
        {visibleBlocks.map((block, idx) => {
          if (block.type === 'prose') {
            return (
              <section key={idx} className="space-y-4">
                <div>
                  <TierKicker tier={block.tier} />
                  {block.heading && (
                    <h3 className="text-xl font-semibold text-stone-900 dark:text-stone-100">
                      {block.heading}
                    </h3>
                  )}
                </div>
                {block.paragraphs.map((p, pIdx) => (
                  <p
                    key={pIdx}
                    className="text-[15.5px] leading-[1.82] text-stone-700 dark:text-stone-300"
                  >
                    {p}
                  </p>
                ))}
              </section>
            );
          }

          if (block.type === 'analogy') {
            return (
              <section
                key={idx}
                className="rounded-xl border border-stone-200 dark:border-stone-800 bg-[#F7F4EE] dark:bg-[#1E1D1B] p-5"
              >
                <TierKicker tier={block.tier} />
                <div className="flex items-center gap-2 text-sm font-semibold text-[#78350F] dark:text-amber-400">
                  <Lightbulb className="w-4 h-4 shrink-0" />
                  <span>{block.title}</span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                  {block.body}
                </p>
              </section>
            );
          }

          if (block.type === 'formula') {
            return (
              <section
                key={idx}
                className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1C1B1A] p-5"
              >
                <TierKicker tier={block.tier} />
                <div className="text-sm font-semibold text-stone-800 dark:text-stone-200">
                  {block.title}
                </div>
                <div className="my-3.5 py-3.5 px-4 rounded-lg bg-[#FBF9F5] dark:bg-stone-900 text-center font-mono text-sm sm:text-base font-semibold text-[#1E3A8A] dark:text-sky-400 overflow-x-auto">
                  {block.expression}
                </div>
                <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                  {block.explanation}
                </p>
              </section>
            );
          }

          if (block.type === 'workedExample') {
            return (
              <section
                key={idx}
                className="rounded-xl border border-stone-200 dark:border-stone-800 bg-[#F7F4EE] dark:bg-[#1D1C1A] p-6"
              >
                <TierKicker tier={block.tier} />
                <div className="flex items-center gap-2 text-base font-semibold text-stone-900 dark:text-stone-100">
                  <Calculator className="w-4 h-4 text-[#1E3A8A] dark:text-sky-400 shrink-0" />
                  <h4>{block.title}</h4>
                </div>
                <p className="mt-3 text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                  <span className="font-semibold text-stone-900 dark:text-stone-100">
                    已知条件：
                  </span>
                  {block.scenario}
                </p>
                <ol className="mt-4 space-y-2.5 text-sm text-stone-700 dark:text-stone-300">
                  {block.steps.map((step, sIdx) => (
                    <li
                      key={sIdx}
                      className="rounded-lg bg-white dark:bg-[#141413] border border-stone-200/80 dark:border-stone-800 px-3.5 py-2.5 leading-relaxed"
                    >
                      {step}
                    </li>
                  ))}
                </ol>
                <div className="mt-4 pt-3 border-t border-stone-200 dark:border-stone-800 text-sm text-stone-800 dark:text-stone-200 leading-relaxed">
                  <span className="font-semibold text-emerald-800 dark:text-emerald-400 mr-1.5">
                    手算结论：
                  </span>
                  {block.conclusion}
                </div>
              </section>
            );
          }

          if (block.type === 'table') {
            return (
              <section key={idx} className="space-y-2.5">
                <TierKicker tier={block.tier} />
                <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                  {block.caption}
                </div>
                <div className="overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1C1B1A]">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-stone-200 dark:border-stone-800 bg-[#F7F4EE] dark:bg-stone-900">
                        {block.headers.map((h) => (
                          <th
                            key={h}
                            className="py-3 px-4 font-semibold text-stone-800 dark:text-stone-200 whitespace-nowrap"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                      {block.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`py-3 px-4 leading-relaxed ${
                                cIdx === 0
                                  ? 'font-medium text-stone-900 dark:text-stone-100'
                                  : 'text-stone-600 dark:text-stone-300'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          }

          if (block.type === 'caseStudy') {
            return (
              <section
                key={idx}
                className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1C1B1A] p-6"
              >
                <TierKicker tier={block.tier} />
                <div className="text-xs tracking-wide uppercase font-medium text-[#1E3A8A] dark:text-sky-400">
                  业界真实实战 · {block.company}
                </div>
                <h4 className="text-lg font-semibold text-stone-900 dark:text-stone-100 mt-1.5">
                  {block.title}
                </h4>
                <dl className="mt-4 space-y-3 text-sm leading-relaxed">
                  <div>
                    <dt className="font-semibold text-stone-800 dark:text-stone-200">
                      业务痛点：
                    </dt>
                    <dd className="text-stone-600 dark:text-stone-300 mt-0.5">
                      {block.painPoint}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-stone-800 dark:text-stone-200">
                      架构解法：
                    </dt>
                    <dd className="text-stone-600 dark:text-stone-300 mt-0.5">
                      {block.solution}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-stone-800 dark:text-stone-200">
                      落地收益：
                    </dt>
                    <dd className="text-stone-600 dark:text-stone-300 mt-0.5">
                      {block.impact}
                    </dd>
                  </div>
                </dl>
              </section>
            );
          }

          if (block.type === 'flow') {
            return (
              <section
                key={idx}
                className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1C1B1A] p-6"
              >
                <TierKicker tier={block.tier} />
                <h4 className="text-sm font-semibold text-stone-900 dark:text-stone-100 mb-4">
                  {block.title}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {block.steps.map((step, sIdx) => (
                    <div
                      key={sIdx}
                      className="rounded-lg bg-[#F7F4EE] dark:bg-stone-900 p-4"
                    >
                      <div className="text-sm font-semibold text-[#1E3A8A] dark:text-sky-400">
                        {step.label}
                      </div>
                      <p className="text-xs text-stone-600 dark:text-stone-300 mt-1.5 leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (block.type === 'simulator') {
            return (
              <section key={idx} className="space-y-3">
                <TierKicker tier={block.tier} />
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {block.description}
                </p>
                {renderSimulator(block.kind)}
              </section>
            );
          }

          return null;
        })}
      </div>

      {/* Verified Authoritative Books & Landmark Papers for Current Chapter */}
      {chapterRefs.length > 0 && (
        <section
          aria-label="本章权威参考书目与论文溯源"
          className="mt-8 rounded-xl border border-stone-200 dark:border-stone-800 bg-[#FBF9F5] dark:bg-[#191817] p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200/80 dark:border-stone-800">
            <div className="flex items-center gap-2 text-sm font-semibold text-stone-900 dark:text-stone-100">
              <BookMarked className="w-4 h-4 text-[#1E3A8A] dark:text-sky-400 shrink-0" />
              <span>本章权威书目与论文溯源</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigateView('roadmap', 'bibliography')}
              className="text-xs font-medium text-[#1E3A8A] dark:text-sky-400 hover:underline whitespace-nowrap"
            >
              查看全书 {AUTHORITATIVE_BOOKS.length} 部核验书目 →
            </button>
          </div>
          <ul className="mt-4 space-y-3.5">
            {chapterRefs.map((ref) => (
              <li
                key={ref.id}
                className="text-xs sm:text-[13px] leading-relaxed pb-3.5 last:pb-0 border-b last:border-b-0 border-stone-200/60 dark:border-stone-800/80"
              >
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="font-semibold text-[#78350F] dark:text-amber-400">
                    {ref.kind}
                  </span>
                  <span aria-hidden="true" className="text-stone-300 dark:text-stone-700">
                    ·
                  </span>
                  <span className="font-semibold text-stone-900 dark:text-stone-100">
                    {ref.title}
                  </span>
                </div>
                <div className="text-stone-500 dark:text-stone-400 mt-1">
                  {ref.authors} · {ref.publisherOrVenue} · {ref.isbnOrId}
                </div>
                <p className="text-stone-700 dark:text-stone-300 mt-1.5">
                  {ref.relevance}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Chapter End Cross-Links for Ch7/Ch8/Ch9 */}
      {(chapter.id === 'ch7' || chapter.id === 'ch8' || chapter.id === 'ch9') && (
        <div className="mt-8 rounded-xl border border-stone-200 dark:border-stone-800 bg-[#F4F7FB] dark:bg-sky-950/20 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm text-stone-800 dark:text-stone-200">
            {chapter.id === 'ch7'
              ? '准备好检验自己了吗？前往题库演练 8 道大厂三层连环追问。'
              : '查看带边界校验的 Python/PyTorch/SQL 完整模板，并记录 30 天复习打卡。'}
          </div>
          <button
            type="button"
            onClick={() =>
              onNavigateView(chapter.id === 'ch7' ? 'interview' : 'roadmap')
            }
            className="px-4 py-2 text-xs font-medium rounded-lg bg-[#1E3A8A] text-white hover:bg-[#172D6E] transition-colors whitespace-nowrap shrink-0"
          >
            {chapter.id === 'ch7' ? '进入高频面试题库' : '进入代码模板与打卡'}
          </button>
        </div>
      )}

      {/* Interactive Chapter Checkpoint Quiz */}
      <section className="mt-10 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1C1B1A] p-6">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-100 dark:border-stone-800">
          <div>
            <p className="text-xs tracking-wider uppercase text-stone-500 dark:text-stone-400">
              随堂过关检验 · 巩固本节学习曲线
            </p>
            <h4 className="text-base font-semibold text-stone-900 dark:text-stone-100 mt-1">
              {chapter.checkpoint.question}
            </h4>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {chapter.checkpoint.options.map((opt, oIdx) => {
            const isSelected = selectedCheckpointOption === oIdx;
            const isCorrectOpt = oIdx === chapter.checkpoint.correctIndex;
            let btnStyle =
              'border-stone-200 dark:border-stone-800 bg-[#FBF9F5] dark:bg-stone-900/50 text-stone-800 dark:text-stone-200 hover:bg-[#F2EDE4] dark:hover:bg-stone-800';
            if (checkpointResult.answered) {
              if (isCorrectOpt) {
                btnStyle =
                  'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200';
              } else if (isSelected && !isCorrectOpt) {
                btnStyle =
                  'border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200';
              }
            }

            return (
              <button
                key={oIdx}
                type="button"
                onClick={() => onAnswerCheckpoint(chapter.id, oIdx)}
                className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors flex items-start gap-3 ${btnStyle}`}
              >
                <span className="font-mono font-semibold shrink-0">
                  {String.fromCharCode(65 + oIdx)}.
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {checkpointResult.answered && (
          <div
            className={`mt-4 rounded-lg p-4 text-sm leading-relaxed flex items-start gap-2.5 ${
              checkpointResult.isCorrect
                ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                : 'bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
            }`}
          >
            {checkpointResult.isCorrect ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700 dark:text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
            )}
            <div>
              <span className="font-semibold mr-1.5">
                {checkpointResult.isCorrect ? '回答正确！' : '思路偏差，请看解析：'}
              </span>
              {chapter.checkpoint.explanation}
            </div>
          </div>
        )}
      </section>

      <footer className="mt-12 pt-6 border-t border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          disabled={chapterIndex === 0}
          onClick={() => onSelectChapter(chapterIndex - 1)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-white dark:hover:bg-stone-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          上一章
        </button>

        <button
          type="button"
          onClick={() => onToggleComplete(chapter.id)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-[#F7F4EE] dark:bg-stone-800 text-stone-800 dark:text-stone-100 hover:bg-[#EBE6DF] dark:hover:bg-stone-700 transition-colors whitespace-nowrap"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          {isCompleted ? '已完成本章学习' : '标记已学并继续'}
        </button>

        <button
          type="button"
          disabled={chapterIndex >= totalChapters - 1}
          onClick={() => onSelectChapter(chapterIndex + 1)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-[#1E3A8A] text-white hover:bg-[#172D6E] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
        >
          下一章
          <ArrowRight className="w-4 h-4" />
        </button>
      </footer>
    </article>
  );
};
