import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import './App.css';

const MEMBERS = [
  { name: 'Sara K.',  initials: 'SK', color: '#34d399', bg: '#064e3b' },
  { name: 'James L.', initials: 'JL', color: '#60a5fa', bg: '#1e3a5f' },
  { name: 'Priya N.', initials: 'PN', color: '#a78bfa', bg: '#3b1f6e' },
  { name: 'Tom W.',   initials: 'TW', color: '#fb923c', bg: '#5c2a0e' },
  { name: 'Mia P.',   initials: 'MP', color: '#f472b6', bg: '#5c1a3a' },
];

const TAGS = {
  bug:     { label: 'Bug',     color: '#ef4444', bg: '#3f0f0f' },
  feature: { label: 'Feature', color: '#60a5fa', bg: '#0f2240' },
  design:  { label: 'Design',  color: '#a78bfa', bg: '#2a1f4e' },
  docs:    { label: 'Docs',    color: '#34d399', bg: '#063020' },
};

const INITIAL_COLUMNS = {
  backlog: {
    id: 'backlog', title: 'Backlog', color: '#6b7280',
    tasks: [
      { id: 't1', title: 'Set up CI/CD pipeline',       tag: 'feature', priority: 'high',   memberIdx: 1, due: 'May 15' },
      { id: 't2', title: 'Write API documentation',     tag: 'docs',    priority: 'low',    memberIdx: 2, due: 'May 20' },
      { id: 't3', title: 'Redesign login page',         tag: 'design',  priority: 'medium', memberIdx: 4, due: 'May 18' },
    ],
  },
  inprogress: {
    id: 'inprogress', title: 'In Progress', color: '#f59e0b',
    tasks: [
      { id: 't4', title: 'Fix auth token expiry bug',   tag: 'bug',     priority: 'high',   memberIdx: 0, due: 'May 12' },
      { id: 't5', title: 'Build kanban board component',tag: 'feature', priority: 'high',   memberIdx: 2, due: 'May 13' },
    ],
  },
  review: {
    id: 'review', title: 'In Review', color: '#8b5cf6',
    tasks: [
      { id: 't6', title: 'PostgreSQL query optimisation', tag: 'feature', priority: 'medium', memberIdx: 1, due: 'May 11' },
    ],
  },
  done: {
    id: 'done', title: 'Done', color: '#10b981',
    tasks: [
      { id: 't7', title: 'Refactor jQuery → React hooks', tag: 'feature', priority: 'high',  memberIdx: 3, due: 'May 10' },
      { id: 't8', title: 'Set up PostgreSQL schema',      tag: 'docs',    priority: 'low',   memberIdx: 0, due: 'May 9'  },
    ],
  },
};

const COL_ORDER = ['backlog', 'inprogress', 'review', 'done'];
let idCount = 20;

const PRIORITY_COLOR = { high: '#ef4444', medium: '#f59e0b', low: '#6b7280' };

export default function App() {
  const [columns, setColumns] = useState(INITIAL_COLUMNS);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('all');
  const [newTask, setNewTask] = useState({ title: '', tag: 'feature', priority: 'medium', memberIdx: 0, due: '', col: 'backlog' });

  const allTasks = COL_ORDER.flatMap(k => columns[k].tasks);
  const totalTasks = allTasks.length;
  const doneTasks = columns.done.tasks.length;
  const highPriority = allTasks.filter(t => t.priority === 'high').length;
  const progress = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;

  function onDragEnd({ source, destination }) {
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;
    const src = columns[source.droppableId];
    const dst = columns[destination.droppableId];
    const srcTasks = [...src.tasks];
    const [moved] = srcTasks.splice(source.index, 1);
    if (source.droppableId === destination.droppableId) {
      srcTasks.splice(destination.index, 0, moved);
      setColumns(p => ({ ...p, [src.id]: { ...src, tasks: srcTasks } }));
    } else {
      const dstTasks = [...dst.tasks];
      dstTasks.splice(destination.index, 0, moved);
      setColumns(p => ({ ...p, [src.id]: { ...src, tasks: srcTasks }, [dst.id]: { ...dst, tasks: dstTasks } }));
    }
  }

  function addTask() {
    if (!newTask.title) return;
    const task = { id: `t${idCount++}`, ...newTask };
    setColumns(p => ({ ...p, [newTask.col]: { ...p[newTask.col], tasks: [...p[newTask.col].tasks, task] } }));
    setShowModal(false);
    setNewTask({ title: '', tag: 'feature', priority: 'medium', memberIdx: 0, due: '', col: 'backlog' });
  }

  function deleteTask(colId, taskId) {
    setColumns(p => ({ ...p, [colId]: { ...p[colId], tasks: p[colId].tasks.filter(t => t.id !== taskId) } }));
  }

  function filteredTasks(tasks) {
    if (filter === 'all') return tasks;
    return tasks.filter(t => t.priority === filter);
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">⚡ TaskFlow</div>
        <nav className="nav">
          {['Dashboard', 'My Tasks', 'Projects', 'Reports', 'Settings'].map((item, i) => (
            <div className={`nav-item ${i === 0 ? 'active' : ''}`} key={item}>{item}</div>
          ))}
        </nav>
        <div className="sidebar-section">
          <div className="sidebar-label">Team</div>
          {MEMBERS.map((m, i) => (
            <div className="member-row" key={i}>
              <div className="avatar" style={{ background: m.bg, color: m.color }}>{m.initials}</div>
              <span>{m.name}</span>
            </div>
          ))}
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div>
            <h1 className="page-title">Project Dashboard</h1>
            <p className="page-sub">Sprint 4 · May 11 – May 25</p>
          </div>
          <div className="topbar-actions">
            <select className="filter-select" value={filter} onChange={e => setFilter(e.target.value)}>
              <option value="all">All priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <button className="btn-primary" onClick={() => setShowModal(true)}>+ New Task</button>
          </div>
        </div>

        <div className="stats">
          <div className="stat-card">
            <div className="stat-label">Total Tasks</div>
            <div className="stat-value">{totalTasks}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Completed</div>
            <div className="stat-value green">{doneTasks}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">High Priority</div>
            <div className="stat-value red">{highPriority}</div>
          </div>
          <div className="stat-card progress-card">
            <div className="stat-label">Sprint Progress</div>
            <div className="stat-value">{progress}%</div>
            <div className="progress-bar"><div className="progress-fill" style={{ width: `${progress}%` }}></div></div>
          </div>
        </div>

        <DragDropContext onDragEnd={onDragEnd}>
          <div className="board">
            {COL_ORDER.map(colId => {
              const col = columns[colId];
              const tasks = filteredTasks(col.tasks);
              return (
                <div className="column" key={colId}>
                  <div className="col-header">
                    <div className="col-dot" style={{ background: col.color }}></div>
                    <span className="col-title">{col.title}</span>
                    <span className="col-count">{tasks.length}</span>
                  </div>
                  <Droppable droppableId={colId}>
                    {(provided, snapshot) => (
                      <div
                        className={`drop-zone ${snapshot.isDraggingOver ? 'drag-over' : ''}`}
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                      >
                        {tasks.map((task, index) => {
                          const member = MEMBERS[task.memberIdx];
                          const tag = TAGS[task.tag];
                          return (
                            <Draggable key={task.id} draggableId={task.id} index={index}>
                              {(provided, snapshot) => (
                                <div
                                  className={`task-card ${snapshot.isDragging ? 'dragging' : ''} ${colId === 'done' ? 'done-card' : ''}`}
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                >
                                  <div className="task-top">
                                    <span className="tag" style={{ color: tag.color, background: tag.bg }}>{tag.label}</span>
                                    <button className="del-btn" onClick={() => deleteTask(colId, task.id)}>×</button>
                                  </div>
                                  <div className={`task-title ${colId === 'done' ? 'strikethrough' : ''}`}>{task.title}</div>
                                  <div className="task-bottom">
                                    <div className="priority-dot" style={{ background: PRIORITY_COLOR[task.priority] }} title={task.priority}></div>
                                    {task.due && <span className="due">📅 {task.due}</span>}
                                    <div className="avatar sm" style={{ background: member.bg, color: member.color, marginLeft: 'auto' }}>{member.initials}</div>
                                  </div>
                                </div>
                              )}
                            </Draggable>
                          );
                        })}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      </main>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>New Task</h2>
            <label>Title</label>
            <input value={newTask.title} onChange={e => setNewTask({ ...newTask, title: e.target.value })} placeholder="Task title..." />
            <label>Tag</label>
            <select value={newTask.tag} onChange={e => setNewTask({ ...newTask, tag: e.target.value })}>
              {Object.keys(TAGS).map(t => <option key={t} value={t}>{TAGS[t].label}</option>)}
            </select>
            <label>Priority</label>
            <select value={newTask.priority} onChange={e => setNewTask({ ...newTask, priority: e.target.value })}>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <label>Assignee</label>
            <select value={newTask.memberIdx} onChange={e => setNewTask({ ...newTask, memberIdx: Number(e.target.value) })}>
              {MEMBERS.map((m, i) => <option key={i} value={i}>{m.name}</option>)}
            </select>
            <label>Due Date</label>
            <input value={newTask.due} onChange={e => setNewTask({ ...newTask, due: e.target.value })} placeholder="e.g. May 20" />
            <label>Column</label>
            <select value={newTask.col} onChange={e => setNewTask({ ...newTask, col: e.target.value })}>
              {COL_ORDER.map(c => <option key={c} value={c}>{columns[c].title}</option>)}
            </select>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={addTask}>Add Task</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
