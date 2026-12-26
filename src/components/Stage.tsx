export function Stage({ now, of = 2, title }: { now: number; of?: number; title: string }) {
  return (
    <div className="stage">
      <div aria-hidden="true">{Array.from({ length: of }, (_, i) => <i key={i} className={i < now ? 'on' : ''} />)}</div>
      <h2><small>ขั้นที่ {now} จาก {of}</small>{title}</h2>
    </div>
  );
}
