import { useState } from "react";
import { Layout } from "@/components/Layout";
import { useNotes, useCreateNote, useUpdateNote, useDeleteNote } from "@/hooks/use-notes";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Trash2, Edit2, Search, GraduationCap } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function Learning() {
  const { data: notes, isLoading } = useNotes();
  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();
  
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState({ title: "", content: "", tags: "" });

  const learningNotes = notes?.filter(n => n.type === 'learning') || [];
  const filteredNotes = learningNotes.filter(n => 
    n.title.toLowerCase().includes(search.toLowerCase()) || 
    n.tags?.some((t: string) => t.toLowerCase().includes(search.toLowerCase()))
  );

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
        type: 'learning',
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
      <div className="flex flex-col md:flex-row justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold font-display text-rose-600 dark:text-rose-400">Knowledge Base</h1>
          <p className="text-muted-foreground mt-1">Capture what you learn for future projects.</p>
        </div>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-200 dark:shadow-rose-900/20">
              <Plus className="w-4 h-4 mr-2" />
              Add Learning
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl h-[80vh] flex flex-col">
            <h2 className="text-lg font-bold">Add Learning Item</h2>
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-4 mt-4">
              <Input 
                placeholder="Topic / Concept" 
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                required
                className="text-lg font-semibold"
              />
              <Input 
                placeholder="Keywords / Tags (e.g. react, design, algorithm)" 
                value={formData.tags}
                onChange={e => setFormData({...formData, tags: e.target.value})}
              />
              <Textarea 
                placeholder="What did you learn? Snippets, concepts, links..." 
                value={formData.content}
                onChange={e => setFormData({...formData, content: e.target.value})}
                className="flex-1 resize-none font-mono text-sm"
                required
              />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createNote.isPending}>Save</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative mb-8">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          className="pl-10 h-12 text-lg" 
          placeholder="Search your knowledge base..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <p>Loading...</p>
        ) : filteredNotes.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {filteredNotes.map(note => (
              <Card key={note.id} className="group border-l-4 border-l-rose-400 hover:shadow-md transition-all">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-rose-100 dark:bg-rose-900/30 text-rose-600 rounded-lg">
                        <GraduationCap className="w-5 h-5" />
                      </div>
                      <h3 className="text-xl font-bold font-display">{note.title}</h3>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEdit(note)} className="p-2 hover:bg-secondary rounded">
                        <Edit2 className="w-4 h-4 text-muted-foreground" />
                      </button>
                      <button onClick={() => deleteNote.mutate(note.id)} className="p-2 hover:bg-destructive/10 rounded">
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="mt-4 prose prose-sm dark:prose-invert max-w-none text-foreground/80 bg-secondary/30 p-4 rounded-xl">
                    <ReactMarkdown>{note.content}</ReactMarkdown>
                  </div>

                  {note.tags && note.tags.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {note.tags.map((tag: string, i: number) => (
                        <span key={i} className="text-xs px-2.5 py-1 bg-white border shadow-sm rounded-full text-muted-foreground font-medium">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-secondary/20 rounded-3xl border-2 border-dashed">
            <GraduationCap className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold">No knowledge captured yet</h3>
            <p className="text-muted-foreground">Start documenting your learning journey.</p>
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingNote} onOpenChange={(open) => !open && setEditingNote(null)}>
        <DialogContent className="max-w-2xl h-[80vh] flex flex-col">
          <h2 className="text-lg font-bold">Edit Learning Item</h2>
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-4 mt-4">
            <Input 
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
              required
              className="text-lg font-semibold"
            />
            <Input 
              value={formData.tags}
              onChange={e => setFormData({...formData, tags: e.target.value})}
            />
            <Textarea 
              value={formData.content}
              onChange={e => setFormData({...formData, content: e.target.value})}
              className="flex-1 resize-none font-mono text-sm"
              required
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditingNote(null)}>Cancel</Button>
              <Button type="submit" disabled={updateNote.isPending}>Update</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
