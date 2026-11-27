import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export const AnimatedCounter = ({ targetValue, duration = 2.2, prefix = '', suffix = '+', className = '' }) => {
  const countRef = useRef(null);
  const containerRef = useRef(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const obj = { value: 0 };
          const numericTarget = typeof targetValue === 'number' ? targetValue : parseInt(targetValue, 10) || 0;

          gsap.to(obj, {
            value: numericTarget,
            duration,
            ease: 'power2.out',
            onUpdate: () => {
              if (countRef.current) {
                const formatted = Math.floor(obj.value).toLocaleString();
                countRef.current.innerText = `${prefix}${formatted}${suffix}`;
              }
            },
          });
        }
      },
      { threshold: 0.25 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [targetValue, duration, prefix, suffix, hasAnimated]);

  return (
    <div ref={containerRef} className={`inline-flex items-center font-black ${className}`}>
      <span ref={countRef}>
        {prefix}0{suffix}
      </span>
    </div>
  );
};

export default AnimatedCounter;
