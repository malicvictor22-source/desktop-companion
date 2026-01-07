import { useState, useRef, useEffect } from 'react';
import { Terminal } from 'lucide-react';
import { DesktopPlugin } from '@/types/desktop';

interface HistoryEntry {
  command: string;
  output: string;
}

function TerminalApp() {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<HistoryEntry[]>([
    { command: '', output: 'Welcome to Desktop Terminal v1.0\nType "help" for available commands.\n' },
  ]);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [history]);

  const processCommand = (cmd: string): string => {
    const parts = cmd.trim().toLowerCase().split(' ');
    const command = parts[0];
    const args = parts.slice(1);

    switch (command) {
      case 'help':
        return `Available commands:
  help     - Show this help message
  echo     - Print text to terminal
  date     - Show current date and time
  clear    - Clear terminal history
  whoami   - Display current user
  uname    - Display system info
  ls       - List files (simulated)
  cat      - Display file contents (simulated)
  pwd      - Print working directory
`;
      case 'echo':
        return args.join(' ');
      case 'date':
        return new Date().toString();
      case 'clear':
        setTimeout(() => setHistory([]), 0);
        return '';
      case 'whoami':
        return 'user';
      case 'uname':
        return 'DesktopOS 1.0.0 (Web Edition)';
      case 'pwd':
        return '/home/user';
      case 'ls':
        return 'Documents  Downloads  Pictures  Music  Desktop  Applications';
      case 'cat':
        if (args[0] === 'readme.txt') {
          return 'Welcome to DesktopOS!\nThis is a web-based desktop environment.';
        }
        return `cat: ${args[0] || 'file'}: No such file or directory`;
      case '':
        return '';
      default:
        return `${command}: command not found`;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const output = processCommand(input);
    
    if (input.trim()) {
      setCommandHistory(prev => [...prev, input]);
      setHistoryIndex(-1);
    }
    
    setHistory(prev => [...prev, { command: input, output }]);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex;
        setHistoryIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex] || '');
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex] || '');
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput('');
      }
    }
  };

  return (
    <div 
      className="h-full bg-[#1a1b26] font-mono text-sm flex flex-col"
      onClick={() => inputRef.current?.focus()}
    >
      <div ref={scrollRef} className="flex-1 overflow-auto p-3 no-scrollbar">
        {history.map((entry, i) => (
          <div key={i} className="mb-1">
            {entry.command && (
              <div className="flex items-center gap-2">
                <span className="text-green-400">user@desktop</span>
                <span className="text-muted-foreground">:</span>
                <span className="text-blue-400">~</span>
                <span className="text-muted-foreground">$</span>
                <span className="text-foreground ml-1">{entry.command}</span>
              </div>
            )}
            {entry.output && (
              <pre className="text-foreground/80 whitespace-pre-wrap">{entry.output}</pre>
            )}
          </div>
        ))}
        
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <span className="text-green-400">user@desktop</span>
          <span className="text-muted-foreground">:</span>
          <span className="text-blue-400">~</span>
          <span className="text-muted-foreground">$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent outline-none text-foreground ml-1 caret-foreground"
            autoFocus
          />
        </form>
      </div>
    </div>
  );
}

export const terminalPlugin: DesktopPlugin = {
  id: 'com.desktop.terminal',
  displayName: 'Terminal',
  icon: <Terminal className="w-6 h-6 text-gray-100" />,
  defaultSize: { width: 600, height: 400 },
  component: TerminalApp,
};
