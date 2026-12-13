import "./proposal.css";

// What a client sees while their proposal is fetched: the page's own column, with placeholders.
export default function Loading() {
  return (
    <main id="main" className="pp" aria-busy="true" aria-label="Loading proposal">
      <div className="wrap">
        <div className="skel" style={{ height: 14, width: 140 }} />
        <div className="skel" style={{ height: 64, marginTop: 24, width: "85%" }} />
        <div className="skel" style={{ height: 18, marginTop: 20, width: "55%" }} />
        <div className="skel" style={{ height: 120, marginTop: 40 }} />
        <div className="skel" style={{ height: 160, marginTop: 24 }} />
      </div>
    </main>
  );
}
