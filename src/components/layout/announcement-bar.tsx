import * as React from 'react';
import Link from 'next/link';

export interface AnnouncementBarProps {
  message?: string;
  linkText?: string;
  linkHref?: string;
}

export function AnnouncementBar({
  message = 'Free shipping across India on orders over ₹2,500',
  linkText = 'Track Order',
  linkHref = '/orders/track',
}: AnnouncementBarProps) {
  return (
    <aside
      aria-label="Announcement"
      className="bg-[#3D271D] text-[#FAF7F2] py-2 px-4 border-b border-[#2B1B14] relative z-40"
    >
      <div className="mx-auto w-full max-w-[1320px] px-6 md:px-10 lg:px-16 flex items-center justify-center text-center text-[10px] tracking-[0.12em] uppercase font-sans font-medium">
        <span className="opacity-95">{message}</span>
        {linkText && (
          <>
            <span className="mx-3 opacity-40 select-none">|</span>
            <Link
              href={linkHref}
              className="underline underline-offset-4 opacity-90 hover:opacity-100 transition-opacity font-medium"
            >
              {linkText}
            </Link>
          </>
        )}
      </div>
    </aside>
  );
}
