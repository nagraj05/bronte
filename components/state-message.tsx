/** Centred message for empty and error states. */
export function StateMessage({
  title,
  hint,
}: {
  title: string;
  hint?: string;
}) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-1 px-6 text-center">
      <p className="font-serif text-2xl italic">{title}</p>
      {hint && <p className="text-base text-muted-foreground">{hint}</p>}
    </div>
  );
}
