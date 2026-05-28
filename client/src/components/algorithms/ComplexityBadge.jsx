export default function ComplexityBadge({ time, space }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-mono leading-none"
        style={{ backgroundColor: 'rgba(0,212,255,0.1)', color: '#00d4ff', border: '1px solid rgba(0,212,255,0.2)' }}
      >
        T: {time}
      </span>
      <span
        className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-mono leading-none"
        style={{ backgroundColor: 'rgba(124,58,237,0.1)', color: '#7c3aed', border: '1px solid rgba(124,58,237,0.2)' }}
      >
        S: {space}
      </span>
    </div>
  );
}
