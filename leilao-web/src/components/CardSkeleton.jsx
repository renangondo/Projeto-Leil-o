export default function CardSkeleton() {
  return (
    <div className="skeleton-card">
      <div className="skeleton skeleton-imagem" />
      <div className="card-corpo">
        <div className="skeleton skeleton-linha" style={{ width: '70%' }} />
        <div className="skeleton skeleton-linha" style={{ width: '40%' }} />
        <div className="skeleton skeleton-linha" style={{ width: '55%', height: 22 }} />
      </div>
    </div>
  )
}