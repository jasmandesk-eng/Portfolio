const capabilities = [
  {
    title: "Full-stack product development",
    body:
      "Building complete platforms across App Router frontends, API services, database schemas, workflow logic, and product-facing interactions."
  },
  {
    title: "Healthcare workflow systems",
    body:
      "Designing software around clinical operations, staff roles, patient state, scheduling, alerts, documents, auditability, and safety-critical handoffs."
  },
  {
    title: "AI and RAG systems",
    body:
      "Integrating voice capture, transcription, retrieval, embeddings, vector search, query planning, and structured agent outputs into real workflows."
  },
  {
    title: "Interface architecture",
    body:
      "Turning complex domains into legible product surfaces: command centers, patient workspaces, workflow dialogs, timelines, and decision panels."
  }
];

export function Capabilities() {
  return (
    <section className="section-shell capabilities" id="capabilities" aria-labelledby="capabilities-title">
      <div className="section-heading section-heading--split">
        <div>
          <p className="eyebrow">Positioning</p>
          <h2 id="capabilities-title">Engineering with product taste.</h2>
        </div>
        <p>
          The through-line is not a technology list. It is the ability to make
          complicated systems feel controlled, navigable, and trustworthy.
        </p>
      </div>
      <div className="capability-grid">
        {capabilities.map((item, index) => (
          <article className="capability-card reveal" style={{ "--delay": `${index * 70}ms` } as React.CSSProperties} key={item.title}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
