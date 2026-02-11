import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Sparkles, Gift, PartyPopper, Star, Clock } from "lucide-react";

interface DiscountWheelProps {
  onDiscountApplied: (discount: number) => void;
  onClose: () => void;
}

const SEGMENTS = [
  { label: "5%", value: 5, color: "hsl(0, 0%, 18%)" },
  { label: "10%", value: 10, color: "hsl(0, 0%, 25%)" },
  { label: "15%", value: 15, color: "hsl(0, 0%, 20%)" },
  { label: "50%", value: 50, color: "hsl(0, 72%, 45%)" }, // Winner - Red accent
  { label: "8%", value: 8, color: "hsl(0, 0%, 28%)" },
  { label: "12%", value: 12, color: "hsl(0, 0%, 22%)" },
  { label: "7%", value: 7, color: "hsl(0, 0%, 26%)" },
  { label: "20%", value: 20, color: "hsl(0, 0%, 24%)" },
];

const WINNING_INDEX = 3; // 50% segment

const DiscountWheel = ({ onDiscountApplied, onClose }: DiscountWheelProps) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [hasWon, setHasWon] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [promoTimer, setPromoTimer] = useState(180); // 3 minutes
  const wheelRef = useRef<HTMLDivElement>(null);

  const spinWheel = () => {
    if (isSpinning) return;
    
    setIsSpinning(true);
    
    // Calculate rotation to land EXACTLY on 50% (index 3)
    const segmentAngle = 360 / SEGMENTS.length; // 45 degrees per segment
    
    // The pointer is at the TOP (12 o'clock position)
    // We need to rotate so segment 3 (50%) is at the top
    // Segment 0 starts at -90 degrees (top), each segment is 45 degrees clockwise
    // Segment 3 center is at: -90 + (3 * 45) + 22.5 = -90 + 135 + 22.5 = 67.5 degrees from top
    // To bring segment 3 to top, we need to rotate: 360 - 67.5 = 292.5 degrees (or add to get there)
    
    const baseRotation = 360 * 8; // 8 full spins for dramatic effect
    // Landing calculation: we want segment 3 center at top
    // Center of segment 3 is at (3 * 45 + 22.5) = 157.5 degrees from the starting position
    // We need to rotate so this comes to 0 (top)
    const targetAngle = WINNING_INDEX * segmentAngle + segmentAngle / 2; // 157.5
    const finalRotation = baseRotation + (360 - targetAngle);
    
    setRotation(finalRotation);
    
    // After spin animation completes
    setTimeout(() => {
      setIsSpinning(false);
      setHasWon(true);
      setShowConfetti(true);
      
      // Trigger haptic feedback on iOS
      if (navigator.vibrate) {
        navigator.vibrate([100, 50, 100, 50, 200]);
      }

      // Start countdown timer
      const timerInterval = setInterval(() => {
        setPromoTimer((prev) => {
          if (prev <= 1) {
            clearInterval(timerInterval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }, 4500);
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const applyDiscount = () => {
    onDiscountApplied(50);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm animate-fade-in">
      {/* Confetti Effect */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(60)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-5%`,
                animationDelay: `${Math.random() * 0.5}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}
            >
              <div
                className="w-3 h-3 rounded-sm"
                style={{
                  backgroundColor: ['#ff0000', '#ffd700', '#ff6b6b', '#ffffff', '#00ff00', '#ff4444'][Math.floor(Math.random() * 6)],
                  transform: `rotate(${Math.random() * 360}deg)`,
                }}
              />
            </div>
          ))}
        </div>
      )}

      <div className="relative w-full max-w-sm mx-4 flex flex-col items-center">
        {/* Header */}
        <div className="text-center mb-6 animate-fade-in">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Gift className="h-5 w-5 text-yellow-400 animate-bounce" />
            <span className="text-yellow-400 font-bold text-xs uppercase tracking-widest">
              Oferta Exclusiva
            </span>
            <Gift className="h-5 w-5 text-yellow-400 animate-bounce" />
          </div>
          <h2 className="text-2xl md:text-3xl font-display font-bold text-white mb-2">
            {hasWon ? "🎉 VOCÊ GANHOU! 🎉" : "Gire e Ganhe!"}
          </h2>
          {!hasWon && (
            <p className="text-white/60 text-sm">
              Tente a sorte e ganhe um desconto especial
            </p>
          )}
        </div>

        {/* Wheel Container */}
        <div className="relative mb-6">
          {/* Pointer - More Visible */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
            <div className="w-0 h-0 border-l-[14px] border-r-[14px] border-t-[24px] border-l-transparent border-r-transparent border-t-yellow-400 drop-shadow-lg" />
          </div>

          {/* Glow Effect */}
          <div className="absolute inset-0 rounded-full bg-accent/30 blur-2xl scale-110" />

          {/* Wheel */}
          <div
            ref={wheelRef}
            className="relative w-72 h-72 md:w-80 md:h-80 rounded-full shadow-2xl overflow-hidden border-4 border-yellow-400/30"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: isSpinning ? 'transform 4.5s cubic-bezier(0.17, 0.67, 0.08, 0.99)' : 'none',
            }}
          >
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {SEGMENTS.map((segment, i) => {
                const angle = 360 / SEGMENTS.length;
                const startAngle = i * angle - 90;
                const endAngle = startAngle + angle;
                
                const startRad = (startAngle * Math.PI) / 180;
                const endRad = (endAngle * Math.PI) / 180;
                
                const x1 = 50 + 50 * Math.cos(startRad);
                const y1 = 50 + 50 * Math.sin(startRad);
                const x2 = 50 + 50 * Math.cos(endRad);
                const y2 = 50 + 50 * Math.sin(endRad);
                
                const largeArc = angle > 180 ? 1 : 0;
                
                const pathD = `M 50 50 L ${x1} ${y1} A 50 50 0 ${largeArc} 1 ${x2} ${y2} Z`;
                
                // Text position
                const midAngle = startAngle + angle / 2;
                const midRad = (midAngle * Math.PI) / 180;
                const textX = 50 + 32 * Math.cos(midRad);
                const textY = 50 + 32 * Math.sin(midRad);
                
                const isWinner = i === WINNING_INDEX;
                
                return (
                  <g key={i}>
                    <path
                      d={pathD}
                      fill={segment.color}
                      stroke="hsl(0, 0%, 12%)"
                      strokeWidth="0.3"
                    />
                    {isWinner && (
                      <path
                        d={pathD}
                        fill="none"
                        stroke="hsl(45, 100%, 50%)"
                        strokeWidth="0.8"
                        opacity="0.6"
                      />
                    )}
                    <text
                      x={textX}
                      y={textY}
                      fill={isWinner ? "hsl(45, 100%, 60%)" : "white"}
                      fontSize={isWinner ? "7" : "5.5"}
                      fontWeight="bold"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${midAngle + 90}, ${textX}, ${textY})`}
                      className="font-display"
                    >
                      {segment.label}
                    </text>
                  </g>
                );
              })}
              {/* Center circle */}
              <circle cx="50" cy="50" r="10" fill="hsl(0, 0%, 8%)" stroke="hsl(45, 100%, 50%)" strokeWidth="0.5" />
              <circle cx="50" cy="50" r="5" fill="hsl(0, 72%, 45%)" />
            </svg>
          </div>

          {/* Decorative lights */}
          <div className="absolute inset-0 rounded-full pointer-events-none">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 rounded-full"
                style={{
                  left: `${50 + 48 * Math.cos((i * 18 * Math.PI) / 180)}%`,
                  top: `${50 + 48 * Math.sin((i * 18 * Math.PI) / 180)}%`,
                  transform: 'translate(-50%, -50%)',
                  backgroundColor: i % 2 === 0 ? 'hsl(45, 100%, 50%)' : 'hsl(0, 72%, 45%)',
                  animation: `pulse 0.8s ease-in-out ${i * 0.05}s infinite`,
                  opacity: isSpinning ? 1 : 0.7,
                }}
              />
            ))}
          </div>
        </div>

        {/* Win Display */}
        {hasWon && (
          <div className="text-center mb-4 animate-scale-in">
            <div className="flex items-center justify-center gap-3 mb-3">
              <PartyPopper className="h-8 w-8 text-yellow-400 animate-bounce" />
              <span className="text-5xl font-display font-black text-yellow-400 drop-shadow-lg">
                50% OFF
              </span>
              <PartyPopper className="h-8 w-8 text-yellow-400 animate-bounce" style={{ animationDelay: '0.2s' }} />
            </div>
            <p className="text-white/90 text-lg font-medium">
              Desconto aplicado no seu pedido!
            </p>
            
            {/* Urgency Timer */}
            <div className="mt-4 bg-red-500/20 border border-red-500/40 rounded-lg px-4 py-2 inline-flex items-center gap-2">
              <Clock className="h-4 w-4 text-red-400 animate-pulse" />
              <span className="text-red-400 font-mono font-bold text-sm">
                Expira em {formatTimer(promoTimer)}
              </span>
            </div>
          </div>
        )}

        {/* Action Button */}
        {!hasWon ? (
          <Button
            onClick={spinWheel}
            disabled={isSpinning}
            size="lg"
            className="w-full max-w-xs bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-black font-display font-bold text-lg py-7 shadow-xl shadow-yellow-500/30 hover:shadow-2xl transition-all hover:scale-105 disabled:opacity-70 disabled:hover:scale-100 border-0"
          >
            {isSpinning ? (
              <span className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 animate-spin" />
                Girando...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Star className="h-5 w-5" />
                GIRAR ROLETA
                <Star className="h-5 w-5" />
              </span>
            )}
          </Button>
        ) : (
          <Button
            onClick={applyDiscount}
            size="lg"
            className="w-full max-w-xs bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-display font-bold text-lg py-7 shadow-xl shadow-green-500/30 hover:shadow-2xl transition-all hover:scale-105"
          >
            <span className="flex items-center gap-2">
              <Gift className="h-5 w-5" />
              RESGATAR DESCONTO
              <Gift className="h-5 w-5" />
            </span>
          </Button>
        )}

        {/* Terms */}
        <p className="text-white/30 text-xs mt-4 text-center">
          Oferta válida apenas para esta sessão
        </p>
      </div>
    </div>
  );
};

export default DiscountWheel;
