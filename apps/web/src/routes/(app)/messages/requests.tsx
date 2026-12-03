import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(app)/messages/requests')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/(app)/messages/requests"!</div>
}
