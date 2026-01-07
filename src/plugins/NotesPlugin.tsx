import { useState } from 'react';
import { FileText, Plus, Trash2 } from 'lucide-react';
import { DesktopPlugin } from '@/types/desktop';
import { cn } from '@/lib/utils';

interface Note {
  id: string;
  title: string;
  content: string;
  updatedAt: Date;
}

function NotesApp() {
  const [notes, setNotes] = useState<Note[]>([
    {
      id: '1',
      title: 'Welcome to Notes',
      content: 'This is your first note. Start typing to edit it, or create a new note using the + button.',
      updatedAt: new Date(),
    },
  ]);
  const [selectedId, setSelectedId] = useState<string>('1');

  const selectedNote = notes.find(n => n.id === selectedId);

  const createNote = () => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: 'New Note',
      content: '',
      updatedAt: new Date(),
    };
    setNotes(prev => [newNote, ...prev]);
    setSelectedId(newNote.id);
  };

  const updateNote = (id: string, updates: Partial<Note>) => {
    setNotes(prev => prev.map(note =>
      note.id === id ? { ...note, ...updates, updatedAt: new Date() } : note
    ));
  };

  const deleteNote = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    if (selectedId === id && notes.length > 1) {
      setSelectedId(notes.find(n => n.id !== id)?.id || '');
    }
  };

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <div className="w-56 border-r border-border bg-secondary/30 flex flex-col">
        <div className="p-3 border-b border-border flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">All Notes</span>
          <button
            onClick={createNote}
            className="p-1 rounded hover:bg-accent transition-colors"
          >
            <Plus className="w-4 h-4 text-primary" />
          </button>
        </div>
        <div className="flex-1 overflow-auto">
          {notes.map(note => (
            <div
              key={note.id}
              onClick={() => setSelectedId(note.id)}
              className={cn(
                "p-3 cursor-pointer border-b border-border/50 transition-colors group",
                selectedId === note.id ? "bg-primary/10" : "hover:bg-accent/50"
              )}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{note.title}</p>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {note.content.slice(0, 50) || 'No content'}
                  </p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); deleteNote(note.id); }}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-destructive/20 rounded transition-all"
                >
                  <Trash2 className="w-3 h-3 text-destructive" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 flex flex-col">
        {selectedNote ? (
          <>
            <input
              type="text"
              value={selectedNote.title}
              onChange={(e) => updateNote(selectedNote.id, { title: e.target.value })}
              className="px-4 py-3 text-lg font-semibold bg-transparent border-b border-border focus:outline-none"
              placeholder="Note title"
            />
            <textarea
              value={selectedNote.content}
              onChange={(e) => updateNote(selectedNote.id, { content: e.target.value })}
              className="flex-1 p-4 bg-transparent resize-none focus:outline-none text-sm leading-relaxed"
              placeholder="Start writing..."
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <p>Select or create a note</p>
          </div>
        )}
      </div>
    </div>
  );
}

export const notesPlugin: DesktopPlugin = {
  id: 'com.desktop.notes',
  displayName: 'Notes',
  icon: <FileText className="w-6 h-6 text-amber-400" />,
  defaultSize: { width: 700, height: 500 },
  component: NotesApp,
};
