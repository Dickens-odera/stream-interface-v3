export function Particles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Floating particles */}
      <div className="absolute top-20 left-20 w-1 h-1 bg-crypto-purple rounded-full animate-particle-float opacity-30"></div>
      <div className="absolute top-40 right-32 w-2 h-2 bg-crypto-orange rounded-full animate-particle-float opacity-20" style={{ animationDelay: '2s' }}></div>
      <div className="absolute bottom-32 left-1/4 w-1.5 h-1.5 bg-crypto-cyan rounded-full animate-particle-float opacity-40" style={{ animationDelay: '4s' }}></div>
      <div className="absolute top-1/3 right-1/4 w-1 h-1 bg-crypto-pink rounded-full animate-particle-float opacity-25" style={{ animationDelay: '6s' }}></div>
      <div className="absolute bottom-20 right-20 w-2 h-2 bg-crypto-purple rounded-full animate-particle-float opacity-30" style={{ animationDelay: '3s' }}></div>
      <div className="absolute top-1/2 left-1/3 w-1 h-1 bg-crypto-orange rounded-full animate-particle-float opacity-35" style={{ animationDelay: '5s' }}></div>
      
      {/* Gradient orbs */}
      <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-primary rounded-full blur-3xl opacity-10 animate-float"></div>
      <div className="absolute -bottom-20 -left-20 w-32 h-32 bg-gradient-secondary rounded-full blur-3xl opacity-15 animate-float" style={{ animationDelay: '3s' }}></div>
      <div className="absolute top-1/2 right-10 w-24 h-24 bg-crypto-cyan rounded-full blur-2xl opacity-10 animate-float" style={{ animationDelay: '1.5s' }}></div>
    </div>
  );
}