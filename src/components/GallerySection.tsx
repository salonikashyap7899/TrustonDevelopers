import React, { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useAnimationFrame,
} from "framer-motion";
import { usePageContent } from "@/hooks/usePageContent";
import { useIsMobile } from "@/hooks/useIsMobile";

export function GallerySection() {
  const isMobile = useIsMobile();
  const c = usePageContent("home.gallery", {
    heading: "Living place that becomes",
    heading_accent: "your pride",
    img_1_src: "/assets/building-plots.jpg",
    img_1_alt: "Prime Estate — Aerial View",
    img_2_src: "/assets/gallery/prime-club.jpg",
    img_2_alt: "Prime Club House",
    img_3_src: "/assets/gallery/prime-road.jpg",
    img_3_alt: "Prime Roads",
    img_4_src: "/assets/gallery/prime-boulevard.jpg",
    img_4_alt: "Prime Boulevard",
    img_5_src: "/assets/gallery/prime-street.jpg",
    img_5_alt: "Prime Street",
    images: [
      { src: "/assets/building-plots.jpg", alt: "Prime Estate — Aerial View", video_url: "" },
      { src: "/assets/gallery/prime-club.jpg", alt: "Prime Club House", video_url: "" },
      { src: "/assets/gallery/prime-road.jpg", alt: "Prime Roads", video_url: "" },
      { src: "/assets/gallery/prime-boulevard.jpg", alt: "Prime Boulevard", video_url: "" },
      { src: "/assets/gallery/prime-street.jpg", alt: "Prime Street", video_url: "" },
    ],
  });

  const images = Array.isArray(c.images) ? (c.images as { src: string; alt?: string }[]) : [];
  const img1 = { src: String(images[0]?.src || c.img_1_src || "/assets/building-plots.jpg"), alt: String(images[0]?.alt || c.img_1_alt || "") };
  const img2 = { src: String(images[1]?.src || c.img_2_src || "/assets/gallery/prime-club.jpg"), alt: String(images[1]?.alt || c.img_2_alt || "") };
  const img3 = { src: String(images[2]?.src || c.img_3_src || "/assets/gallery/prime-road.jpg"), alt: String(images[2]?.alt || c.img_3_alt || "") };
  const img4 = { src: String(images[3]?.src || c.img_4_src || "/assets/gallery/prime-boulevard.jpg"), alt: String(images[3]?.alt || c.img_4_alt || "") };
  const img5 = { src: String(images[4]?.src || c.img_5_src || "/assets/gallery/prime-street.jpg"), alt: String(images[4]?.alt || c.img_5_alt || "") };

  const containerRef = useRef<HTMLDivElement>(null);

  // Don't pass ref on mobile — ref won't be attached (mobile branch renders different JSX)
  // and Framer Motion throws "Target ref is defined but not hydrated"
  const { scrollYProgress } = useScroll(
    isMobile ? {} : { target: containerRef, offset: ["start start", "end end"] }
  );

  const smooth = useMotionValue(0);
  useAnimationFrame(() => {
    if (isMobile) return;
    const cur = smooth.get();
    const tgt = scrollYProgress.get();
    smooth.set(cur + (tgt - cur) * 0.055);
  });

  // Use consistent % units (the hero is absolutely positioned inside a
  // full-viewport container, so 100% == 100vw / 100vh). Mixing "100vw"→"36%"
  // makes Framer produce broken values mid-interpolation → a blank gallery.
  const heroW = useTransform(smooth, [0, 0.9], ["100%", "36%"]);
  const heroH = useTransform(smooth, [0, 0.9], ["100%", "54%"]);
  const heroR = useTransform(smooth, [0, 0.9], ["0px", "12px"]);

  const textOp = useTransform(smooth, [0, 0.3], [1, 0]);
  const textY  = useTransform(smooth, [0, 0.3], [0, -60]);

  const cornerOp = useTransform(smooth, [0.1, 0.55], [0, 1]);
  const cornerSc = useTransform(smooth, [0.1, 0.55], [0.82, 1]);

  const tlX = useTransform(smooth, [0, 0.9], ["-55vw", "0vw"]);
  const tlY = useTransform(smooth, [0, 0.9], ["-45vh", "0vh"]);
  const blX = useTransform(smooth, [0, 0.9], ["-55vw", "0vw"]);
  const blY = useTransform(smooth, [0, 0.9], ["45vh",  "0vh"]);
  const trX = useTransform(smooth, [0, 0.9], ["55vw",  "0vw"]);
  const trY = useTransform(smooth, [0, 0.9], ["-45vh", "0vh"]);
  const brX = useTransform(smooth, [0, 0.9], ["55vw",  "0vw"]);
  const brY = useTransform(smooth, [0, 0.9], ["45vh",  "0vh"]);

  /* ── Mobile scroll-linked movement (transform-only, GPU friendly) ── */
  const mobileRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: mScroll } = useScroll(
    isMobile ? { target: mobileRef, offset: ["start end", "end start"] } : {}
  );
  const conv: [number, number] = [0.08, 0.5]; // corners converge as section enters
  const mHeroSc = useTransform(mScroll, [0, 0.42], [1.12, 1]);
  const mHeroOp = useTransform(mScroll, [0, 0.22], [0.5, 1]);
  const mCornerOp = useTransform(mScroll, [0.08, 0.34], [0, 1]);
  const mTlX = useTransform(mScroll, conv, [-64, 0]);
  const mTlY = useTransform(mScroll, conv, [-44, 0]);
  const mTrX = useTransform(mScroll, conv, [64, 0]);
  const mTrY = useTransform(mScroll, conv, [-44, 0]);
  const mBlX = useTransform(mScroll, conv, [-64, 0]);
  const mBlY = useTransform(mScroll, conv, [44, 0]);
  const mBrX = useTransform(mScroll, conv, [64, 0]);
  const mBrY = useTransform(mScroll, conv, [44, 0]);

  const cornerStyle: React.CSSProperties = {
    position: "absolute",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 16px 48px rgba(0,0,0,0.4)",
  };

  const imgStyle: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  };

  /* ── Mobile: composed collage that MOVES with scroll (like the desktop) ── */
  if (isMobile) {
    const mobileCorner: React.CSSProperties = {
      position: "absolute",
      width: "24%",
      height: "34%",
      borderRadius: "10px",
      overflow: "hidden",
      boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
      willChange: "transform",
    };

    return (
      <section
        ref={mobileRef}
        id="gallery-section"
        style={{ background: "#04090f" }}
        className="relative w-full overflow-hidden py-14 px-4"
      >
        {/* Heading */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "clamp(1.7rem, 8vw, 2.6rem)", fontWeight: 300, lineHeight: 1.15, color: "#fff", margin: 0 }}>
            {String(c.heading || "")}<br />
            <em style={{ fontStyle: "italic", color: "#00BFFF" }}>{String(c.heading_accent || "")}</em>
          </h2>
        </motion.div>

        {/* Composed collage — corners slide in and drift with the scroll */}
        <div className="relative mx-auto w-full" style={{ maxWidth: 460, aspectRatio: "10 / 12" }}>
          {/* Top-left */}
          <motion.div style={{ ...mobileCorner, top: "2%", left: "2%", x: mTlX, y: mTlY, opacity: mCornerOp }}>
            <img src={img2.src} alt={img2.alt} style={imgStyle} />
          </motion.div>

          {/* Top-right */}
          <motion.div style={{ ...mobileCorner, top: "2%", right: "2%", x: mTrX, y: mTrY, opacity: mCornerOp }}>
            <img src={img4.src} alt={img4.alt} style={imgStyle} />
          </motion.div>

          {/* Bottom-left */}
          <motion.div style={{ ...mobileCorner, bottom: "2%", left: "2%", x: mBlX, y: mBlY, opacity: mCornerOp }}>
            <img src={img3.src} alt={img3.alt} style={imgStyle} />
          </motion.div>

          {/* Bottom-right */}
          <motion.div style={{ ...mobileCorner, bottom: "2%", right: "2%", x: mBrX, y: mBrY, opacity: mCornerOp }}>
            <img src={img5.src} alt={img5.alt} style={imgStyle} />
          </motion.div>

          {/* Centre hero */}
          <motion.div
            style={{
              position: "absolute",
              zIndex: 10,
              width: "48%",
              height: "52%",
              left: "26%",
              top: "24%",
              borderRadius: "14px",
              overflow: "hidden",
              boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
              willChange: "transform",
              scale: mHeroSc,
              opacity: mHeroOp,
            }}
          >
            <img src={img1.src} alt={img1.alt} style={imgStyle} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.3), transparent 55%)" }} />
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="gallery-section"
      style={{ background: "#04090f", margin: 0, padding: 0 }}
      className="relative w-full select-none"
    >
      <div ref={containerRef} style={{ height: "clamp(160vh, 180vh, 200vh)", position: "relative" }}>
        <div
          style={{
            position: "sticky",
            top: 0,
            height: "100vh",
            overflow: "hidden",
            background: "#04090f",
          }}
          className="w-full"
        >
          <div className="relative w-full h-full flex items-center justify-center">

            {/* Top-left */}
            <motion.div
              style={{
                ...cornerStyle,
                x: tlX, y: tlY, opacity: cornerOp, scale: cornerSc,
                width: "25%", height: "44%",
                top: "4%", left: "4%",
              }}
            >
              <img src={img2.src} alt={img2.alt} style={imgStyle} />
            </motion.div>

            {/* Bottom-left */}
            <motion.div
              style={{
                ...cornerStyle,
                x: blX, y: blY, opacity: cornerOp, scale: cornerSc,
                width: "23%", height: "38%",
                bottom: "4%", left: "6%",
              }}
            >
              <img src={img3.src} alt={img3.alt} style={imgStyle} />
            </motion.div>

            {/* Top-right */}
            <motion.div
              style={{
                ...cornerStyle,
                x: trX, y: trY, opacity: cornerOp, scale: cornerSc,
                width: "23%", height: "38%",
                top: "4%", right: "6%",
              }}
            >
              <img src={img4.src} alt={img4.alt} style={imgStyle} />
            </motion.div>

            {/* Bottom-right */}
            <motion.div
              style={{
                ...cornerStyle,
                x: brX, y: brY, opacity: cornerOp, scale: cornerSc,
                width: "25%", height: "44%",
                bottom: "4%", right: "4%",
              }}
            >
              <img src={img5.src} alt={img5.alt} style={imgStyle} />
            </motion.div>

            {/* Hero centre image */}
            <motion.div
              style={{
                position: "absolute",
                zIndex: 10,
                overflow: "hidden",
                boxShadow: "0 32px 80px rgba(0,0,0,0.55)",
                width: heroW,
                height: heroH,
                borderRadius: heroR,
              }}
            >
              <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden" }}>
                <img
                  src={img1.src}
                  alt={img1.alt}
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(to top, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.08) 40%, transparent 100%)",
                  }}
                />

                <motion.div
                  style={{
                    opacity: textOp,
                    y: textY,
                    position: "absolute",
                    inset: 0,
                    zIndex: 20,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    pointerEvents: "none",
                  }}
                >
                  <h2
                    style={{
                      fontFamily: "'Playfair Display', Georgia, serif",
                      fontSize: "clamp(2.2rem, 5.5vw, 5.5rem)",
                      fontWeight: 300,
                      lineHeight: 1.1,
                      textAlign: "center",
                      color: "#fff",
                      textShadow: "0 4px 40px rgba(0,0,0,0.35)",
                      margin: 0,
                      letterSpacing: "0.015em",
                    }}
                  >
                    {String(c.heading || "")}
                    <br />
                    <em
                      style={{
                        fontStyle: "italic",
                        fontWeight: 400,
                        color: "#fff",
                      }}
                    >
                      {String(c.heading_accent || "")}
                    </em>
                  </h2>
                </motion.div>
              </div>
            </motion.div>

          </div>
        </div>
      </div>
    </section>
  );
}
