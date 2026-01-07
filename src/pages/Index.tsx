import { useEffect } from 'react';
import { DesktopProvider, useDesktop } from '@/contexts/DesktopContext';
import { Desktop } from '@/components/desktop/Desktop';
import { 
  notesPlugin, 
  calculatorPlugin, 
  terminalPlugin, 
  aboutPlugin,
  filesPlugin 
} from '@/plugins';

function DesktopApp() {
  const { registerPlugin } = useDesktop();

  useEffect(() => {
    // Register all plugins on mount
    registerPlugin(filesPlugin);
    registerPlugin(notesPlugin);
    registerPlugin(calculatorPlugin);
    registerPlugin(terminalPlugin);
    registerPlugin(aboutPlugin);
  }, [registerPlugin]);

  return <Desktop />;
}

export default function Index() {
  return (
    <DesktopProvider>
      <DesktopApp />
    </DesktopProvider>
  );
}
