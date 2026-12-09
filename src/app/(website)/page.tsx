import { redirect } from 'next/navigation'

// This deployment only hosts the NYC game.
export default function Home() {
  redirect('/ny')
}
