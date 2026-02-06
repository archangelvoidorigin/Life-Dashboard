import { useState } from "react";
import { type Task } from "@shared/schema";
import { useUpdateTask, useDeleteTask } from "@/hooks/use-tasks";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Check, Trash2, Calendar, AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function TaskCard({ task }: { task: Task }) {
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const [isHovered, setIsHovered] = useState(false);

  const priorityColors = {
    low: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    high: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
  };

  const handleToggle = () => {
    updateTask.mutate({ id: task.id, isCompleted: !task.isCompleted });
  };

  return (
    <Card 
      className={cn(
        "group relative overflow-hidden transition-all duration-300 border hover:border-primary/20",
        task.isCompleted ? "bg-muted/30 border-transparent" : "bg-card shadow-sm hover:shadow-md",
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="p-4 flex items-start gap-4">
        {/* Checkbox */}
        <button
          onClick={handleToggle}
          className={cn(
            "mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200",
            task.isCompleted 
              ? "bg-primary border-primary text-primary-foreground" 
              : "border-muted-foreground/30 hover:border-primary/50"
          )}
        >
          {task.isCompleted && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
        </button>

        {/* Content */}
        <div className="flex-1 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <h4 className={cn(
              "font-medium leading-tight transition-all",
              task.isCompleted && "text-muted-foreground line-through decoration-muted-foreground/50"
            )}>
              {task.title}
            </h4>
            <div className={cn(
              "flex items-center gap-2 transition-opacity duration-200",
              isHovered ? "opacity-100" : "opacity-0 lg:opacity-0"
            )}>
              <button
                onClick={() => deleteTask.mutate(task.id)}
                className="text-muted-foreground hover:text-destructive transition-colors p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {task.description && (
            <p className={cn(
              "text-sm text-muted-foreground line-clamp-2",
              task.isCompleted && "text-muted-foreground/60"
            )}>
              {task.description}
            </p>
          )}

          <div className="flex items-center gap-3 pt-2">
            <Badge variant="secondary" className={cn("text-xs px-2 py-0.5 rounded-md font-medium capitalize", priorityColors[task.priority as keyof typeof priorityColors] || priorityColors.medium)}>
              {task.priority}
            </Badge>
            
            {task.dueDate && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="w-3 h-3" />
                <span>{format(new Date(task.dueDate), "MMM d")}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
