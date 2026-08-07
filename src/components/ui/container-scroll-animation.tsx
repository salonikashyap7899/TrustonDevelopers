import React, { useRef } from "react";
import { useScroll, useTransform, motion, MotionValue } from "framer-motion";
import { useIsMobile } from "@/hooks/useIsMobile";

export const ContainerScroll = ({
  titleComponent,
  children,
}: {
  titleComponent: string | React.ReactNode;
  children: React.ReactNode;
}) => {
  const isMobile = useIsMobile();
  const containerRef = useRef<HTMLDivElement>(null);
  // containerRef is attached in BOTH the mobile and desktop branches, so the
  // scroll target is always hydrated — no "Target ref is defined but not
  // hydrated" warning, and mobile gets its own scroll-linked animation.
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "center center"],
  });

  // Desktop: the card tilts up like a tablet.
  const rotate = useTransform(scrollYProgress, [0, 1], [18, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const translate = useTransform(scrollYProgress, [0, 1], [0, -60]);

  // Mobile: the card rises, scales and fades in as it scrolls into view.
  const mLift = useTransform(scrollYProgress, [0, 0.5], [70, 0]);
  const mScale = useTransform(scrollYProgress, [0, 0.5], [0.93, 1]);
  const mOpacity = useTransform(scrollYProgress, [0, 0.35], [0, 1]);

  if (isMobile) {
    return (
      <div ref={containerRef} className="w-full px-4 py-12">
        <div className="max-w-5xl mx-auto text-center mb-8">
          {titleComponent}
        </div>
        <motion.div
          style={{ y: mLift, scale: mScale, opacity: mOpacity, willChange: "transform" }}
          className="w-full rounded-2xl overflow-hidden border border-white/10 shadow-2xl"
        >
          {children}
        </motion.div>
      </div>
    );
  }

  return (
    <div
      className="h-[45rem] md:h-[55rem] flex items-center justify-center relative p-2 md:p-10"
      ref={containerRef}
    >
      <div className="py-6 md:py-20 w-full relative" style={{ perspective: "1000px" }}>
        <Header translate={translate} titleComponent={titleComponent} />
        <Card rotate={rotate} translate={translate} scale={scale}>
          {children}
        </Card>
      </div>
    </div>
  );
};

export const Header = ({ translate, titleComponent }: any) => {
  return (
    <motion.div
      style={{ translateY: translate }}
      className="div max-w-5xl mx-auto text-center mb-8 md:mb-12"
    >
      {titleComponent}
    </motion.div>
  );
};

export const Card = ({
  rotate,
  scale,
  children,
}: {
  rotate: MotionValue<number>;
  scale: MotionValue<number>;
  translate: MotionValue<number>;
  children: React.ReactNode;
}) => {
  return (
    <motion.div
      style={{
        rotateX: rotate,
        scale,
        boxShadow:
          "0 0 #0000004d, 0 9px 20px #0000004a, 0 37px 37px #00000042, 0 84px 50px #00000026, 0 149px 60px #0000000a, 0 233px 65px #00000003",
      }}
      className="max-w-5xl -mt-12 mx-auto h-[30rem] md:h-[40rem] w-full border-4 border-[#6C6C6C] p-2 md:p-6 bg-[#222222] rounded-[30px] shadow-2xl"
    >
      <div className="h-full w-full overflow-hidden rounded-2xl bg-gray-100 dark:bg-zinc-900 md:rounded-2xl md:p-4">
        {children}
      </div>
    </motion.div>
  );
};
