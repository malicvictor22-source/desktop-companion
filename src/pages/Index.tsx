import { useEffect, useState } from 'react';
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
  const [isExternalDisplay, setIsExternalDisplay] = useState(false);

  useEffect(() => {
    registerPlugin(filesPlugin);
    registerPlugin(notesPlugin);
    registerPlugin(calculatorPlugin);
    registerPlugin(terminalPlugin);
    registerPlugin(aboutPlugin);
  }, [registerPlugin]);

  useEffect(() => {
    // Check URL param first (for server URL mode)
    const urlParam = new URLSearchParams(window.location.search).get('external') === 'true';
    if (urlParam) {
      setIsExternalDisplay(true);
      return;
    }

    // Check window flag (injected by ExternalSceneDelegate via JavaScript)
    if ((window as any).isExternalDisplay) {
      setIsExternalDisplay(true);
      return;
    }

    // Listen for the external display ready event from native
    const handleExternalReady = () => {
      setIsExternalDisplay(true);
    };

    window.addEventListener('externalDisplayReady', handleExternalReady);
    return () => window.removeEventListener('externalDisplayReady', handleExternalReady);
  }, []);

  // On external display: always show full desktop
  if (isExternalDisplay) {
    return <Desktop />;
  }

  // On main device when external is connected: show control panel
  if (isConnected) {
    return <ControlPanel />;
  }

  // No external display: show desktop on the device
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
