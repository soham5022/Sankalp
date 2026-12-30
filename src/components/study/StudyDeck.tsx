import { useState, type FormEvent } from 'react'
import { Button } from '../ui/Button.tsx'
import { Card } from '../ui/Card.tsx'
import { Input } from '../ui/Input.tsx'
import { Badge } from '../ui/Badge.tsx'
import { getLocalDateString } from '../../lib/dateTimezone.ts'
import {
  ordered,
  review,
  safeResource,
  type StudyItem,
} from '../../lib/studyDeck.ts'

function load(key: string): StudyItem[] | null {
  try {
    const list = JSON.parse(localStorage.getItem(key) ?? '[]')
    const fields = ['id', 'title', 'body', 'subject', 'kind', 'due']
    return Array.isArray(list) &&
      list.every(
        (item) => item && fields.every((k) => typeof item[k] === 'string'),
      )
      ? list
      : null
  } catch {
    return null
  }
}

export function StudyDeck({ scope }: { scope: string }) {
  const key = 'sankalp:study:v1:' + scope
  const today = getLocalDateString()
  const [items, setItems] = useState(() => load(key))
  const [draft, setDraft] = useState<StudyItem | null>(null)
  const [revealed, reveal] = useState('')
  const [message, warn] = useState('')
  const [query, search] = useState('')
  if (!items)
    return (
      <Card>
        Unable to read local study cards. Check browser storage before
        continuing.
      </Card>
    )

  const list = ordered(items, query)
  const due = items.filter((item) => !item.done && item.due <= today)
  const save = (next: StudyItem[]) => {
    try {
      const current = load(key)
      if (JSON.stringify(current) !== JSON.stringify(items)) {
        warn('Cards changed in another tab. Refresh to see the latest version.')
        return
      }
      localStorage.setItem(key, JSON.stringify(next))
      setItems(next)
      setDraft(null)
      reveal('')
      warn('')
    } catch {
      warn('The browser could not save this change. Check storage settings.')
    }
  }
  const update = (item: StudyItem) =>
    save([item, ...items.filter((old) => old.id !== item.id)])
  function submit(event: FormEvent) {
    event.preventDefault()
    if (!draft) return
    if (
      !draft.title.trim() ||
      (draft.kind === 'Practice' && !draft.body.trim())
    )
      return warn('Enter a title and a practice answer.')
    if (draft.kind === 'Resource' && !safeResource(draft.body))
      return warn('Enter an http or https address.')
    update({
      ...draft,
      title: draft.title.trim(),
      subject: draft.subject.trim() || 'General',
    })
  }

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge tone="teal">{due.length} due today or earlier</Badge>
          <h2 className="mt-2 text-xl font-bold text-navy-ink">
            My study cards
          </h2>
          <p className="text-sm text-navy-700">
            Saved only in this browser, separate from sample entries. Use a
            personal device.
          </p>
        </div>
        <Button
          onClick={() => {
            warn('')
            setDraft({
              id: crypto.randomUUID(),
              title: '',
              subject: '',
              body: '',
              kind: 'Practice',
              step: 0,
              due: today,
              done: false,
            })
          }}
        >
          New study card
        </Button>
      </div>
      {draft && (
        <form
          onSubmit={submit}
          className="grid gap-3 rounded-2xl bg-cream-warm p-4 sm:grid-cols-2"
        >
          <label className="text-sm font-medium">
            Type
            <select
              className="mt-1 block w-full rounded-xl border border-border-warm bg-white p-3"
              value={draft.kind}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  kind: e.target.value as StudyItem['kind'],
                })
              }
            >
              {['Practice', 'Note', 'Resource', 'Exam', 'Assignment'].map(
                (kind) => (
                  <option key={kind}>{kind}</option>
                ),
              )}
            </select>
          </label>
          <Input
            label="Subject or course"
            value={draft.subject}
            onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
            maxLength={120}
          />
          <Input
            label="Prompt"
            placeholder="Question or title"
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            required
            maxLength={250}
          />
          <Input
            type="date"
            label="Review date or deadline"
            value={draft.due}
            onChange={(e) => setDraft({ ...draft, due: e.target.value })}
            required
          />
          <textarea
            className="w-full rounded-xl border border-border-warm bg-white p-3 sm:col-span-2"
            rows={4}
            aria-label="Answer, link or notes"
            placeholder={
              draft.kind === 'Resource' ? 'https://' : 'Answer or notes'
            }
            value={draft.body}
            onChange={(e) => setDraft({ ...draft, body: e.target.value })}
            maxLength={24000}
          />
          <div className="flex gap-2">
            <Button type="submit">Save card</Button>
            <Button
              variant="outline"
              onClick={() => {
                setDraft(null)
                warn('')
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
      {message && <p role="alert">{message}</p>}
      {items.length > 0 && (
        <Input
          aria-label="Find a card"
          placeholder="Search notes, subjects or deadlines"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      )}
      {list.map((item) => {
        const practice = item.kind === 'Practice'
        const href = item.kind === 'Resource' ? safeResource(item.body) : null
        return (
          <article
            className="space-y-2 border-t border-border-warm pt-4 wrap-anywhere"
            key={item.id}
          >
            <div className="flex flex-wrap gap-2 text-xs text-navy-700">
              <Badge
                tone={
                  item.done ? 'green' : item.due <= today ? 'orange' : 'cream'
                }
              >
                {item.done ? 'Done' : item.due}
              </Badge>
              {item.subject} · {item.kind}
            </div>
            <h3 className="font-bold">{item.title}</h3>
            {href ? (
              <a
                href={href}
                rel="noreferrer"
                target="_blank"
                className="underline"
              >
                Open resource
              </a>
            ) : (
              (!practice || revealed === item.id) && (
                <p className="whitespace-pre-wrap text-sm">{item.body}</p>
              )
            )}
            <div className="flex flex-wrap gap-2">
              {practice ? (
                revealed !== item.id ? (
                  <Button
                    size="sm"
                    variant="teal"
                    onClick={() => reveal(item.id)}
                  >
                    Show answer
                  </Button>
                ) : (
                  <>
                    <Button
                      size="sm"
                      onClick={() => update(review(item, true, today))}
                    >
                      Remembered
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => update(review(item, false, today))}
                    >
                      Review tomorrow
                    </Button>
                  </>
                )
              ) : (
                <Button
                  size="sm"
                  variant="teal"
                  onClick={() => update({ ...item, done: !item.done })}
                >
                  {item.done ? 'Reopen' : 'Mark done'}
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={() => setDraft(item)}
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  if (confirm('Delete this card?'))
                    save(items.filter((row) => row.id !== item.id))
                }}
              >
                Delete
              </Button>
            </div>
          </article>
        )
      })}
    </Card>
  )
}
