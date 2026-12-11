export default function Loading({ children = "Cargando información…" }) {
  return (
    <p className="notice" role="status">
      {children}
    </p>
  );
}
