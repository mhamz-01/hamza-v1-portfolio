type Img = { src: string; alt: string };

/**
 * The phone sibling of LaptopMockup: a plain CSS phone (rounded frame, side buttons, a small island).
 * The screen shows the app's cover (logo, tagline, a glimpse of the design) until someone hovers
 * the card (or tabs into it); then it fades to the real app screen. Server markup only, CSS does the swap.
 */
export default function PhoneMockup({ intro, screen, accent = "signal" }: { intro?: Img; screen: Img; accent?: string }) {
  return (
    <figure className={`phn${intro ? " has-intro" : ""}`} style={{ "--accent": `var(--${accent})` } as React.CSSProperties}>
      <span className="lap-glow phn-glow" aria-hidden="true" />
      <div className="phn-body">
        <span className="phn-btn phn-btn-l" aria-hidden="true" />
        <span className="phn-btn phn-btn-r" aria-hidden="true" />
        <div className="phn-screen">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="lap-app" src={screen.src} alt={screen.alt} width={780} height={1688} loading="lazy" decoding="async" />
          {intro && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="lap-intro" src={intro.src} alt={intro.alt} width={780} height={1688} loading="lazy" decoding="async" />
          )}
          <span className="phn-island" aria-hidden="true" />
        </div>
      </div>
    </figure>
  );
}
