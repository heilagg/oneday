type Props = { href: string; checked?: string; labels: { source: string; checked: string } };

/** Link to the page a date was taken from and the day we checked it. */
export function DateSource({ href, checked, labels }: Props) {
  return (
    <p className="text-sm text-muted">
      <a href={href} target="_blank" rel="noreferrer" className="inline-block py-2 font-semibold text-brand hover:underline">
        {labels.source} ↗
      </a>{" "}
      {checked && `${labels.checked} ${checked.split("-").reverse().join(".")}`}
    </p>
  );
}
