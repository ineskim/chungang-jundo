import React, { useState } from 'react';

export function ChungAngLogo() {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div
        className="w-16 h-12 shrink-0 flex items-center justify-center border border-stone-300 text-[10px] font-bold tracking-wider text-stone-700"
        aria-label="중앙교회 로고"
      >
        CHUNG·ANG
      </div>
    );
  }

  return (
    <img
      src="/assets/aistudio/LOGO_ffa27e40.png"
      alt="중앙교회 로고"
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className="h-9 sm:h-10 w-auto shrink-0 object-contain select-none"
    />
  );
}
