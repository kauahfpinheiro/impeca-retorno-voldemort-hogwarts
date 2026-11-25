export default function SequenceVisual({ terms = [], unknownIndex = null, ratioLabel = '× q', revealRatio = false }) {
  return (
    <div className="sequence-visual" role="group" aria-label="Visualização da sequência numérica">
      {terms.map((val, idx) => {
        const isUnknown = unknownIndex === idx || val === '?';
        return (
          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className={`seq-node ${isUnknown ? 'unknown' : ''}`}>
              <span className="seq-index">a{idx + 1}</span>
              <span className="seq-val">{val}</span>
            </div>
            {idx < terms.length - 1 && (
              <div className="seq-arrow" aria-hidden="true">
                <span>{revealRatio ? ratioLabel : '× ?'}</span>
                <span>→</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
