import { Link } from 'react-router-dom'
import { Button, EmptyState } from '@/components/ui'
export default function NotFound() {
  return (
    <div className="py-10">
      <EmptyState title="الصفحة غير موجودة" description="هذا المسار غير موجود. ربما تغيّر اسمه أو كُتب الرابط على نحو غير صحيح."
        action={<Link to="/"><Button>العودة إلى الرئيسية</Button></Link>} />
    </div>
  )
}
