import { useEffect, useState } from 'react';

export function ScrollIndicator() {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const updateScrollProgress = () => {
      const scrollPx = document.documentElement.scrollTop;
      const winHeightPx = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = scrollPx / winHeightPx;
      setScrollProgress(scrolled);
    };

    window.addEventListener('scroll', updateScrollProgress);
    return () => window.removeEventListener('scroll', updateScrollProgress);
  }, []);

  return (
    <div className="fixed right-4 top-1/2 transform -translate-y-1/2 z-50">
      <div className="w-1 h-32 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className="w-full bg-gradient-to-b from-blue-500 to-green-500 rounded-full transition-all duration-150"
          style={{ height: `${scrollProgress * 100}%` }}
        />
      </div>
      <div className="text-xs text-gray-500 mt-2 text-center">
        Scroll
      </div>
    </div>
  );
}