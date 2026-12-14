import React from 'react';
import {
  BulletinData,
  BulletinFontId,
  getBulletinFontFamily,
  LORDS_PRAYER_BODY_DEFAULT,
  LORDS_PRAYER_INTRO_DEFAULT,
} from '../types/bulletin';
import { AutoResizeTextarea } from './AutoResizeTextarea';
import { ChungAngLogo } from './ChungAngLogo';
import { SectionBar } from './SectionBar';

interface BulletinPagesProps {
  data: BulletinData;
  onChange: <K extends keyof BulletinData>(
    key: K,
    value: BulletinData[K]
  ) => void;
  layoutMode: 'stack' | 'side-by-side';
  fontSizePx: number;
  fontId: BulletinFontId;
  showPlaceholders: boolean;
  sermon1TextareaRef?: React.RefObject<HTMLTextAreaElement | null>;
  sermon2TextareaRef?: React.RefObject<HTMLTextAreaElement | null>;
  page1ArticleRef?: React.RefObject<HTMLElement | null>;
  onSermon1KeyDown?: React.KeyboardEventHandler<HTMLTextAreaElement>;
  onSermon2KeyDown?: React.KeyboardEventHandler<HTMLTextAreaElement>;
}

export const BODY_TEXT_CLASS =
  'text-[length:var(--bulletin-body-size)] leading-[1.72]';
export const SCRIPTURE_TEXT_CLASS =
  'text-[length:var(--bulletin-scripture-size)] leading-[1.7] font-semibold';

export function BulletinPages({
  data,
  onChange,
  layoutMode,
  fontSizePx,
  fontId,
  showPlaceholders,
  sermon1TextareaRef,
  sermon2TextareaRef,
  page1ArticleRef,
  onSermon1KeyDown,
  onSermon2KeyDown,
}: BulletinPagesProps) {
  const ph = (text: string) => (showPlaceholders ? text : '');
  const selectedFontFamily = getBulletinFontFamily(fontId);

  const fillLordsPrayer = () => {
    if (!data.lordsPrayerIntro.trim()) {
      onChange('lordsPrayerIntro', LORDS_PRAYER_INTRO_DEFAULT);
    }
    onChange('lordsPrayerBody', LORDS_PRAYER_BODY_DEFAULT);
  };

  const fontVars = {
    '--bulletin-body-size': `${fontSizePx}px`,
    '--bulletin-scripture-size': `${fontSizePx + 1}px`,
    fontFamily: selectedFontFamily,
  } as React.CSSProperties;

  return (
    <div
      style={fontVars}
      className={`print-container mx-auto px-4 sm:px-6 pb-16 ${
        layoutMode === 'side-by-side'
          ? 'max-w-[1460px] grid grid-cols-1 xl:grid-cols-2 gap-8 items-start'
          : 'max-w-[820px] flex flex-col gap-10'
      }`}
    >
      {/* 1면 */}
      <section id="page-1" aria-label="1면 순서지" className="w-full">
        <div className="no-print flex items-center justify-between mb-2.5 px-1 text-xs font-medium text-zinc-500">
          <span className="tabular-nums tracking-tight text-zinc-700">
            01 · 앞면 — 예배 순서 및 말씀
          </span>
          <span className="tabular-nums text-zinc-400">A4 210 × 297mm</span>
        </div>

        <article
          ref={page1ArticleRef}
          className="bulletin-sheet bg-white rounded-[4px] shadow-[0_2px_6px_rgba(0,0,0,0.04),0_18px_48px_-12px_rgba(24,24,27,0.12)] border border-zinc-200/90 px-7 py-7 sm:px-10 sm:py-9 flex flex-col min-h-[1040px]"
        >
          {/* 상단 교회 로고 및 제목 */}
          <header className="flex items-center justify-center gap-3 sm:gap-4 mb-4">
            <ChungAngLogo />
            <div
              className={`flex flex-wrap items-baseline justify-center gap-x-2 gap-y-1 text-[30px] leading-tight font-bold tracking-tight text-stone-900 ${
                fontId === 'noto-sans' ? 'font-bulletin-serif' : ''
              }`}
            >
              <input
                type="text"
                value={data.dateText}
                onChange={(e) => onChange('dateText', e.target.value)}
                placeholder={ph('2026년 __월 __일')}
                aria-label="예배 날짜 입력"
                style={{ fieldSizing: 'content' } as React.CSSProperties}
                className="bulletin-input min-w-[140px] max-w-[280px] text-center bg-transparent border-b border-dashed border-zinc-300 focus:border-[#065F46] focus:outline-none focus:bg-emerald-50/40 hover:bg-zinc-50/80 rounded-[2px] px-1 py-0.5 placeholder:text-[15px] placeholder:text-zinc-400/80 placeholder:font-normal transition-colors duration-150 print:border-transparent"
              />
              <input
                type="text"
                value={data.serviceTitle}
                onChange={(e) => onChange('serviceTitle', e.target.value)}
                aria-label="예배 제목"
                style={{ fieldSizing: 'content' } as React.CSSProperties}
                className="bulletin-input min-w-[220px] text-center bg-transparent focus:outline-none focus:bg-emerald-50/40 hover:bg-zinc-50/80 rounded-[2px] px-1 py-0.5 transition-colors duration-150"
              />
            </div>
          </header>

          {/* 1면 외곽 테두리 박스 */}
          <div className="border-[1.5px] border-stone-800 flex flex-col flex-1">
            {/* 묵도 */}
            <SectionBar
              leftLabel="묵 도"
              rightLabel="인 도 자"
              noTopBorder
            />
            <div className="px-5 sm:px-7 py-3">
              <AutoResizeTextarea
                value={data.openingCall}
                onChange={(v) => onChange('openingCall', v)}
                placeholder={ph('묵도 및 예배 선언 말씀을 입력하세요')}
                minHeightClass="min-h-[34px]"
                fontSizeClass={BODY_TEXT_CLASS}
                fontSizePx={fontSizePx}
                fontId={fontId}
                align="left"
                ariaLabel="묵도 내용"
              />
            </div>

            {/* 찬송 1 */}
            <SectionBar
              leftLabel="찬 송"
              rightLabel="다 같 이"
              editableCenter
              centerValue={data.hymn1Title}
              onCenterChange={(v) => onChange('hymn1Title', v)}
              centerPlaceholder={ph('찬송가 제목 및 장수 입력')}
              ariaLabel="첫 번째 찬송 제목"
            />
            <div className="px-5 sm:px-7 py-3">
              <AutoResizeTextarea
                value={data.hymn1Lyrics}
                onChange={(v) => onChange('hymn1Lyrics', v)}
                placeholder={ph('1절 ~ 4절 찬송 가사를 입력하세요')}
                minHeightClass="min-h-[176px]"
                fontSizeClass={BODY_TEXT_CLASS}
                fontSizePx={fontSizePx}
                fontId={fontId}
                ariaLabel="첫 번째 찬송 가사"
              />
            </div>

            {/* 기도 */}
            <SectionBar
              leftLabel="기 도"
              rightLabel="맡 은 이"
              editableCenter
              centerValue={data.prayerNote}
              onCenterChange={(v) => onChange('prayerNote', v)}
              centerPlaceholder=""
              ariaLabel="기도 담당자 또는 메모 (선택)"
            />

            {/* 성경말씀 */}
            <SectionBar
              leftLabel="성경말씀"
              rightLabel="다 같 이"
              editableCenter
              centerValue={data.scriptureRef}
              onCenterChange={(v) => onChange('scriptureRef', v)}
              centerPlaceholder={ph('성경 구절 입력 (예: 누가복음 2:6~7)')}
              ariaLabel="성경말씀 구절"
            />
            <div className="px-5 sm:px-7 py-3">
              <AutoResizeTextarea
                value={data.scriptureText}
                onChange={(v) => onChange('scriptureText', v)}
                placeholder={ph('성경 본문 말씀을 입력하세요')}
                minHeightClass="min-h-[104px]"
                fontSizeClass={SCRIPTURE_TEXT_CLASS}
                fontSizePx={fontSizePx}
                fontId={fontId}
                ariaLabel="성경말씀 본문"
              />
            </div>

            {/* 제목 / 말씀 본문 1 */}
            <SectionBar
              leftLabel="제 목"
              rightLabel="인 도 자"
              editableCenter
              centerValue={data.sermonTitle}
              onCenterChange={(v) => onChange('sermonTitle', v)}
              centerPlaceholder={ph('설교 / 말씀 제목 입력')}
              ariaLabel="설교 제목"
            />
            <div
              onClick={() => sermon1TextareaRef?.current?.focus()}
              className="px-5 sm:px-7 py-3 flex-1 flex flex-col cursor-text"
            >
              <AutoResizeTextarea
                textareaRef={sermon1TextareaRef}
                value={data.sermonPart1}
                onChange={(v) => onChange('sermonPart1', v)}
                onKeyDown={onSermon1KeyDown}
                placeholder={ph('말씀 본문(1면)을 입력하세요')}
                minHeightClass="min-h-[120px]"
                fontSizeClass={BODY_TEXT_CLASS}
                fontSizePx={fontSizePx}
                fontId={fontId}
                ariaLabel="말씀 본문 1면"
              />
            </div>
          </div>
        </article>
      </section>

      {/* 2면 */}
      <section id="page-2" aria-label="2면 순서지" className="w-full">
        <div className="no-print flex items-center justify-between mb-2.5 px-1 text-xs font-medium text-zinc-500">
          <span className="tabular-nums tracking-tight text-zinc-700">
            02 · 뒷면 — 말씀 이어짐, 찬송 및 주기도문
          </span>
          <span className="tabular-nums text-zinc-400">A4 210 × 297mm</span>
        </div>

        <article className="bulletin-sheet bg-white rounded-[4px] shadow-[0_2px_6px_rgba(0,0,0,0.04),0_18px_48px_-12px_rgba(24,24,27,0.12)] border border-zinc-200/90 px-7 py-7 sm:px-10 sm:py-9 flex flex-col min-h-[1040px]">
          <div className="border-[1.5px] border-stone-800 flex flex-col flex-1">
            {/* 말씀 본문 2 (1면에서 이어짐) */}
            <div
              onClick={() => sermon2TextareaRef?.current?.focus()}
              className="px-5 sm:px-7 py-3 flex-1 flex flex-col cursor-text"
            >
              <AutoResizeTextarea
                textareaRef={sermon2TextareaRef}
                value={data.sermonPart2}
                onChange={(v) => onChange('sermonPart2', v)}
                onKeyDown={onSermon2KeyDown}
                placeholder={ph('1면에서 이어지는 말씀 본문(2면)을 입력하세요')}
                minHeightClass="min-h-[180px]"
                fontSizeClass={BODY_TEXT_CLASS}
                fontSizePx={fontSizePx}
                fontId={fontId}
                ariaLabel="말씀 본문 2면"
              />
            </div>

            {/* 찬송 2 */}
            <SectionBar
              leftLabel="찬 송"
              rightLabel="다 같 이"
              editableCenter
              centerValue={data.hymn2Title}
              onCenterChange={(v) => onChange('hymn2Title', v)}
              centerPlaceholder={ph('찬송가 제목 및 장수 입력')}
              ariaLabel="두 번째 찬송 제목"
            />
            <div className="px-5 sm:px-7 py-3">
              <AutoResizeTextarea
                value={data.hymn2Lyrics}
                onChange={(v) => onChange('hymn2Lyrics', v)}
                placeholder={ph('1절 ~ 4절 찬송 가사와 아멘을 입력하세요')}
                minHeightClass="min-h-[190px]"
                fontSizeClass={BODY_TEXT_CLASS}
                fontSizePx={fontSizePx}
                fontId={fontId}
                ariaLabel="두 번째 찬송 가사"
              />
            </div>

            {/* 주기도문 */}
            <SectionBar leftLabel="주기도문" rightLabel="다 같 이" />

            {/* 주기도 안내 문구 */}
            <div className="relative border-b border-stone-800 px-5 sm:px-7 py-3 flex items-center justify-center">
              <AutoResizeTextarea
                value={data.lordsPrayerIntro}
                onChange={(v) => onChange('lordsPrayerIntro', v)}
                placeholder={ph('예배 마무리 안내 문구를 입력하세요')}
                minHeightClass="min-h-[26px]"
                fontSizeClass={BODY_TEXT_CLASS}
                fontSizePx={fontSizePx}
                fontId={fontId}
                align="center"
                ariaLabel="주기도 안내 문구"
              />
            </div>

            {/* 주기도문 본문 */}
            <div className="relative px-5 sm:px-7 py-3 group">
              {!data.lordsPrayerBody.trim() && (
                <button
                  type="button"
                  onClick={fillLordsPrayer}
                  className="no-print absolute right-3 top-2.5 text-xs font-medium text-[#065F46] hover:text-white border border-[#065F46]/30 hover:border-[#065F46] bg-emerald-50/70 hover:bg-[#065F46] px-2.5 py-1 rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer"
                >
                  주기도문 자동 입력
                </button>
              )}
              <AutoResizeTextarea
                value={data.lordsPrayerBody}
                onChange={(v) => onChange('lordsPrayerBody', v)}
                placeholder={ph('주기도문 내용을 입력하세요')}
                minHeightClass="min-h-[152px]"
                fontSizeClass={BODY_TEXT_CLASS}
                fontSizePx={fontSizePx}
                fontId={fontId}
                align="center"
                ariaLabel="주기도문 본문"
              />
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}
