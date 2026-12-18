// ไม่ใส่ padding ซ้ำตรงนี้ — shared (dashboard)/_layout-client.tsx ใส่ p-4 sm:p-6
// ให้ทุกหน้าอยู่แล้ว ถ้าใส่ซ้ำอีกชั้นจะได้ margin ซ้าย-ขวาเบิ้ลผิดจาก Please Payment
export default function ServiceRequestLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 overflow-y-auto">
      {children}
    </div>
  )
}
