export default function BrandLink({ compact = false }: { compact?: boolean }) {
  return (
    <a className="brand" href="/" aria-label="Urmom Systems home">
      <picture>
        {compact && <source media="(max-width: 640px)" srcSet="/brand/mark.svg" />}
        <img src="/brand/lockup-dark.svg" alt="" width={180} height={41} />
      </picture>
    </a>
  );
}
