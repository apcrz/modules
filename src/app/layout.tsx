import './globals.css';
import type { Metadata } from 'next';
import { Sidebar } from '@/components/Sidebar';
import { ThemeProvider } from '@/components/ThemeProvider';
import { TopBar } from '@/components/TopBar';

export const metadata: Metadata = {
  title: 'Gerenciador de Módulos',
  description: 'Gerenciador de Módulos',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" data-theme="light">
      <body>
        <ThemeProvider>
          <div className="flex h-screen">
            {/* Sidebar */}
            <Sidebar />

            {/* Conteúdo principal */}
            <div className="flex-1 flex flex-col">
              {/* Topbar */}
              <TopBar />

              {/* Conteúdo da página */}
              <main className="p-6 overflow-y-auto flex-1 bg-base-100">
                {children}
              </main>
            </div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
