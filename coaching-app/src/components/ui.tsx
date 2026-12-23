import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";

export function Field({ label, hint, notes, id: fixedId, value, onChange, ...rest }: {
  label: string; hint?: string; notes?: ReactNode; value: string; onChange: (v: string) => void;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  const autoId = useId();
  const id = fixedId ?? autoId;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} value={value} maxLength={200} aria-describedby={[hint && `${id}-h`, notes && `${id}-n`].filter(Boolean).join(" ") || undefined} onChange={(e) => onChange(e.target.value)} {...rest} />
      {hint && <small id={`${id}-h`}>{hint}</small>}
      {notes && <div id={`${id}-n`}>{notes}</div>}
    </div>
  );
}

export function Area({ label, hint, notes, id: fixedId, value, onChange, ...rest }: {
  label: string; hint?: string; notes?: ReactNode; value: string; onChange: (v: string) => void;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange">) {
  const autoId = useId();
  const id = fixedId ?? autoId;
  return (
    <div className="field wide">
      <label htmlFor={id}>{label}</label>
      <textarea id={id} value={value} rows={4} maxLength={5000} aria-describedby={[hint && `${id}-h`, notes && `${id}-n`].filter(Boolean).join(" ") || undefined} onChange={(e) => onChange(e.target.value)} {...rest} />
      {hint && <small id={`${id}-h`}>{hint}</small>}
      {notes && <div id={`${id}-n`}>{notes}</div>}
    </div>
  );
}

export function Select<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void;
}) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    </div>
  );
}

export function Page({ title, intro, actions, children }: { title: string; intro?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <>
      <header className="page-head no-print">
        <div>
          <h1>{title}</h1>
          {intro && <p className="mute">{intro}</p>}
        </div>
        {actions && <div className="row">{actions}</div>}
      </header>
      {children}
    </>
  );
}

export function Progress({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div className="progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(value, max)}>
      <i style={{ width: `${max ? Math.min(100, (value / max) * 100) : 0}%` }} />
    </div>
  );
}
