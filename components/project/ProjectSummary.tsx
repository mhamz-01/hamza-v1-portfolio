type Props = {
  what: string;
  why: string;
  result: string;
  /** A public address, or why there isn't one. */
  link: { href: string; note?: string } | { none: string };
};

/** The whole project in four lines, right under the hero. */
export default function ProjectSummary({ what, why, result, link }: Props) {
  return (
    <section className="wrap pj-sum" aria-label="Project summary">
      <dl>
        <div data-reveal><dt className="label">What</dt><dd>{what}</dd></div>
        <div data-reveal data-delay={0.05}><dt className="label">Why</dt><dd>{why}</dd></div>
        <div data-reveal data-delay={0.1}><dt className="label">Result</dt><dd>{result}</dd></div>
        <div data-reveal data-delay={0.15}>
          <dt className="label">Link</dt>
          <dd>
            {"href" in link ? (
              <>
                <a href={link.href} rel="noopener">{link.href.replace(/^https?:\/\/(www\.)?/, "")} ↗</a>
                {link.note && <> {link.note}</>}
              </>
            ) : (
              <>No link because {link.none}</>
            )}
          </dd>
        </div>
      </dl>
    </section>
  );
}
