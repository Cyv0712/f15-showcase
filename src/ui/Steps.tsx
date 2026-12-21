/** A short numbered run of steps, all visible at once. */
export function Steps({ steps }: { steps: { title: string; body: string }[] }) {
  return (
    <ol className="mt-5 max-w-md space-y-3 border-l border-alert/60 pl-4 md:space-y-4">
      {steps.map((s, i) => (
        <li key={s.title}>
          <p className="hud-text text-[10px] text-alert">Step {i + 1}</p>
          <h3 className="font-display text-xl font-semibold uppercase text-paper sm:text-2xl">{s.title}</h3>
          <p className="mt-0.5 text-[13px] leading-snug text-fog sm:text-sm sm:leading-relaxed">{s.body}</p>
        </li>
      ))}
    </ol>
  )
}
