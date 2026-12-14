import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import TaskItem from '../components/TaskItem'
import ConfirmDialog from '../components/ConfirmDialog'
import { PlusIcon, PencilIcon, TrashIcon, LogOutIcon, CheckIcon, XIcon } from '../components/Icons'

export default function Dashboard() {
  const { user } = useAuth()
  const [lists, setLists] = useState([])
  const [tasks, setTasks] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [newList, setNewList] = useState('')
  const [newTask, setNewTask] = useState('')
  const [filter, setFilter] = useState('all')
  const [renaming, setRenaming] = useState(false)
  const [nameDraft, setNameDraft] = useState('')
  const [confirm, setConfirm] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [l, t] = await Promise.all([
        supabase.from('lists').select('*').order('created_at'),
        supabase.from('tasks').select('*').order('created_at'),
      ])
      if (l.error || t.error) setError((l.error || t.error).message)
      setLists(l.data ?? [])
      setTasks(t.data ?? [])
      setLoading(false)
    }
    load()
  }, [])

  const openCounts = useMemo(() => {
    const c = {}
    for (const t of tasks) if (!t.is_done) c[t.list_id] = (c[t.list_id] || 0) + 1
    return c
  }, [tasks])

  const selected = lists.find((l) => l.id === selectedId) ?? lists[0] ?? null
  const selectedTasks = selected
    ? tasks
        .filter((t) => t.list_id === selected.id)
        .sort((a, b) => Number(a.is_done) - Number(b.is_done))
    : []
  const total = selectedTasks.length
  const openTotal = selected ? openCounts[selected.id] || 0 : 0
  const doneTotal = total - openTotal
  const percent = total ? Math.round((doneTotal / total) * 100) : 0
  const visible = selectedTasks.filter((t) =>
    filter === 'all' ? true : filter === 'open' ? !t.is_done : t.is_done
  )

  function selectList(id) {
    setSelectedId(id)
    setFilter('all')
    setRenaming(false)
  }

  async function addList(e) {
    e.preventDefault()
    const name = newList.trim()
    if (!name) return setError('Give your list a name.')
    const { data, error } = await supabase.from('lists').insert({ name }).select().single()
    if (error) return setError(error.message)
    setError('')
    setLists((p) => [...p, data])
    selectList(data.id)
    setNewList('')
  }

  async function saveRename(e) {
    e.preventDefault()
    const name = nameDraft.trim()
    if (!name) return setError('A list needs a name.')
    if (name !== selected.name) {
      const { error } = await supabase.from('lists').update({ name }).eq('id', selected.id)
      if (error) return setError(error.message)
      setLists((p) => p.map((l) => (l.id === selected.id ? { ...l, name } : l)))
    }
    setError('')
    setRenaming(false)
  }

  function askDeleteList(list) {
    setConfirm({
      title: `Delete "${list.name}"?`,
      message: 'This permanently deletes the list and all of its tasks.',
      label: 'Delete list',
      run: async () => {
        const { error } = await supabase.from('lists').delete().eq('id', list.id)
        if (error) return setError(error.message)
        setLists((p) => p.filter((l) => l.id !== list.id))
        setTasks((p) => p.filter((t) => t.list_id !== list.id))
        setSelectedId(null)
      },
    })
  }

  async function addTask(e) {
    e.preventDefault()
    const text = newTask.trim()
    if (!text) return setError('Type a task first.')
    const { data, error } = await supabase
      .from('tasks').insert({ list_id: selected.id, text }).select().single()
    if (error) return setError(error.message)
    setError('')
    setTasks((p) => [...p, data])
    setNewTask('')
  }

  async function updateTask(id, changes) {
    const { error } = await supabase.from('tasks').update(changes).eq('id', id)
    if (error) return setError(error.message)
    setTasks((p) => p.map((t) => (t.id === id ? { ...t, ...changes } : t)))
  }

  async function deleteTask(task) {
    const { error } = await supabase.from('tasks').delete().eq('id', task.id)
    if (error) return setError(error.message)
    setTasks((p) => p.filter((t) => t.id !== task.id))
  }

  function askClearCompleted() {
    setConfirm({
      title: 'Clear completed tasks?',
      message: `Remove ${doneTotal} completed task${doneTotal === 1 ? '' : 's'} from "${selected.name}".`,
      label: 'Clear',
      run: async () => {
        const { error } = await supabase
          .from('tasks').delete().eq('list_id', selected.id).eq('is_done', true)
        if (error) return setError(error.message)
        setTasks((p) => p.filter((t) => !(t.list_id === selected.id && t.is_done)))
      },
    })
  }

  if (loading) return <div className="loading-screen">Loading your lists…</div>

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-mark"><CheckIcon /></span>
            ThinkStack To-Do
          </div>
          <div className="user-chip">
            <span className="avatar" aria-hidden="true">{user.email[0]}</span>
            <span className="user-email">{user.email}</span>
            <button className="btn btn-ghost btn-sm" onClick={() => supabase.auth.signOut()}>
              <LogOutIcon /> Log out
            </button>
          </div>
        </div>
      </header>

      {error && (
        <div className="banner" role="alert">
          <span>{error}</span>
          <button className="icon-btn" aria-label="Dismiss error" onClick={() => setError('')}>
            <XIcon />
          </button>
        </div>
      )}

      <div className="shell">
        <aside className="panel">
          <h2 className="section">My lists</h2>
          <form className="add-form" onSubmit={addList}>
            <input value={newList} maxLength={100} placeholder="New list name"
              aria-label="New list name" onChange={(e) => setNewList(e.target.value)} />
            <button className="btn btn-primary" aria-label="Add list"><PlusIcon /></button>
          </form>

          {lists.length === 0 ? (
            <div className="empty">
              <strong>No lists yet</strong>
              Name your first list above to get started.
            </div>
          ) : (
            <ul className="list-nav">
              {lists.map((l) => (
                <li key={l.id}>
                  <button className={`list-item ${l.id === selected?.id ? 'active' : ''}`}
                    onClick={() => selectList(l.id)}>
                    <span className="name">{l.name}</span>
                    <span className={`badge ${openCounts[l.id] ? '' : 'zero'}`}
                      aria-label={`${openCounts[l.id] || 0} open tasks`}>
                      {openCounts[l.id] || 0}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <section className="panel">
          {!selected ? (
            <div className="empty">
              <strong>Welcome!</strong>
              Create a list on the left, then add your first task.
            </div>
          ) : (
            <>
              <div className="list-head">
                {renaming ? (
                  <form className="rename-form" onSubmit={saveRename}>
                    <input value={nameDraft} autoFocus maxLength={100} aria-label="List name"
                      onChange={(e) => setNameDraft(e.target.value)}
                      onKeyDown={(e) => e.key === 'Escape' && setRenaming(false)} />
                    <button className="btn btn-primary btn-sm">Save</button>
                    <button type="button" className="btn btn-ghost btn-sm"
                      onClick={() => setRenaming(false)}>Cancel</button>
                  </form>
                ) : (
                  <>
                    <h2>{selected.name}</h2>
                    <button className="icon-btn" aria-label="Rename list"
                      onClick={() => { setNameDraft(selected.name); setRenaming(true) }}>
                      <PencilIcon />
                    </button>
                    <span className="spacer" />
                    <button className="btn btn-ghost btn-sm danger-text"
                      onClick={() => askDeleteList(selected)}>
                      <TrashIcon /> Delete list
                    </button>
                  </>
                )}
              </div>

              <p className="meta">{openTotal} open · {doneTotal} done</p>
              <div className="progress" role="progressbar" aria-valuenow={percent}
                aria-valuemin={0} aria-valuemax={100} aria-label="Completion">
                <span style={{ width: `${percent}%` }} />
              </div>

              <form className="add-form" onSubmit={addTask}>
                <input value={newTask} maxLength={500} placeholder="Add a task…"
                  aria-label="New task" onChange={(e) => setNewTask(e.target.value)} />
                <button className="btn btn-primary"><PlusIcon /> Add</button>
              </form>

              <div className="toolbar">
                <div className="tabs" role="group" aria-label="Filter tasks">
                  {['all', 'open', 'done'].map((f) => (
                    <button key={f} className={`tab ${filter === f ? 'active' : ''}`}
                      aria-pressed={filter === f} onClick={() => setFilter(f)}>
                      {f[0].toUpperCase() + f.slice(1)}
                    </button>
                  ))}
                </div>
                {doneTotal > 0 && (
                  <button className="btn btn-ghost btn-sm" onClick={askClearCompleted}>
                    Clear completed
                  </button>
                )}
              </div>

              {visible.length === 0 ? (
                <div className="empty">
                  <strong>{total === 0 ? 'No tasks yet' : 'Nothing to show here'}</strong>
                  {total === 0 ? 'Add your first task above.' : 'Try a different filter.'}
                </div>
              ) : (
                <ul className="tasks">
                  {visible.map((t) => (
                    <TaskItem key={t.id} task={t}
                      onToggle={(task) => updateTask(task.id, { is_done: !task.is_done })}
                      onSave={(id, text) => updateTask(id, { text })}
                      onDelete={deleteTask} />
                  ))}
                </ul>
              )}
            </>
          )}
        </section>
      </div>

      {confirm && (
        <ConfirmDialog title={confirm.title} message={confirm.message}
          confirmLabel={confirm.label}
          onCancel={() => setConfirm(null)}
          onConfirm={async () => { await confirm.run(); setConfirm(null) }} />
      )}
    </>
  )
}