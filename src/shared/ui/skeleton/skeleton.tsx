export function Skeleton({
  width,
  height = '1rem',
  radius = '4px',
}: {
  width?: string
  height?: string
  radius?: string
}) {
  return (
    <span
      className="skeleton"
      aria-hidden="true"
      style={{ width, height, borderRadius: radius }}
    />
  )
}
