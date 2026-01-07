import { useEffect } from 'react';
import { DesktopProvider, useDesktop } from '@/contexts/DesktopContext';
import { Desktop } from '@/components/desktop/Desktop';
import { ControlPanel } from '@/components/mobile/ControlPanel';
import { InstallPrompt } from '@/components/pwa/InstallPrompt';
import { 
  notesPlugin, 
  calculatorPlugin, 
  terminalPlugin, 
  aboutPlugin,
  filesPlugin 
} from '@/plugins';
import { useExternalDisplay } from '@/hooks/useExternalDisplay';

function DesktopApp() {
  const { registerPlugin } = useDesktop();
  const { isConnected } = useExternalDisplay();

  useEffect(() => {
    registerPlugin(filesPlugin);
    registerPlugin(notesPlugin);
    registerPlugin(calculatorPlugin);
    registerPlugin(terminalPlugin);
    registerPlugin(aboutPlugin);
  }, [registerPlugin]);

  // Check if we're on the external display (via URL param from iOS)
  const isExternalDisplay = new URLSearchParams(window.location.search).get('external') === 'true';

  // On main device screen when external is connected, show control panel
  // On external display or when no external connected, show desktop
  if (!isExternalDisplay && isConnected) {
    return <ControlPanel />;
  }

  return <Desktop />;
}

export default function Index() {
  return (
    <DesktopProvider>
      <DesktopApp />
      <InstallPrompt />
    </DesktopProvider>
  );
}
