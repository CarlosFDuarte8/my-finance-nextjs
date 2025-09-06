'use client';

// Layout simples temporário - será usado até implementarmos o layout completo
export default function SimpleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      {children}
    </div>
  );
}
