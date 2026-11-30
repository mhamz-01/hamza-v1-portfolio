type Img = { src: string; alt: string };

/**
 * A plain laptop drawn in CSS: dark bezel with a camera, the screen, and a thin base with a thumb notch.
 * The screen shows the product's cover (logo, tagline, a glimpse of the design) until someone hovers
 * the card (or tabs into it); then it fades to the real app screen. Server markup only, CSS does the swap.
 */
export default function LaptopMockup({ intro, screen, accent = "signal" }: { intro?: Img; screen: Img; accent?: string }) {
  return (
    <figure className={`lap${intro ? " has-intro" : ""}`} style={{ "--accent": `var(--${accent})` } as React.CSSProperties}>
      <span className="lap-glow" aria-hidden="true" />
      <div className="lap-lid">
        <span className="lap-cam" aria-hidden="true" />
        <div className="lap-screen">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="lap-app" src={screen.src} alt={screen.alt} width={1728} height={1080} loading="lazy" decoding="async" />
          {intro && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="lap-intro" src={intro.src} alt={intro.alt} width={1728} height={1080} loading="lazy" decoding="async" />
          )}
        </div>
      </div>
      <div className="lap-base" aria-hidden="true"><span className="lap-notch" /></div>
    </figure>
  );
}
