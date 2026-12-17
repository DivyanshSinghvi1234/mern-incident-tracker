export default function SummaryCards({ summary }) {
  const cards = [
    { label: 'Total Open', value: summary.totalOpen, tone: 'open' },
    { label: 'Critical Open', value: summary.criticalOpen, tone: 'critical' },
    { label: 'Resolved', value: summary.resolvedCount, tone: 'resolved' },
  ];

  return (
    <section className="summary-grid" aria-label="Incident summary">
      {cards.map((card) => (
        <div key={card.label} className={`summary-card tone-${card.tone}`}>
          <span className="summary-label">{card.label}</span>
          <strong className="summary-value">{card.value}</strong>
        </div>
      ))}
    </section>
  );
}
