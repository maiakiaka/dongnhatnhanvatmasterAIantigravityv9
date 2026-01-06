import React from 'react';

// Gemini AI Icon - Sparkle design representing AI/Gemini
export const GeminiIcon: React.FC<{ className?: string }> = ({ className = "h-6 w-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        {/* Main sparkle/star in center */}
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.364-6.364l-1.414 1.414M7.05 16.95l-1.414 1.414m12.728 0l-1.414-1.414M7.05 7.05L5.636 5.636" />
        {/* Inner diamond/gemini symbol */}
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8l2 4-2 4-2-4 2-4z" fill="currentColor" fillOpacity={0.3} />
        {/* Small accent sparkles */}
        <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </svg>
);
