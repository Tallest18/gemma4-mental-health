import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MindBridge — Mental Health First Responder AI',
  description: 'Empathetic AI-powered mental health triage powered by Gemma 4. Get support, understand your symptoms, and find local resources.',
  keywords: ['mental health', 'AI', 'Gemma 4', 'support', 'wellness'],
  openGraph: {
    title: 'MindBridge — Mental Health First Responder AI',
    description: 'Empathetic, private, and free mental health support powered by Gemma 4.',
  }
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:wght@300;400;500&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  )
}
