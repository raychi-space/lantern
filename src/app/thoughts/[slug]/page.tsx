import { permanentRedirect } from 'next/navigation'

export default function LegacyThoughtDetailRedirect() {
  permanentRedirect('/posts')
}
