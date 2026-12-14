import React, { useCallback, useEffect, useRef } from 'react';

interface AutoResizeTextareaProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeightClass?: string;
  fontSizeClass?: string;
  align?: 'left' | 'center';
  ariaLabel: string;
  className?: string;
  fontSizePx?: number;
  fontId?: string;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
  onKeyDown?: React.KeyboardEventHandler<HTMLTextAreaElement>;
}

export function AutoResizeTextarea({
  value,
  onChange,
  placeholder = '',
  minHeightClass = 'min-h-[84px]',
  fontSizeClass = 'text-[13.5px] leading-[1.72]',
  align = 'left',
  ariaLabel,
  className = '',
  fontSizePx,
  fontId,
  textareaRef: externalRef,
  onKeyDown,
}: AutoResizeTextareaProps) {
  const internalRef = useRef<HTMLTextAreaElement>(null);
  const resolvedRef = externalRef ?? internalRef;

  const syncHeight = useCallback(() => {
    const el = resolvedRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [resolvedRef]);

  useEffect(() => {
    syncHeight();
  }, [value, fontSizeClass, fontSizePx, fontId, syncHeight]);

  useEffect(() => {
    const el = resolvedRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      syncHeight();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [resolvedRef, syncHeight]);

  const handleKeyDown: React.KeyboardEventHandler<HTMLTextAreaElement> = (
    e
  ) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;

    if (
      e.key === 'Tab' &&
      !e.nativeEvent.isComposing &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    ) {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart ?? 0;
      const end = el.selectionEnd ?? 0;
      const current = el.value;

      if (e.shiftKey) {
        // Shift+Tab: 현재 줄 또는 선택된 줄들의 앞쪽 탭/공백 제거
        const lineStart = current.lastIndexOf('\n', start - 1) + 1;
        const selectedBlock = current.slice(lineStart, end);
        const lines = selectedBlock.split('\n');
        let removedBeforeStart = 0;
        let totalRemoved = 0;

        const updatedLines = lines.map((line, idx) => {
          let removed = 0;
          if (line.startsWith('\t')) {
            removed = 1;
          } else {
            const spaceMatch = line.match(/^ {1,4}/);
            if (spaceMatch) {
              removed = spaceMatch[0].length;
            }
          }
          if (idx === 0) {
            removedBeforeStart = Math.min(removed, Math.max(0, start - lineStart));
          }
          totalRemoved += removed;
          return line.slice(removed);
        });

        if (totalRemoved === 0) return;

        const nextValue =
          current.slice(0, lineStart) +
          updatedLines.join('\n') +
          current.slice(end);
        const nextStart = Math.max(lineStart, start - removedBeforeStart);
        const nextEnd = Math.max(nextStart, end - totalRemoved);

        onChange(nextValue);
        requestAnimationFrame(() => {
          const target = resolvedRef.current;
          if (!target) return;
          target.setSelectionRange(nextStart, nextEnd);
        });
        return;
      }

      // Tab: 여러 줄 선택 시 각 줄 앞에 탭 추가, 단일 커서 시 커서 위치에 탭 삽입
      const hasMultiLineSelection =
        start !== end && current.slice(start, end).includes('\n');

      if (hasMultiLineSelection) {
        const lineStart = current.lastIndexOf('\n', start - 1) + 1;
        const selectedBlock = current.slice(lineStart, end);
        const lines = selectedBlock.split('\n');
        const indented = lines.map((line) => `\t${line}`).join('\n');
        const nextValue =
          current.slice(0, lineStart) + indented + current.slice(end);
        const nextStart = start + 1;
        const nextEnd = end + lines.length;

        onChange(nextValue);
        requestAnimationFrame(() => {
          const target = resolvedRef.current;
          if (!target) return;
          target.setSelectionRange(nextStart, nextEnd);
        });
        return;
      }

      const nextValue = `${current.slice(0, start)}\t${current.slice(end)}`;
      const nextCaret = start + 1;

      onChange(nextValue);
      requestAnimationFrame(() => {
        const target = resolvedRef.current;
        if (!target) return;
        target.setSelectionRange(nextCaret, nextCaret);
      });
    }
  };

  return (
    <textarea
      ref={resolvedRef}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      aria-label={ariaLabel}
      rows={1}
      className={`bulletin-textarea w-full shrink-0 resize-none overflow-hidden bg-transparent text-zinc-900 [tab-size:4] placeholder:text-zinc-400/75 focus:outline-none focus:bg-emerald-50/40 hover:bg-zinc-50/80 rounded-[2px] transition-colors duration-150 print:bg-transparent ${
        align === 'center' ? 'text-center' : 'text-left'
      } ${minHeightClass} ${fontSizeClass} ${className}`}
    />
  );
}
