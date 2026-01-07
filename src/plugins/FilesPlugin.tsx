import { useState } from 'react';
import { Folder, File, ChevronRight, FolderOpen, Image, Music, FileText, Film, ArrowLeft } from 'lucide-react';
import { DesktopPlugin } from '@/types/desktop';
import { cn } from '@/lib/utils';

interface FileItem {
  name: string;
  type: 'folder' | 'file';
  icon?: React.ReactNode;
  children?: FileItem[];
}

const fileSystem: FileItem[] = [
  {
    name: 'Documents',
    type: 'folder',
    children: [
      { name: 'Resume.pdf', type: 'file', icon: <FileText className="w-5 h-5 text-red-400" /> },
      { name: 'Notes.txt', type: 'file', icon: <FileText className="w-5 h-5 text-muted-foreground" /> },
      { name: 'Project.md', type: 'file', icon: <FileText className="w-5 h-5 text-muted-foreground" /> },
    ],
  },
  {
    name: 'Pictures',
    type: 'folder',
    children: [
      { name: 'Vacation.jpg', type: 'file', icon: <Image className="w-5 h-5 text-green-400" /> },
      { name: 'Screenshot.png', type: 'file', icon: <Image className="w-5 h-5 text-green-400" /> },
    ],
  },
  {
    name: 'Music',
    type: 'folder',
    children: [
      { name: 'Song.mp3', type: 'file', icon: <Music className="w-5 h-5 text-pink-400" /> },
    ],
  },
  {
    name: 'Videos',
    type: 'folder',
    children: [
      { name: 'Movie.mp4', type: 'file', icon: <Film className="w-5 h-5 text-purple-400" /> },
    ],
  },
  {
    name: 'Downloads',
    type: 'folder',
    children: [],
  },
];

function FilesApp() {
  const [currentPath, setCurrentPath] = useState<string[]>([]);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  const getCurrentItems = (): FileItem[] => {
    let items = fileSystem;
    for (const segment of currentPath) {
      const folder = items.find(i => i.name === segment && i.type === 'folder');
      if (folder?.children) {
        items = folder.children;
      }
    }
    return items;
  };

  const navigateToFolder = (folderName: string) => {
    setCurrentPath(prev => [...prev, folderName]);
    setSelectedItem(null);
  };

  const navigateBack = () => {
    setCurrentPath(prev => prev.slice(0, -1));
    setSelectedItem(null);
  };

  const items = getCurrentItems();

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="h-10 flex items-center gap-2 px-3 border-b border-border bg-secondary/30">
        <button
          onClick={navigateBack}
          disabled={currentPath.length === 0}
          className={cn(
            "p-1.5 rounded-md transition-colors",
            currentPath.length === 0 ? "text-muted-foreground/40" : "text-muted-foreground hover:bg-accent"
          )}
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        
        <div className="flex items-center gap-1 text-sm">
          <button 
            onClick={() => setCurrentPath([])}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Home
          </button>
          {currentPath.map((segment, i) => (
            <div key={i} className="flex items-center gap-1">
              <ChevronRight className="w-3 h-3 text-muted-foreground/50" />
              <button
                onClick={() => setCurrentPath(currentPath.slice(0, i + 1))}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {segment}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Sidebar + Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <div className="w-44 border-r border-border bg-secondary/20 p-2 space-y-0.5">
          <p className="text-[10px] uppercase text-muted-foreground font-medium px-2 py-1">Favorites</p>
          {fileSystem.filter(i => i.type === 'folder').map((folder) => (
            <button
              key={folder.name}
              onClick={() => setCurrentPath([folder.name])}
              className={cn(
                "w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors",
                currentPath[0] === folder.name && currentPath.length === 1
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent"
              )}
            >
              <Folder className="w-4 h-4 text-blue-400" />
              {folder.name}
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div className="flex-1 p-4 overflow-auto">
          {items.length === 0 ? (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              <p className="text-sm">This folder is empty</p>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {items.map((item) => (
                <button
                  key={item.name}
                  onClick={() => setSelectedItem(item.name)}
                  onDoubleClick={() => item.type === 'folder' && navigateToFolder(item.name)}
                  className={cn(
                    "flex flex-col items-center gap-2 p-3 rounded-lg transition-colors",
                    selectedItem === item.name ? "bg-primary/15 ring-1 ring-primary/30" : "hover:bg-accent"
                  )}
                >
                  {item.type === 'folder' ? (
                    selectedItem === item.name ? (
                      <FolderOpen className="w-12 h-12 text-blue-400" />
                    ) : (
                      <Folder className="w-12 h-12 text-blue-400" />
                    )
                  ) : (
                    item.icon || <File className="w-12 h-12 text-muted-foreground" />
                  )}
                  <span className="text-xs text-center truncate w-full">{item.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Status Bar */}
      <div className="h-6 flex items-center px-3 text-[10px] text-muted-foreground border-t border-border bg-secondary/20">
        {items.length} items
      </div>
    </div>
  );
}

export const filesPlugin: DesktopPlugin = {
  id: 'com.desktop.files',
  displayName: 'Files',
  icon: <Folder className="w-6 h-6 text-blue-400" />,
  defaultSize: { width: 700, height: 450 },
  component: FilesApp,
};
