import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { AuthProvider } from '@/components/auth-provider'
import { ThemeProvider } from '@/components/theme-provider'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'FRESKA - Marché Agricole en Ligne',
  description: 'Achetez des produits agricoles frais directement des agriculteurs locaux',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: 'https://f003.backblazeb2.com/file/chibizone-videos/Gemini_Generated_Image_o1qv68o1qv68o1qvd.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: 'https://f003.backblazeb2.com/file/chibizone-videos/Gemini_Generated_Image_o1qv68o1qv68o1qvd.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: 'https://f003.backblazeb2.com/file/chibizone-videos/Gemini_Generated_Image_o1qv68o1qv68o1qvd.png',
        type: 'image/svg+xml',
      },
    ],
    apple: 'https://f003.backblazeb2.com/file/chibizone-videos/Gemini_Generated_Image_o1qv68o1qv68o1qvd.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            {children}
          </AuthProvider>
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  )
}
