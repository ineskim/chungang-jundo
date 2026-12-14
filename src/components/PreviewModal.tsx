import React, { useEffect, useState } from 'react';
import { Download, Printer, X } from 'lucide-react';
import {
  BULLETIN_FONTS,
  BulletinData,
  BulletinFontId,
} from '../types/bulletin';
import { StaticPage1Sheet, StaticPage2Sheet } from './BulletinExportView';

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: BulletinData;
  fontSizePx: number;
  fontId: BulletinFontId;
  onDownloadPdf: () => void;
  onPrint: () => void;
  isExportingPdf: boolean;
}

export function PreviewModal({
  isOpen,
  onClose,
  data,
  fontSizePx,
  fontId,
  onDownloadPdf,
  onPrint,
  isExportingPdf,
}: PreviewModalProps) {
  const fontLabel =
    BULLETIN_FONTS.find((f) => f.id === fontId)?.label ?? '본고딕';
  const [previewLayout, setPreviewLayout] = useState<'spread' | 'single'>(
    'spread'
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const fontVars = {
    '--bulletin-body-size': `${fontSizePx}px`,
    '--bulletin-scripture-size': `${fontSizePx + 1}px`,
  } as React.CSSProperties;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="A4 인쇄 및 PDF 미리보기"
      className="no-print fixed inset-0 z-50 flex flex-col bg-zinc-950/92 backdrop-blur-md"
    >
      {/* 미리보기 상단 바 */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 sm:px-6 py-3.5 bg-zinc-950/90 border-b border-zinc-800/90 text-zinc-100">
        <div className="flex items-center gap-3 min-w-0">
          <h2 className="text-sm sm:text-base font-semibold tracking-tight whitespace-nowrap">
            A4 인쇄 · PDF 미리보기
          </h2>
          <span className="hidden sm:inline text-xs text-zinc-400 tabular-nums whitespace-nowrap">
            2면 구성 · {fontLabel} · 본문 {fontSizePx}px · 제목 20px
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="미리보기 보기 방식"
            className="hidden lg:flex items-center gap-1 p-1 bg-zinc-900 border border-zinc-800 rounded-lg"
          >
            <button
              type="button"
              onClick={() => setPreviewLayout('spread')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                previewLayout === 'spread'
                  ? 'bg-zinc-100 text-zinc-950 shadow-xs'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              2면 나란히
            </button>
            <button
              type="button"
              onClick={() => setPreviewLayout('single')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                previewLayout === 'single'
                  ? 'bg-zinc-100 text-zinc-950 shadow-xs'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              1면씩 크게
            </button>
          </div>

          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-200 border border-zinc-700/80 rounded-lg hover:bg-zinc-800 hover:text-white transition-colors duration-150 whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>인쇄</span>
          </button>

          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={isExportingPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-[#065F46] rounded-lg hover:bg-[#047857] disabled:opacity-60 transition-colors duration-150 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExportingPdf ? 'PDF 생성 중...' : 'PDF 저장'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="미리보기 닫기"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors duration-150 whitespace-nowrap cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">닫기</span>
          </button>
        </div>
      </div>

      {/* A4 용지 미리보기 영역 */}
      <div
        style={fontVars}
        className="flex-1 overflow-auto px-4 sm:px-8 py-6 sm:py-8"
      >
        <div
          className={`mx-auto flex justify-center gap-8 ${
            previewLayout === 'spread'
              ? 'flex-col xl:flex-row items-center xl:items-start max-w-[1440px]'
              : 'flex-col items-center max-w-[840px]'
          }`}
        >
          {/* 1면 */}
          <div className="flex flex-col items-center max-w-full">
            <span className="mb-2.5 text-xs font-medium tracking-tight text-zinc-400">
              01 · 앞면
            </span>
            <div
              style={
                previewLayout === 'spread' ? { zoom: 0.76 } : undefined
              }
              className="overflow-x-auto max-w-full rounded-[3px] shadow-[0_24px_64px_rgba(0,0,0,0.55)]"
            >
              <StaticPage1Sheet data={data} fontId={fontId} />
            </div>
          </div>

          {/* 2면 */}
          <div className="flex flex-col items-center max-w-full">
            <span className="mb-2.5 text-xs font-medium tracking-tight text-zinc-400">
              02 · 뒷면
            </span>
            <div
              style={
                previewLayout === 'spread' ? { zoom: 0.76 } : undefined
              }
              className="overflow-x-auto max-w-full rounded-[3px] shadow-[0_24px_64px_rgba(0,0,0,0.55)]"
            >
              <StaticPage2Sheet data={data} fontId={fontId} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
