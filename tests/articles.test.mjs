import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { searchPosts, searchTerms } from '../src/lib/search.mjs'

const dir = new URL('../public/posts/', import.meta.url)
const read = (file) => readFileSync(new URL(file, dir), 'utf8')
const posts = JSON.parse(read('index.json'))

test('search handles Romanian accents and common US abbreviations', () => {
  assert.deepEqual(searchTerms('Chișinău, Bălți, résumé'), ['chisinau', 'balti', 'resume'])
  assert.deepEqual(searchTerms('U.S. W-2 401(k) 403(b)'), searchTerms('us w2 401k 403b'))
  assert.ok(searchPosts(posts, '401k').some(p => p.slug === '2025-11-28-401k-and-ira-explained'))
  assert.ok(searchPosts(posts, 'balti career').some(p => p.slug.endsWith('networking-in-chicago')))
})

test('all terms must match and titles beat summaries and whole body words', () => {
  const examples = [
    { title: 'One', bodyTerms: 'credit' },
    { title: 'Two', excerpt: 'Credit history' },
    { title: 'Credit' },
    { title: 'Three', bodyTerms: 'accreditation' },
  ]
  assert.deepEqual(searchPosts(examples, 'credit'), [examples[2], examples[1], examples[0]])
  assert.deepEqual(searchPosts(examples, 'credit history'), [examples[1]])
  assert.deepEqual(searchPosts(examples, 'credit transit'), [])
  assert.deepEqual(searchPosts(examples, '   '), examples)
})

test('published files, article links and checklist storage keys are consistent', () => {
  const slugs = new Set(posts.map(p => p.slug))
  const keys = new Set()
  assert.equal(slugs.size, posts.length)
  for (const { slug, date, title, excerpt, category, bodyTerms } of posts) {
    const html = read(slug + '.html')
    assert.match(slug, /^[a-z0-9][a-z0-9-]*$/)
    assert.equal(new Date(date).toISOString().slice(0, 10), date, slug)
    assert.ok(title && category && excerpt && bodyTerms, slug)
    for (const [, target] of html.matchAll(/href=["']\/post\/([^"'?#]+)/g)) {
      assert.ok(slugs.has(target), `${slug} links to missing article ${target}`)
    }
    for (const [, id] of html.matchAll(/data-checklist=["']([^"']*)["']/g)) {
      assert.ok(id && !keys.has(id), `${slug} has an empty or reused checklist id: ${id}`)
      keys.add(id)
    }
  }
})
