import type { ReactNode } from 'react';

/** ส่วนของหน้า มีหมายเลขนำหน้าหัวข้ออัตโนมัติ (นับด้วย CSS) */
export function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="sec">
      <h2>{title}</h2>
      {hint && <p className="hint">{hint}</p>}
      {children}
    </section>
  );
}

/** บรรทัด "ชื่อ : ค่า" ใช้กับตัวเลขทุกตัว เพื่อไม่ให้มีตัวเลขลอยที่ไม่รู้ว่าคืออะไร */
export function Row({ label, value, tone, strong }: { label: string; value: string; tone?: 'okc' | 'minus'; strong?: boolean }) {
  return (
    <div className={strong ? 'strong' : undefined}>
      <dt>{label}</dt>
      <dd className={tone}>{value}</dd>
    </div>
  );
}
