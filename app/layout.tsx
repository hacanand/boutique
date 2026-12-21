import './admin.css';
import {AppNavigation} from '@/components/app-navigation';
import {ThemeProvider} from 'next-themes';import {Onboarding} from '@/components/onboarding';
import {LanguageProvider} from '@/components/language';
import './globals.css';import type {Metadata} from 'next';import {Install} from '@/components/install';export const metadata:Metadata={title:'डिज़ाइनर बुटीक',description:'Explore our tailoring designs',manifest:'/manifest.webmanifest',appleWebApp:{capable:true,title:'Designer Boutique'}};export default function Layout({children}:{children:React.ReactNode}){return <html lang="hi" suppressHydrationWarning><body><ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange><LanguageProvider><Install/><Onboarding/><AppNavigation/>{children}</LanguageProvider></ThemeProvider></body></html>}
