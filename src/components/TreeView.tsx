import { useState } from 'react';
import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronRight, ChevronDown, Building2, FolderOpen, CheckSquare, Loader2, AlertCircle } from 'lucide-react';
import { apiClient } from '../api/client';
import { LoadingSpinner, ErrorMessage, EmptyState } from './ui';
import { MAX_PAGE_SIZE, CACHE_STALE_TIME_HIERARCHY } from '../lib/constants';
import type { Client, Project, Task } from '../types';

interface TreeNodeProps {
  label: string;
  icon: ReactNode;
  children?: ReactNode;
  isLoading?: boolean;
  error?: Error | null;
  onExpand?: () => void;
  level?: number;
}

function TreeNode({ label, icon, children, isLoading, error, onExpand, level = 0 }: TreeNodeProps) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = children !== undefined || onExpand !== undefined;

  const openNode = () => {
    if (!hasChildren) return;
    if (!expanded && onExpand) {
      onExpand();
    }
    setExpanded(true);
  };

  const closeNode = () => {
    if (!hasChildren) return;
    setExpanded(false);
  };

  const handleToggle = () => {
    if (!hasChildren) return;
    if (expanded) {
      closeNode();
      return;
    }
    openNode();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!hasChildren) return;

    if (e.key === 'ArrowRight') {
      if (!expanded) {
        e.preventDefault();
        openNode();
      }
      return;
    }

    if (e.key === 'ArrowLeft') {
      if (expanded) {
        e.preventDefault();
        closeNode();
      }
    }
  };

  const indent = level * 20 + 8;

  return (
    <div className="select-none" role="none">
      <button
        type="button"
        className={`w-full flex items-center gap-2 py-1.5 px-2 rounded transition-colors text-left ${
          hasChildren ? 'hover:bg-gray-100 cursor-pointer' : 'cursor-default'
        }`}
        style={{ paddingLeft: `${indent}px` }}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        role="treeitem"
        aria-level={level + 1}
        aria-expanded={hasChildren ? expanded : undefined}
      >
        {hasChildren ? (
          <span className="w-4 h-4 flex items-center justify-center text-gray-500">
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : expanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </span>
        ) : (
          <span className="w-4" aria-hidden="true" />
        )}
        <span className="text-gray-600" aria-hidden="true">{icon}</span>
        <span className="text-gray-800 text-sm truncate">{label}</span>
      </button>
      
      {expanded && error && (
        <div 
          className="flex items-center gap-2 py-1 text-red-600 text-sm"
          style={{ paddingLeft: `${indent + 24}px` }}
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>Failed to load</span>
        </div>
      )}
      
      {expanded && !error && <div role="group">{children}</div>}
    </div>
  );
}

interface TaskNodeProps {
  task: Task;
  level: number;
}

function TaskNode({ task, level }: TaskNodeProps) {
  return (
    <TreeNode
      label={task.name}
      icon={<CheckSquare className="w-4 h-4 text-green-600" />}
      level={level}
    />
  );
}

interface ProjectNodeProps {
  project: Project;
  level: number;
}

function ProjectNode({ project, level }: ProjectNodeProps) {
  const [shouldFetch, setShouldFetch] = useState(false);

  const { data: tasks, isLoading, error } = useQuery({
    queryKey: ['tasks', project.id],
    queryFn: () => apiClient.getProjectTasks(project.id, { limit: MAX_PAGE_SIZE }),
    enabled: shouldFetch,
    staleTime: CACHE_STALE_TIME_HIERARCHY,
  });

  const childIndent = (level + 1) * 20 + 32;

  return (
    <TreeNode
      label={project.name}
      icon={<FolderOpen className="w-4 h-4 text-blue-600" />}
      level={level}
      isLoading={isLoading}
      error={error as Error | null}
      onExpand={() => setShouldFetch(true)}
    >
      {tasks?.map((task) => (
        <TaskNode key={task.id} task={task} level={level + 1} />
      ))}
      {tasks?.length === 0 && (
        <div className="text-gray-400 text-sm py-1" style={{ paddingLeft: `${childIndent}px` }}>
          No tasks
        </div>
      )}
    </TreeNode>
  );
}

interface ClientNodeProps {
  client: Client;
  level: number;
}

function ClientNode({ client, level }: ClientNodeProps) {
  const [shouldFetch, setShouldFetch] = useState(false);

  const { data: projects, isLoading, error } = useQuery({
    queryKey: ['projects', client.id],
    queryFn: () => apiClient.getClientProjects(client.id, { limit: MAX_PAGE_SIZE }),
    enabled: shouldFetch,
    staleTime: CACHE_STALE_TIME_HIERARCHY,
  });

  const childIndent = (level + 1) * 20 + 32;

  return (
    <TreeNode
      label={client.name}
      icon={<Building2 className="w-4 h-4 text-purple-600" />}
      level={level}
      isLoading={isLoading}
      error={error as Error | null}
      onExpand={() => setShouldFetch(true)}
    >
      {projects?.map((project) => (
        <ProjectNode key={project.id} project={project} level={level + 1} />
      ))}
      {projects?.length === 0 && (
        <div className="text-gray-400 text-sm py-1" style={{ paddingLeft: `${childIndent}px` }}>
          No projects
        </div>
      )}
    </TreeNode>
  );
}

export function TreeView() {
  const { data: clients, isLoading, error } = useQuery({
    queryKey: ['clients'],
    queryFn: () => apiClient.getClients({ limit: MAX_PAGE_SIZE }),
    staleTime: CACHE_STALE_TIME_HIERARCHY,
  });

  if (isLoading) {
    return <LoadingSpinner message="Loading clients..." />;
  }

  if (error) {
    return <ErrorMessage error={error} prefix="Error loading clients" />;
  }

  if (!clients || clients.length === 0) {
    return <EmptyState message="No clients found" />;
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 h-full w-full flex flex-col min-h-0">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Clients / Projects / Tasks</h2>
      <div className="space-y-1 flex-1 min-h-0 overflow-auto" role="tree" aria-label="Client hierarchy">
        {clients.map((client) => (
          <ClientNode key={client.id} client={client} level={0} />
        ))}
      </div>
    </div>
  );
}
