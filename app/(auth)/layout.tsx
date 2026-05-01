export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,var(--border)_1px,transparent_1px)] [background-size:24px_24px] opacity-20"></div>
      
      {/* Decorative Blob */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/20 blur-[120px] rounded-full pointer-events-none z-0"></div>
      
      <div className="w-full max-w-md z-10 p-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground">TaskFlow AI</h1>
          <p className="text-muted mt-2">Gerencie suas tarefas com inteligência</p>
        </div>
        {children}
      </div>
    </div>
  )
}
