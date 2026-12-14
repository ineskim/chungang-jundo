/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Download, Eye, Minus, Plus, Printer, RotateCcw, X } from 'lucide-react';
import { BulletinExportView } from './components/BulletinExportView';
import { BulletinPages } from './components/BulletinPages';
import { PreviewModal } from './components/PreviewModal';
import {
  BLANK_BULLETIN,
  BULLETIN_FONTS,
  BulletinData,
  BulletinFontId,
  SAMPLE_BULLETIN,
} from './types/bulletin';
import { exportBulletinToPdf } from './utils/exportPdf';
import {
  findFittingSplitIndex,
  getAvailableSermon1Height,
} from './utils/sermonReflow';

const STORAGE_KEY = 'chungang-evangelism-bulletin-v1';
const FONT_SIZE_STORAGE_KEY = 'chungang-evangelism-fontsize-v1';
const FONT_ID_STORAGE_KEY = 'chungang-evangelism-fontid-v1';
const DEFAULT_FONT_SIZE_PX = 13.5;
const MIN_FONT_SIZE_PX = 8;
const MAX_FONT_SIZE_PX = 48;
const FONT_STEP_PX = 0.5;

function loadInitialBulletin(): BulletinData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return BLANK_BULLETIN;
    const parsed = JSON.parse(raw) as Partial<BulletinData>;
    return {
      ...BLANK_BULLETIN,
      ...parsed,
    };
  } catch {
    return BLANK_BULLETIN;
  }
}

function loadInitialFontSize(): number {
  try {
    const raw = localStorage.getItem(FONT_SIZE_STORAGE_KEY);
    if (!raw) return DEFAULT_FONT_SIZE_PX;
    const num = Number(raw);
    if (
      Number.isFinite(num) &&
      num >= MIN_FONT_SIZE_PX &&
      num <= MAX_FONT_SIZE_PX
    ) {
      return num;
    }
    return DEFAULT_FONT_SIZE_PX;
  } catch {
    return DEFAULT_FONT_SIZE_PX;
  }
}

function loadInitialFontId(): BulletinFontId {
  try {
    const raw = localStorage.getItem(FONT_ID_STORAGE_KEY);
    if (raw && BULLETIN_FONTS.some((f) => f.id === raw)) {
      return raw as BulletinFontId;
    }
    return 'noto-sans';
  } catch {
    return 'noto-sans';
  }
}

export default function App() {
  const [data, setData] = useState<BulletinData>(loadInitialBulletin);
  const [previousSnapshot, setPreviousSnapshot] =
    useState<BulletinData | null>(null);
  const [layoutMode, setLayoutMode] = useState<'stack' | 'side-by-side'>(
    'side-by-side'
  );
  const [fontSizePx, setFontSizePx] = useState<number>(loadInitialFontSize);
  const [fontId, setFontId] = useState<BulletinFontId>(loadInitialFontId);
  const [showPlaceholders, setShowPlaceholders] = useState<boolean>(true);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);
  const [printBlockedNotice, setPrintBlockedNotice] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const page1ExportRef = useRef<HTMLDivElement>(null);
  const page2ExportRef = useRef<HTMLDivElement>(null);
  const page1ArticleRef = useRef<HTMLElement>(null);
  const sermon1TextareaRef = useRef<HTMLTextAreaElement>(null);
  const sermon2TextareaRef = useRef<HTMLTextAreaElement>(null);
  const autoFlowRef = useRef<{ active: boolean; joiner: string }>({
    active: false,
    joiner: ' ',
  });
  const pendingPage1CursorRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [data]);

  useEffect(() => {
    try {
      localStorage.setItem(FONT_SIZE_STORAGE_KEY, String(fontSizePx));
    } catch {
      // Ignore storage quota errors
    }
  }, [fontSizePx]);

  useEffect(() => {
    try {
      localStorage.setItem(FONT_ID_STORAGE_KEY, fontId);
    } catch {
      // Ignore storage quota errors
    }
  }, [fontId]);

  // 1면 말씀 본문이 1면 페이지 높이를 넘기면 자동으로 2면(뒷면)으로 넘기고,
  // 글자 크기를 줄여 여유가 생기면 다시 1면으로 당겨옴
  useLayoutEffect(() => {
    const articleEl = page1ArticleRef.current;
    const textareaEl = sermon1TextareaRef.current;
    if (!articleEl || !textareaEl) return;

    if (textareaEl.clientWidth <= 0) return;

    const availableHeight = getAvailableSermon1Height(articleEl, textareaEl);
    const isEditingPage2 =
      document.activeElement === sermon2TextareaRef.current;

    const part1 = data.sermonPart1;
    const part2 = data.sermonPart2;

    // 1) 1면이 허용 높이를 초과하는 경우 -> 넘치는 부분을 2면 앞으로 이동
    const part1SplitIdx = findFittingSplitIndex(
      part1,
      textareaEl,
      availableHeight
    );

    if (part1SplitIdx < part1.length) {
      const activeEl = document.activeElement;
      const wasEditingPart1 = activeEl === sermon1TextareaRef.current;
      const cursorPos = wasEditingPart1
        ? (sermon1TextareaRef.current?.selectionStart ?? 0)
        : 0;

      const rawHead = part1.slice(0, part1SplitIdx);
      const nextPart1 = rawHead.replace(/[ \t\n]+$/, '');
      const removedJoiner = rawHead.slice(nextPart1.length);
      const rawTail = part1.slice(part1SplitIdx);
      const leadingNewlinesMatch = rawTail.match(/^\n+/);
      const trimmedLeadLen = leadingNewlinesMatch
        ? leadingNewlinesMatch[0].length
        : 0;
      const tailClean = rawTail.slice(trimmedLeadLen);

      let nextPart2 = part2;
      let joinerForCombined = removedJoiner;

      if (tailClean) {
        if (!part2) {
          nextPart2 = tailClean;
        } else {
          const needsSpace =
            !/[\s\n]$/.test(tailClean) && !/^[\s\n]/.test(part2);
          nextPart2 = needsSpace ? `${tailClean} ${part2}` : `${tailClean}${part2}`;
        }
      }

      if (!joinerForCombined && part1.length > nextPart1.length) {
        joinerForCombined = trimmedLeadLen > 0 ? '\n' : '';
      }

      autoFlowRef.current = {
        active: true,
        joiner: joinerForCombined || ' ',
      };

      if (nextPart1 !== part1 || nextPart2 !== part2) {
        setData((prev) => ({
          ...prev,
          sermonPart1: nextPart1,
          sermonPart2: nextPart2,
        }));

        if (wasEditingPart1 && cursorPos >= part1SplitIdx) {
          const targetOffset = Math.max(
            0,
            cursorPos - part1SplitIdx - trimmedLeadLen
          );
          requestAnimationFrame(() => {
            const p2El = sermon2TextareaRef.current;
            if (!p2El) return;
            p2El.focus();
            p2El.setSelectionRange(targetOffset, targetOffset);
          });
        }
      }
      return;
    }

    // 2) 이전에 자동 넘김이 발생했고 현재 2면을 직접 편집 중이 아닐 때,
    //    글자 크기 축소 등으로 1면에 여유가 생기면 2면 앞부분을 다시 1면으로 복원
    if (autoFlowRef.current.active && part2 && !isEditingPage2) {
      const joiner = autoFlowRef.current.joiner;
      const combined = part1 ? `${part1}${joiner}${part2}` : part2;
      const combinedSplitIdx = findFittingSplitIndex(
        combined,
        textareaEl,
        availableHeight
      );

      if (combinedSplitIdx > part1.length) {
        if (combinedSplitIdx >= combined.length) {
          autoFlowRef.current = { active: false, joiner: ' ' };
          setData((prev) => ({
            ...prev,
            sermonPart1: combined,
            sermonPart2: '',
          }));
        } else {
          const rawHead = combined.slice(0, combinedSplitIdx);
          const nextPart1 = rawHead.replace(/[ \t\n]+$/, '');
          const nextJoiner = rawHead.slice(nextPart1.length) || ' ';
          const nextPart2 = combined.slice(combinedSplitIdx).replace(/^\n+/, '');
          if (nextPart1 !== part1 || nextPart2 !== part2) {
            autoFlowRef.current = { active: true, joiner: nextJoiner };
            setData((prev) => ({
              ...prev,
              sermonPart1: nextPart1,
              sermonPart2: nextPart2,
            }));
          }
        }
      }
    }

    if (pendingPage1CursorRef.current !== null) {
      const targetPos = pendingPage1CursorRef.current;
      pendingPage1CursorRef.current = null;
      requestAnimationFrame(() => {
        const p1El = sermon1TextareaRef.current;
        if (!p1El) return;
        const clamped = Math.min(targetPos, p1El.value.length);
        p1El.focus();
        p1El.setSelectionRange(clamped, clamped);
      });
    }
  }, [
    data.dateText,
    data.serviceTitle,
    data.openingCall,
    data.hymn1Title,
    data.hymn1Lyrics,
    data.prayerNote,
    data.scriptureRef,
    data.scriptureText,
    data.sermonTitle,
    data.sermonPart1,
    data.sermonPart2,
    fontSizePx,
    fontId,
    layoutMode,
  ]);

  const handleFieldChange = <K extends keyof BulletinData>(
    key: K,
    value: BulletinData[K]
  ) => {
    setPreviousSnapshot(null);
    if (key === 'sermonPart2' && !String(value).trim()) {
      autoFlowRef.current = { active: false, joiner: ' ' };
    }
    setData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSermon1KeyDown: React.KeyboardEventHandler<HTMLTextAreaElement> = (
    e
  ) => {
    if (e.nativeEvent.isComposing) return;
    const el = e.currentTarget;
    if (
      e.key === 'ArrowRight' &&
      el.selectionStart === el.value.length &&
      el.selectionEnd === el.value.length &&
      data.sermonPart2.length > 0
    ) {
      e.preventDefault();
      const p2El = sermon2TextareaRef.current;
      if (p2El) {
        p2El.focus();
        p2El.setSelectionRange(0, 0);
      }
    }
  };

  const handleSermon2KeyDown: React.KeyboardEventHandler<HTMLTextAreaElement> = (
    e
  ) => {
    if (e.nativeEvent.isComposing) return;
    const el = e.currentTarget;
    const atStart = el.selectionStart === 0 && el.selectionEnd === 0;
    if (!atStart) return;

    if (e.key === 'Backspace') {
      e.preventDefault();
      const p1El = sermon1TextareaRef.current;
      if (!p1El) return;

      if (el.value.length === 0 || data.sermonPart1.length === 0) {
        const endPos = data.sermonPart1.length;
        p1El.focus();
        p1El.setSelectionRange(endPos, endPos);
        return;
      }

      const nextPart1 = data.sermonPart1.slice(0, -1);
      pendingPage1CursorRef.current = nextPart1.length;
      p1El.focus();
      setData((prev) => ({
        ...prev,
        sermonPart1: nextPart1,
      }));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const p1El = sermon1TextareaRef.current;
      if (p1El) {
        const endPos = data.sermonPart1.length;
        p1El.focus();
        p1El.setSelectionRange(endPos, endPos);
      }
    }
  };

  const decreaseFontSize = () => {
    setFontSizePx((prev) =>
      Math.max(MIN_FONT_SIZE_PX, Math.round((prev - FONT_STEP_PX) * 10) / 10)
    );
  };

  const increaseFontSize = () => {
    setFontSizePx((prev) =>
      Math.min(MAX_FONT_SIZE_PX, Math.round((prev + FONT_STEP_PX) * 10) / 10)
    );
  };

  const handleClearAll = () => {
    setPreviousSnapshot(data);
    autoFlowRef.current = { active: false, joiner: ' ' };
    setData({
      ...BLANK_BULLETIN,
      serviceTitle: data.serviceTitle || BLANK_BULLETIN.serviceTitle,
    });
  };

  const handleRestorePrevious = () => {
    if (!previousSnapshot) return;
    autoFlowRef.current = { active: false, joiner: ' ' };
    setData(previousSnapshot);
    setPreviousSnapshot(null);
  };

  const handleLoadSample = () => {
    setPreviousSnapshot(data);
    autoFlowRef.current = { active: false, joiner: ' ' };
    setData(SAMPLE_BULLETIN);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleDownloadPdf = async () => {
    if (!page1ExportRef.current || !page2ExportRef.current || isExportingPdf) {
      return;
    }
    setExportError(null);
    setIsExportingPdf(true);
    try {
      const baseName = [data.dateText.trim(), data.serviceTitle.trim()]
        .filter(Boolean)
        .join(' ');
      await exportBulletinToPdf(
        page1ExportRef.current,
        page2ExportRef.current,
        baseName || '중앙교회_전도회주일_순서지'
      );
      setPrintBlockedNotice(false);
    } catch {
      setExportError(
        'PDF 생성 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.'
      );
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handlePrint = () => {
    setPrintBlockedNotice(false);
    const start = Date.now();
    try {
      window.print();
    } catch {
      setPrintBlockedNotice(true);
      return;
    }
    const elapsed = Date.now() - start;
    if (elapsed < 100 && window.self !== window.top) {
      setPrintBlockedNotice(true);
    }
  };

  return (
    <div className="studio-canvas min-h-screen text-zinc-900">
      {/* 상단 바: 3-Zone Contract */}
      <header className="no-print sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-zinc-200/80">
        <div className="max-w-[1460px] mx-auto flex items-center justify-between gap-8 px-4 sm:px-6 py-3">
          {/* Zone 1: Brand wordmark (single line) */}
          <a
            href="#page-1"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('page-1');
            }}
            className="inline-flex items-center gap-2.5 text-base sm:text-lg font-bold tracking-tight text-zinc-950 whitespace-nowrap shrink-0"
          >
            <img
              src="/assets/aistudio/LOGO_ffa27e40.png"
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="h-7 w-auto shrink-0 object-contain"
            />
            <span>중앙교회 전도회주일 순서지</span>
          </a>

          {/* Zone 2: Clean single-line text links */}
          <nav
            aria-label="문서 탐색 및 도구"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-500"
          >
            <button
              type="button"
              onClick={() => scrollToSection('page-1')}
              className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              1면 보기
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('page-2')}
              className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              2면 보기
            </button>
            <button
              type="button"
              onClick={() => setIsPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 hover:text-zinc-950 hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span>미리보기</span>
            </button>
            <button
              type="button"
              onClick={handleLoadSample}
              className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              원본 예시 채우기
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              내용 비우기
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 hover:text-zinc-950 hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 shrink-0" />
              <span>인쇄</span>
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isExportingPdf}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#065F46] rounded-lg hover:bg-[#047857] shadow-xs disabled:opacity-60 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{isExportingPdf ? 'PDF 생성 중...' : 'PDF 저장'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* 작업 공간 도구 모음 (인쇄 시 숨김) */}
      <div className="no-print max-w-[1460px] mx-auto px-4 sm:px-6 pt-5 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white/90 backdrop-blur-xs border border-zinc-200/90 rounded-xl px-4 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-zinc-500">
            <span className="font-medium text-zinc-700">A4 2면 양식</span>
            <span aria-hidden="true">·</span>
            <span>제목 유지, 내용 직접 입력</span>
            <span aria-hidden="true">·</span>
            <span>1면 초과 시 뒷면 자동 연결</span>

            {previousSnapshot && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={handleRestorePrevious}
                  className="inline-flex items-center gap-1 text-[#065F46] font-semibold underline underline-offset-4 hover:text-[#047857] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>방금 변경 되돌리기</span>
                </button>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* 모바일용 빠른 액션 */}
            <div className="flex md:hidden items-center gap-3 text-xs font-medium text-zinc-700">
              <button
                type="button"
                onClick={() => setIsPreviewOpen(true)}
                className="underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                미리보기
              </button>
              <button
                type="button"
                onClick={handleLoadSample}
                className="underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                예시 채우기
              </button>
              <button
                type="button"
                onClick={handleClearAll}
                className="underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                비우기
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                인쇄
              </button>
            </div>

            {/* 안내 문구 표시 토글 */}
            <div
              role="group"
              aria-label="빈칸 표시 방식"
              className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg"
            >
              <button
                type="button"
                onClick={() => setShowPlaceholders(true)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  showPlaceholders
                    ? 'bg-white text-zinc-950 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                입력 안내
              </button>
              <button
                type="button"
                onClick={() => setShowPlaceholders(false)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  !showPlaceholders
                    ? 'bg-white text-zinc-950 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                순수 빈칸
              </button>
            </div>

            {/* 서체 선택 (4종) */}
            <div
              role="group"
              aria-label="서체 선택"
              className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg"
            >
              {BULLETIN_FONTS.map((font) => (
                <button
                  key={font.id}
                  type="button"
                  onClick={() => setFontId(font.id)}
                  style={{ fontFamily: font.fontFamily }}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    fontId === font.id
                      ? 'bg-white text-zinc-950 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  {font.label}
                </button>
              ))}
            </div>

            {/* 글자 크기 +/- 스테퍼 */}
            <div
              role="group"
              aria-label="본문 글자 크기 조절"
              className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg"
            >
              <button
                type="button"
                onClick={decreaseFontSize}
                disabled={fontSizePx <= MIN_FONT_SIZE_PX}
                aria-label="글자 크기 작게"
                className="inline-flex items-center justify-center w-7 h-6 rounded-md text-zinc-600 hover:bg-white hover:text-zinc-950 disabled:opacity-35 disabled:hover:bg-transparent transition-all duration-150 cursor-pointer shrink-0"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setFontSizePx(DEFAULT_FONT_SIZE_PX)}
                title="기본 크기(13.5px)로 되돌리기"
                className="px-2 py-1 text-xs font-semibold tabular-nums text-zinc-950 bg-white rounded-md shadow-xs min-w-[54px] text-center whitespace-nowrap shrink-0 cursor-pointer"
              >
                {fontSizePx}px
              </button>
              <button
                type="button"
                onClick={increaseFontSize}
                disabled={fontSizePx >= MAX_FONT_SIZE_PX}
                aria-label="글자 크기 크게"
                className="inline-flex items-center justify-center w-7 h-6 rounded-md text-zinc-600 hover:bg-white hover:text-zinc-950 disabled:opacity-35 disabled:hover:bg-transparent transition-all duration-150 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 보기 방식 */}
            <div
              role="group"
              aria-label="페이지 보기 방식"
              className="hidden xl:flex items-center gap-1 p-1 bg-zinc-100 rounded-lg"
            >
              <button
                type="button"
                onClick={() => setLayoutMode('side-by-side')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  layoutMode === 'side-by-side'
                    ? 'bg-white text-zinc-950 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                나란히 보기
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('stack')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  layoutMode === 'stack'
                    ? 'bg-white text-zinc-950 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                세로 보기
              </button>
            </div>
          </div>
        </div>

        {/* 미리보기 iframe 인쇄 차단 안내 */}
        {printBlockedNotice && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 bg-white border border-zinc-200 px-4 py-2.5 rounded-xl shadow-xs text-xs sm:text-sm text-zinc-800">
            <span>
              미리보기 화면에서는 브라우저 보안 제한으로 직접 인쇄 창이 열리지 않을 수 있습니다.{' '}
              <strong className="font-semibold">PDF 저장</strong>으로 파일을 받아 인쇄하시거나, 앱을 새 탭에서 열어 인쇄해 주세요.
            </span>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="px-3 py-1.5 text-xs font-semibold bg-[#065F46] text-white rounded-lg hover:bg-[#047857] transition-colors whitespace-nowrap cursor-pointer"
              >
                PDF로 저장하기
              </button>
              <button
                type="button"
                onClick={() => setPrintBlockedNotice(false)}
                aria-label="안내 닫기"
                className="p-1 text-zinc-400 hover:text-zinc-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {exportError && (
          <div className="mt-3 flex items-center justify-between gap-3 bg-red-50 border border-red-200 px-4 py-2.5 rounded-md text-xs sm:text-sm text-red-900">
            <span>{exportError}</span>
            <button
              type="button"
              onClick={() => setExportError(null)}
              aria-label="오류 안내 닫기"
              className="p-1 text-red-700 hover:text-red-950 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* 실제 순서지 2페이지 편집 영역 */}
      <main>
        <BulletinPages
          data={data}
          onChange={handleFieldChange}
          layoutMode={layoutMode}
          fontSizePx={fontSizePx}
          fontId={fontId}
          showPlaceholders={showPlaceholders}
          sermon1TextareaRef={sermon1TextareaRef}
          sermon2TextareaRef={sermon2TextareaRef}
          page1ArticleRef={page1ArticleRef}
          onSermon1KeyDown={handleSermon1KeyDown}
          onSermon2KeyDown={handleSermon2KeyDown}
        />
      </main>

      {/* PDF 다운로드용 숨김 A4 미러 */}
      <BulletinExportView
        data={data}
        fontSizePx={fontSizePx}
        fontId={fontId}
        page1Ref={page1ExportRef}
        page2Ref={page2ExportRef}
      />

      {/* A4 인쇄 · PDF 미리보기 모달 */}
      <PreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        data={data}
        fontSizePx={fontSizePx}
        fontId={fontId}
        onDownloadPdf={handleDownloadPdf}
        onPrint={handlePrint}
        isExportingPdf={isExportingPdf}
      />
    </div>
  );
}
