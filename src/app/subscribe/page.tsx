import { redirect } from 'next/navigation'

// Redirect /subscribe to /signup
export default function SubscribePage() {
  redirect('/signup')
}
