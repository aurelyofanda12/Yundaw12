
import React from 'react';

const FloatingEffects: React.FC = () => {
  // Generate random positions for sparkles
  const sparkles = Array.from({ length: 25 }).map((_, i) => ({
    id: i,
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    animationDelay: `${Math.random() * 5}s`,
    animationDuration: `${Math.random() * 2 + 2}s`, // Variasi durasi kedip
    size: `${Math.random() * 12 + 6}px` // Ukuran sedikit lebih besar
  }));

  // Floating Icons (Cake, Strawberry, Chocolate)
  const icons = [
    { icon: '🍰', top: '10%', left: '5%' },
    { icon: '🍓', top: '15%', left: '85%' },
    { icon: '🍫', top: '40%', left: '92%' },
    { icon: '🍪', top: '60%', left: '3%' },
    { icon: '🧁', top: '75%', left: '88%' },
    { icon: '🍩', top: '85%', left: '10%' },
    { icon: '🍓', top: '30%', left: '15%' },
    { icon: '🍰', top: '55%', left: '80%' },
    { icon: '✨', top: '20%', left: '50%' },
    { icon: '✨', top: '70%', left: '40%' },
  ];

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <style>
        {`
          @keyframes float {
            0%, 100% { transform: translateY(0) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(10deg); }
          }
          @keyframes twinkle {
            0%, 100% { opacity: 0; transform: scale(0.5); }
            50% { opacity: 0.8; transform: scale(1.2); }
          }
          .floating-icon {
            position: absolute;
            font-size: 24px;
            opacity: 0.4;
            animation: float 6s ease-in-out infinite;
          }
          .sparkle {
            position: absolute;
            background: radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(255,255,255,0) 70%);
            border-radius: 50%;
            /* Removed shadow for better performance and cleaner look */
            animation-name: twinkle;
            animation-timing-function: ease-in-out;
            animation-iteration-count: infinite;
          }
        `}
      </style>

      {/* Sparkles */}
      {sparkles.map((s) => (
        <div
          key={s.id}
          className="sparkle"
          style={{
            top: s.top,
            left: s.left,
            width: s.size,
            height: s.size,
            animationDelay: s.animationDelay,
            animationDuration: s.animationDuration,
          }}
        />
      ))}

      {/* Floating Icons */}
      {icons.map((item, i) => (
        <div
          key={i}
          className="floating-icon"
          style={{
            top: item.top,
            left: item.left,
            animationDelay: `${i * 0.8}s`,
            fontSize: Math.random() > 0.5 ? '2rem' : '1.5rem',
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.05))'
          }}
        >
          {item.icon}
        </div>
      ))}
    </div>
  );
};

export default FloatingEffects;
