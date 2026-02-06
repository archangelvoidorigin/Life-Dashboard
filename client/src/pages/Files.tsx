import { useState } from "react";
import { Layout } from "@/components/Layout";
import { useNotes, useCreateNote, useUpdateNote, useDeleteNote } from "@/hooks/use-notes";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Edit2, Expand } from "lucide-react";
import { format } from "date-fns";
import ReactMarkdown from "react-markdown";

export default function Files() {
  const { data: notes, isLoading } = useNotes();
  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();
  
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<any>(null);
  const [formData, setFormData] = useState({ title: "", content: "", tags: "" });

  const generalNotes = notes?.filter(n => n.type === 'general') || [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tagsArray = formData.tags.split(',').map(t => t.trim()).filter(Boolean);
    
    if (editingNote) {
      updateNote.mutate({
        id: editingNote.id,
        title: formData.title,
        content: formData.content,
        tags: tagsArray
      }, {
        onSuccess: () => {
          setEditingNote(null);
          setFormData({ title: "", content: "", tags: "" });
        }
      });
    } else {
      createNote.mutate({
        title: formData.title,
        content: formData.content,
        type: 'general',
        tags: tagsArray
      }, {
        onSuccess: () => {
          setIsCreateOpen(false);
          setFormData({ title: "", content: "", tags: "" });
        }
      });
    }
  };

  const openEdit = (note: any) => {
    setEditingNote(note);
    setFormData({
      title: note.title,
      content: note.content,
      tags: note.tags?.join(', ') || ""
    });
  };

  return (
    <Layout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-display">Files & Notes</h1>
          <p className="text-muted-foreground mt-1">A secure place for your thoughts and information.</p>
        </div>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              New Note
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl h-[80vh] flex flex-col">
            <h2 className="text-lg font-bold">Create New Note</h2>
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-4 mt-4">
              <Input 
                placeholder="Note Title" 
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                required
                className="text-lg font-semibold"
              />
              <Input 
                placeholder="Tags (comma separated)" 
                value={formData.tags}
                onChange={e => setFormData({...formData, tags: e.target.value})}
              />
              <Textarea 
                placeholder="Write your note here... (Markdown supported)" 
                value={formData.content}
                onChange={e => setFormData({...formData, content: e.target.value})}
                className="flex-1 resize-none font-mono text-sm"
                required
              />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createNote.isPending}>Save Note</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <p>Loading...</p>
        ) : generalNotes.map(note => (
          <Card key={note.id} className="group hover:shadow-lg transition-all duration-300 flex flex-col h-[300px]">
            <CardHeader className="pb-3 flex flex-row items-start justify-between space-y-0">
              <div className="space-y-1">
                <CardTitle className="text-lg leading-tight">{note.title}</CardTitle>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(note.createdAt || new Date()), "MMM d, yyyy")}
                </p>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEdit(note)} className="p-1 hover:bg-secondary rounded">
                  <Edit2 className="w-4 h-4 text-muted-foreground" />
                </button>
                <button onClick={() => deleteNote.mutate(note.id)} className="p-1 hover:bg-destructive/10 rounded">
                  <Trash2 className="w-4 h-4 text-destructive" />
                </button>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-hidden relative">
              <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground">
                <ReactMarkdown>{note.content}</ReactMarkdown>
              </div>
              {/* Gradient overlay for text cutoff */}
              <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-card to-transparent pointer-events-none" />
            </CardContent>
            {note.tags && note.tags.length > 0 && (
              <div className="px-6 pb-4 flex flex-wrap gap-2">
                {note.tags.map((tag: string, i: number) => (
                  <span key={i} className="text-xs px-2 py-1 bg-secondary rounded-md text-secondary-foreground font-medium">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Edit Dialog (reusing state logic is a bit simple here but works for MVP) */}
      <Dialog open={!!editingNote} onOpenChange={(open) => !open && setEditingNote(null)}>
        <DialogContent className="max-w-2xl h-[80vh] flex flex-col">
          <h2 className="text-lg font-bold">Edit Note</h2>
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-4 mt-4">
            <Input 
              placeholder="Note Title" 
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
              required
              className="text-lg font-semibold"
            />
            <Input 
              placeholder="Tags (comma separated)" 
              value={formData.tags}
              onChange={e => setFormData({...formData, tags: e.target.value})}
            />
            <Textarea 
              placeholder="Write your note here... (Markdown supported)" 
              value={formData.content}
              onChange={e => setFormData({...formData, content: e.target.value})}
              className="flex-1 resize-none font-mono text-sm"
              required
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditingNote(null)}>Cancel</Button>
              <Button type="submit" disabled={updateNote.isPending}>Update Note</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
