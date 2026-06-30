import React from 'react';

export default function Logo({ size = 'md' }) {
  const sizes = { sm: 'text-lg', md: 'text-2xl', lg: 'text-4xl' };
  return (
    <div className={`flex items-center gap-2 font-black ${sizes[size]}`}>
      <span className="w-9 h-9 rounded-lg bg-gradient-to-br from-gold to-gold-dark flex items-center justify-center text-ink shadow-md">
        S
      </span>
      <span>
        <span className="text-gold">SmaRt</span> <span className="text-ink dark:text-white">Business</span>
      </span>
    </div>
  );
}
