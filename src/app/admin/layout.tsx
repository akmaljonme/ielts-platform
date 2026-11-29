export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // `admin-ui` — boshqaruv panellari uchun sokin, minimal uslub (globals.css)
  return <div className="admin-ui min-h-screen">{children}</div>;
}
