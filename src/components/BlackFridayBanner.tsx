import { useState, useEffect } from "react";
import { Clock, Truck, ShieldCheck } from "lucide-react";

const PromoBanner = () => {
  const [timeLeft, setTimeLeft] = useState({
    hours: 23,
    minutes: 59,
    seconds: 59,
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      
      const difference = endOfDay.getTime() - now.getTime();
      
      if (difference > 0) {
        const hours = Math.floor(difference / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);
        
        setTimeLeft({ hours, minutes, seconds });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatNumber = (num: number) => num.toString().padStart(2, "0");

  return (
    <div className="bg-primary text-primary-foreground py-2.5 px-4">
      <div className="container mx-auto">
        <div className="flex items-center justify-center gap-3 md:gap-6 text-xs md:text-sm">
          {/* Offer ends */}
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-yellow-400" />
            <span className="hidden sm:inline">Oferta termina em:</span>
            <span className="font-mono font-bold text-yellow-400">
              {formatNumber(timeLeft.hours)}:{formatNumber(timeLeft.minutes)}:{formatNumber(timeLeft.seconds)}
            </span>
          </div>

          <span className="text-primary-foreground/30">|</span>

          {/* Free shipping */}
          <div className="flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5 text-green-400" />
            <span className="font-medium">Frete Grátis</span>
          </div>

          <span className="hidden md:inline text-primary-foreground/30">|</span>

          {/* Secure */}
          <div className="hidden md:flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-blue-400" />
            <span className="font-medium">Compra Segura</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromoBanner;
