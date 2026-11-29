import { Link } from 'react-router-dom'
import { Button, EmptyState } from '@/components/ui'
export default function NotFound() {
  return (
    <div className="py-10">
      <EmptyState title="Page not found" description="That route does not exist. It may have been renamed, or the link may be mistyped."
        action={<Link to="/"><Button>Back to home</Button></Link>} />
    </div>
  )
}
