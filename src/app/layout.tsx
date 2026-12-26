import './globals.css';
import Extras from '../components/ui/Extras';
export const metadata = { title: 'FOURIX', description: 'Connect. Think. Win.' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body className="min-h-screen bg-[#090912] text-[#F8FAFC]">{children}<Extras /></body></html>);
}
