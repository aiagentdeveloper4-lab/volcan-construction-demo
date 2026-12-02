import { redirect } from 'next/navigation';
import { user } from '@/lib/auth';
export default async function Page(){const u=await user();redirect(u?'/dashboard':'/login');}
