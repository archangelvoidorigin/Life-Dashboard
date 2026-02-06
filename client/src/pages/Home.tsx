import { useAuth } from "@/hooks/use-auth";
import { useTasks } from "@/hooks/use-tasks";
import { useNotes } from "@/hooks/use-notes";
import { Layout } from "@/components/Layout";
import { TaskCard } from "@/components/TaskCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { CheckCircle2, ListTodo, FileText, BrainCircuit } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user } = useAuth();
  const { data: tasks, isLoading: tasksLoading } = useTasks();
  const { data: notes, isLoading: notesLoading } = useNotes();

  const pendingTasks = tasks?.filter(t => !t.isCompleted && t.type === 'daily') || [];
  const activeGoals = tasks?.filter(t => !t.isCompleted && t.type === 'goal') || [];
  const recentNotes = notes?.slice(0, 3) || [];

  return (
    <Layout>
      {/* Welcome Section */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-8 md:p-12 shadow-2xl shadow-slate-900/10">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 to-purple-600/20" />
        {/* Unsplash image with descriptive comment */}
        {/* abstract calming blue waves background */}
        <div 
          className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center" 
        />
        
        <div className="relative z-10">
          <h1 className="font-display text-3xl md:text-5xl font-bold mb-4">
            Welcome back, {user?.firstName || "Friend"}.
          </h1>
          <p className="text-slate-300 text-lg max-w-xl mb-8">
            You have {pendingTasks.length} tasks pending and {activeGoals.length} active goals. 
            Ready to make today count?
          </p>
          <div className="flex gap-4">
            <Link href="/tasks">
              <button className="bg-white text-slate-900 px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200">
                Go to Tasks
              </button>
            </Link>
            <Link href="/files">
              <button className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-6 py-3 rounded-xl font-semibold hover:bg-white/20 transition-all duration-200">
                View Notes
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          icon={ListTodo} 
          label="Daily Tasks" 
          value={pendingTasks.length.toString()} 
          subValue="Pending"
          color="text-emerald-500" 
          bg="bg-emerald-500/10"
        />
        <StatCard 
          icon={CheckCircle2} 
          label="Active Goals" 
          value={activeGoals.length.toString()} 
          subValue="In Progress"
          color="text-indigo-500" 
          bg="bg-indigo-500/10"
        />
        <StatCard 
          icon={BrainCircuit} 
          label="Knowledge Base" 
          value={(notes?.filter(n => n.type === 'learning').length || 0).toString()} 
          subValue="Items Learnt"
          color="text-rose-500" 
          bg="bg-rose-500/10"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Tasks */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold font-display">Today's Focus</h2>
            <Link href="/tasks" className="text-sm text-primary hover:underline">View All</Link>
          </div>
          <div className="space-y-3">
            {tasksLoading ? (
              Array(3).fill(0).map((_, i) => <TaskSkeleton key={i} />)
            ) : pendingTasks.length > 0 ? (
              pendingTasks.slice(0, 4).map(task => (
                <TaskCard key={task.id} task={task} />
              ))
            ) : (
              <EmptyState message="No pending tasks. Enjoy your day!" />
            )}
          </div>
        </div>

        {/* Recent Notes */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold font-display">Recent Notes</h2>
            <Link href="/files" className="text-sm text-primary hover:underline">View All</Link>
          </div>
          <div className="grid gap-4">
            {notesLoading ? (
              Array(3).fill(0).map((_, i) => <NoteSkeleton key={i} />)
            ) : recentNotes.length > 0 ? (
              recentNotes.map(note => (
                <Card key={note.id} className="hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-primary/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-medium truncate">{note.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-2">{note.content}</p>
                    <p className="text-xs text-muted-foreground mt-3">
                      {format(new Date(note.createdAt || new Date()), "MMM d, yyyy")}
                    </p>
                  </CardContent>
                </Card>
              ))
            ) : (
              <EmptyState message="No notes yet. Create one to get started." />
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

function StatCard({ icon: Icon, label, value, subValue, color, bg }: any) {
  return (
    <Card className="border-none shadow-md hover:shadow-lg transition-all duration-300">
      <CardContent className="p-6 flex items-center gap-4">
        <div className={`p-4 rounded-full ${bg} ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground font-medium">{label}</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl font-bold font-display">{value}</h3>
            <span className="text-xs text-muted-foreground">{subValue}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="p-8 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center text-muted-foreground bg-secondary/20">
      <p>{message}</p>
    </div>
  );
}

function TaskSkeleton() {
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl border bg-card">
      <Skeleton className="w-6 h-6 rounded-full" />
      <div className="space-y-2 flex-1">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  );
}

function NoteSkeleton() {
  return (
    <div className="p-6 rounded-xl border bg-card space-y-3">
      <Skeleton className="h-5 w-1/2" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  );
}
