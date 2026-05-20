import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MindBridge — You don\'t have to figure this out alone',
  description: 'A compassionate AI-powered mental health companion. Get empathetic support, understand your symptoms, and find the right resources — privately and free.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;1,400;1,500&family=Nunito:wght@300;400;500;600&family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  )
}
