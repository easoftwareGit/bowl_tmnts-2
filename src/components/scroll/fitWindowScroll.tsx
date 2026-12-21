"use client";

import React, { useLayoutEffect, useRef, useState } from "react";

type FitWindowScrollProps = {
  children: React.ReactNode;
  testId?: string;
};

const bottomGap = 16; // px left free below the box
const minBoxHeight = 200; // px, keeps the box usable in a short window

const FitWindowScroll = ({ children, testId }: FitWindowScrollProps) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const [maxHeight, setMaxHeight] = useState<number>();

  useLayoutEffect(() => {
    const updateHeight = () => {
      if (!boxRef.current) return;
      // distance from the top of the page, even if the page is scrolled
      const top = boxRef.current.getBoundingClientRect().top + window.scrollY;
      setMaxHeight(Math.max(minBoxHeight, window.innerHeight - top - bottomGap));
    };

    updateHeight();
    window.addEventListener("resize", updateHeight);
    return () => window.removeEventListener("resize", updateHeight);
  }, []);

  return (
    <div
      ref={boxRef}
      className="overflow-auto"
      // stable: saves room for the vertical bar, so that it does not
      // cause a horizontal bar that is not needed
      style={{ maxHeight, scrollbarGutter: "stable" }}
      data-testid={testId}
    >
      {children}
    </div>
  );
};

export default FitWindowScroll;