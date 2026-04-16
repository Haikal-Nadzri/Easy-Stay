export function SectionDivider() {
  return (
    <div className="relative flex items-center justify-center py-16">
      
      {/* Left line */}
      <div className="h-[1px] w-full max-w-screen bg-gradient-to-r from-transparent via-secondary to-primary/70" />

      {/* Center ornament */}
      <div className="mx-6 flex items-center gap-2">
        <div className="w-2 h-2 bg-secondary rounded-full" />
        <div className="w-2.5 h-2.5 border border-secondary rotate-45" />
        <div className="w-2 h-2 bg-secondary rounded-full" />
      </div>

      {/* Right line */}
      <div className="h-[1px] w-full max-w-screen bg-gradient-to-l from-transparent via-secondary to-primary/70" />
    </div>
  );
}