import React from 'react';
import {
  BulletinData,
  BulletinFontId,
  getBulletinFontFamily,
} from '../types/bulletin';
import { BODY_TEXT_CLASS, SCRIPTURE_TEXT_CLASS } from './BulletinPages';

interface BulletinExportViewProps {
  data: BulletinData;
  fontSizePx: number;
  fontId: BulletinFontId;
  page1Ref: React.RefObject<HTMLDivElement | null>;
  page2Ref: React.RefObject<HTMLDivElement | null>;
}

function StaticSectionBar({
  leftLabel,
  rightLabel,
  centerValue = '',
  noTopBorder = false,
}: {
  leftLabel: string;
  rightLabel: string;
  centerValue?: string;
  noTopBorder?: boolean;
}) {
  return (
    <div
      className={`flex items-center bg-[#D6D6D6] border-b border-stone-800 px-3 py-1.5 text-stone-900 ${
        noTopBorder ? '' : 'border-t'
      }`}
    >
      <div className="w-[116px] shrink-0 text-[20px] leading-snug font-bold tracking-[0.14em] text-center whitespace-nowrap">
        {leftLabel}
      </div>

      <div className="relative flex-1 flex items-center justify-center min-w-0 px-2">
        <div className="w-full border-b-[1.5px] border-dotted border-stone-700/80 translate-y-[1px]" />
        {centerValue.trim() && (
          <span className="absolute bg-[#D6D6D6] px-2.5 text-center text-[20px] leading-snug font-bold text-stone-900 whitespace-nowrap">
            {centerValue}
          </span>
        )}
      </div>

      <div className="w-[116px] shrink-0 text-[20px] leading-snug font-bold tracking-[0.14em] text-center whitespace-nowrap">
        {rightLabel}
      </div>
    </div>
  );
}

export function StaticPage1Sheet({
  data,
  fontId = 'noto-sans',
  sheetRef,
  className = '',
}: {
  data: BulletinData;
  fontId?: BulletinFontId;
  sheetRef?: React.RefObject<HTMLDivElement | null>;
  className?: string;
}) {
  return (
    <div
      ref={sheetRef}
      style={{ fontFamily: getBulletinFontFamily(fontId) }}
      className={`w-[794px] min-h-[1123px] bg-white px-[44px] py-[42px] flex flex-col text-stone-900 [tab-size:4] ${className}`}
    >
      <header className="flex items-center justify-center gap-3.5 mb-4">
        <img
          src="/assets/aistudio/LOGO_ffa27e40.png"
          alt="중앙교회 로고"
          className="h-10 w-auto shrink-0 object-contain"
        />
        <div
          className={`flex items-baseline justify-center gap-x-2 text-[30px] leading-tight font-bold tracking-tight text-stone-900 ${
            fontId === 'noto-sans' ? 'font-bulletin-serif' : ''
          }`}
        >
          {data.dateText.trim() ? (
            <span>{data.dateText}</span>
          ) : (
            <span className="inline-block w-[140px]" />
          )}
          <span>{data.serviceTitle}</span>
        </div>
      </header>

      <div className="border-[1.5px] border-stone-800 flex flex-col flex-1">
        <StaticSectionBar
          leftLabel="묵 도"
          rightLabel="인 도 자"
          noTopBorder
        />
        <div className="px-7 py-3 min-h-[34px]">
          <div className={`whitespace-pre-wrap break-words ${BODY_TEXT_CLASS}`}>
            {data.openingCall}
          </div>
        </div>

        <StaticSectionBar
          leftLabel="찬 송"
          rightLabel="다 같 이"
          centerValue={data.hymn1Title}
        />
        <div className="px-7 py-3 min-h-[176px]">
          <div className={`whitespace-pre-wrap break-words ${BODY_TEXT_CLASS}`}>
            {data.hymn1Lyrics}
          </div>
        </div>

        <StaticSectionBar
          leftLabel="기 도"
          rightLabel="맡 은 이"
          centerValue={data.prayerNote}
        />

        <StaticSectionBar
          leftLabel="성경말씀"
          rightLabel="다 같 이"
          centerValue={data.scriptureRef}
        />
        <div className="px-7 py-3 min-h-[104px]">
          <div
            className={`whitespace-pre-wrap break-words ${SCRIPTURE_TEXT_CLASS}`}
          >
            {data.scriptureText}
          </div>
        </div>

        <StaticSectionBar
          leftLabel="제 목"
          rightLabel="인 도 자"
          centerValue={data.sermonTitle}
        />
        <div className="px-7 py-3 flex-1 min-h-[120px]">
          <div className={`whitespace-pre-wrap break-words ${BODY_TEXT_CLASS}`}>
            {data.sermonPart1}
          </div>
        </div>
      </div>
    </div>
  );
}

export function StaticPage2Sheet({
  data,
  fontId = 'noto-sans',
  sheetRef,
  className = '',
}: {
  data: BulletinData;
  fontId?: BulletinFontId;
  sheetRef?: React.RefObject<HTMLDivElement | null>;
  className?: string;
}) {
  return (
    <div
      ref={sheetRef}
      style={{ fontFamily: getBulletinFontFamily(fontId) }}
      className={`w-[794px] min-h-[1123px] bg-white px-[44px] py-[42px] flex flex-col text-stone-900 [tab-size:4] ${className}`}
    >
      <div className="border-[1.5px] border-stone-800 flex flex-col flex-1">
        <div className="px-7 py-3 flex-1 min-h-[180px]">
          <div className={`whitespace-pre-wrap break-words ${BODY_TEXT_CLASS}`}>
            {data.sermonPart2}
          </div>
        </div>

        <StaticSectionBar
          leftLabel="찬 송"
          rightLabel="다 같 이"
          centerValue={data.hymn2Title}
        />
        <div className="px-7 py-3 min-h-[190px]">
          <div className={`whitespace-pre-wrap break-words ${BODY_TEXT_CLASS}`}>
            {data.hymn2Lyrics}
          </div>
        </div>

        <StaticSectionBar leftLabel="주기도문" rightLabel="다 같 이" />

        <div className="border-b border-stone-800 px-7 py-3 min-h-[42px] flex items-center justify-center">
          <div
            className={`whitespace-pre-wrap break-words text-center ${BODY_TEXT_CLASS}`}
          >
            {data.lordsPrayerIntro}
          </div>
        </div>

        <div className="px-7 py-3 min-h-[160px]">
          <div
            className={`whitespace-pre-wrap break-words text-center ${BODY_TEXT_CLASS}`}
          >
            {data.lordsPrayerBody}
          </div>
        </div>
      </div>
    </div>
  );
}

export function BulletinExportView({
  data,
  fontSizePx,
  fontId,
  page1Ref,
  page2Ref,
}: BulletinExportViewProps) {
  const fontVars = {
    '--bulletin-body-size': `${fontSizePx}px`,
    '--bulletin-scripture-size': `${fontSizePx + 1}px`,
  } as React.CSSProperties;

  return (
    <div
      aria-hidden="true"
      style={fontVars}
      className="no-print fixed -left-[12000px] top-0 pointer-events-none select-none z-[-1]"
    >
      <StaticPage1Sheet data={data} fontId={fontId} sheetRef={page1Ref} />
      <StaticPage2Sheet data={data} fontId={fontId} sheetRef={page2Ref} />
    </div>
  );
}
