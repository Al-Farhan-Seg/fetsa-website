import { useParams } from 'react-router-dom'

import { PlaceholderPage } from '@/components/layout/PlaceholderPage'

/** Serves /leadership and /leadership/:year. */
export default function LeadershipPage() {
  const { year } = useParams()
  return <PlaceholderPage routeId={year ? 'leadership-year' : 'leadership'} />
}
