import { useState } from 'react';
import { Calculator } from 'lucide-react';
import { DesktopPlugin } from '@/types/desktop';
import { cn } from '@/lib/utils';

function CalculatorApp() {
  const [display, setDisplay] = useState('0');
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  const inputDigit = (digit: string) => {
    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === '0' ? digit : display + digit);
    }
  };

  const inputDecimal = () => {
    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
    } else if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const clear = () => {
    setDisplay('0');
    setPreviousValue(null);
    setOperation(null);
    setWaitingForOperand(false);
  };

  const performOperation = (nextOperation: string) => {
    const inputValue = parseFloat(display);

    if (previousValue === null) {
      setPreviousValue(inputValue);
    } else if (operation) {
      const result = calculate(previousValue, inputValue, operation);
      setDisplay(String(result));
      setPreviousValue(result);
    }

    setWaitingForOperand(true);
    setOperation(nextOperation);
  };

  const calculate = (a: number, b: number, op: string): number => {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '×': return a * b;
      case '÷': return b !== 0 ? a / b : 0;
      default: return b;
    }
  };

  const equals = () => {
    if (operation && previousValue !== null) {
      const result = calculate(previousValue, parseFloat(display), operation);
      setDisplay(String(result));
      setPreviousValue(null);
      setOperation(null);
      setWaitingForOperand(true);
    }
  };

  const toggleSign = () => {
    const value = parseFloat(display);
    setDisplay(String(value * -1));
  };

  const percentage = () => {
    const value = parseFloat(display);
    setDisplay(String(value / 100));
  };

  const Button = ({ 
    children, 
    onClick, 
    className,
    span = 1,
  }: { 
    children: React.ReactNode; 
    onClick: () => void; 
    className?: string;
    span?: number;
  }) => (
    <button
      onClick={onClick}
      className={cn(
        "h-14 rounded-full text-xl font-medium transition-all active:scale-95",
        "flex items-center justify-center",
        span === 2 && "col-span-2",
        className
      )}
    >
      {children}
    </button>
  );

  return (
    <div className="h-full flex flex-col bg-black p-4">
      {/* Display */}
      <div className="flex-1 flex items-end justify-end px-4 pb-2">
        <span className="text-5xl font-light text-white truncate">
          {display.length > 9 ? parseFloat(display).toExponential(4) : display}
        </span>
      </div>

      {/* Buttons */}
      <div className="grid grid-cols-4 gap-3">
        <Button onClick={clear} className="bg-muted-foreground/80 text-black hover:bg-muted-foreground">
          {previousValue ? 'C' : 'AC'}
        </Button>
        <Button onClick={toggleSign} className="bg-muted-foreground/80 text-black hover:bg-muted-foreground">
          +/−
        </Button>
        <Button onClick={percentage} className="bg-muted-foreground/80 text-black hover:bg-muted-foreground">
          %
        </Button>
        <Button onClick={() => performOperation('÷')} className={cn("bg-primary hover:bg-primary/80 text-white", operation === '÷' && "ring-2 ring-white")}>
          ÷
        </Button>

        <Button onClick={() => inputDigit('7')} className="bg-secondary hover:bg-secondary/80 text-white">7</Button>
        <Button onClick={() => inputDigit('8')} className="bg-secondary hover:bg-secondary/80 text-white">8</Button>
        <Button onClick={() => inputDigit('9')} className="bg-secondary hover:bg-secondary/80 text-white">9</Button>
        <Button onClick={() => performOperation('×')} className={cn("bg-primary hover:bg-primary/80 text-white", operation === '×' && "ring-2 ring-white")}>
          ×
        </Button>

        <Button onClick={() => inputDigit('4')} className="bg-secondary hover:bg-secondary/80 text-white">4</Button>
        <Button onClick={() => inputDigit('5')} className="bg-secondary hover:bg-secondary/80 text-white">5</Button>
        <Button onClick={() => inputDigit('6')} className="bg-secondary hover:bg-secondary/80 text-white">6</Button>
        <Button onClick={() => performOperation('-')} className={cn("bg-primary hover:bg-primary/80 text-white", operation === '-' && "ring-2 ring-white")}>
          −
        </Button>

        <Button onClick={() => inputDigit('1')} className="bg-secondary hover:bg-secondary/80 text-white">1</Button>
        <Button onClick={() => inputDigit('2')} className="bg-secondary hover:bg-secondary/80 text-white">2</Button>
        <Button onClick={() => inputDigit('3')} className="bg-secondary hover:bg-secondary/80 text-white">3</Button>
        <Button onClick={() => performOperation('+')} className={cn("bg-primary hover:bg-primary/80 text-white", operation === '+' && "ring-2 ring-white")}>
          +
        </Button>

        <Button onClick={() => inputDigit('0')} span={2} className="bg-secondary hover:bg-secondary/80 text-white pl-6 justify-start">
          0
        </Button>
        <Button onClick={inputDecimal} className="bg-secondary hover:bg-secondary/80 text-white">.</Button>
        <Button onClick={equals} className="bg-primary hover:bg-primary/80 text-white">=</Button>
      </div>
    </div>
  );
}

export const calculatorPlugin: DesktopPlugin = {
  id: 'com.desktop.calculator',
  displayName: 'Calculator',
  icon: <Calculator className="w-6 h-6 text-gray-300" />,
  defaultSize: { width: 280, height: 420 },
  component: CalculatorApp,
};
