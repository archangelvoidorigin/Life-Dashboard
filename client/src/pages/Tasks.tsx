import { useState } from "react";
import { Layout } from "@/components/Layout";
import { CreateTaskDialog } from "@/components/CreateTaskDialog";
import { TaskCard } from "@/components/TaskCard";
import { useTasks } from "@/hooks/use-tasks";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default function Tasks() {
  const { data: tasks, isLoading } = useTasks();
  const [search, setSearch] = useState("");

  const filteredTasks = tasks?.filter(t => 
    t.title.toLowerCase().includes(search.toLowerCase())
  ) || [];

  const dailyTasks = filteredTasks.filter(t => t.type === 'daily');
  const goals = filteredTasks.filter(t => t.type === 'goal');

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display">Tasks & Goals</h1>
          <p className="text-muted-foreground mt-1">Manage your daily to-dos and long-term vision.</p>
        </div>
        <CreateTaskDialog defaultType="daily" />
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          className="pl-10 max-w-md" 
          placeholder="Search tasks..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Tabs defaultValue="daily" className="w-full">
        <TabsList className="mb-6 bg-secondary/50 p-1 rounded-xl">
          <TabsTrigger value="daily" className="rounded-lg px-6 data-[state=active]:bg-white data-[state=active]:shadow-sm">Daily Tasks</TabsTrigger>
          <TabsTrigger value="goals" className="rounded-lg px-6 data-[state=active]:bg-white data-[state=active]:shadow-sm">Goals</TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
          {isLoading ? (
            <p className="text-muted-foreground">Loading tasks...</p>
          ) : dailyTasks.length > 0 ? (
            <div className="grid gap-3">
              {dailyTasks.map(task => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-secondary/20 rounded-2xl border-2 border-dashed">
              <p className="text-muted-foreground">No daily tasks found. Add one to get started!</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="goals" className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
          {isLoading ? (
            <p className="text-muted-foreground">Loading goals...</p>
          ) : goals.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {goals.map(task => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-secondary/20 rounded-2xl border-2 border-dashed">
              <p className="text-muted-foreground">No goals set. Dream big and add one!</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </Layout>
  );
}
