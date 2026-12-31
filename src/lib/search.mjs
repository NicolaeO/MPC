// Shared by the static index builder and both search interfaces.
export function searchTerms(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/(\d)\(([a-z])\)/g, '$1$2') // 401(k), 403(b)
    .replace(/\b([a-z])-(?=\d)/g, '$1') // W-2, I-9
    .replace(/[.’']/g, '')
    .match(/[\p{L}\p{N}]+/gu) || []
}

/** Prefer title and summary hits. Require whole words in the longer article body. */
export function searchPosts(posts, query) {
  const terms = [...new Set(searchTerms(query))]
  if (!terms.length) return posts
  return posts
    .map((post) => {
      const title = searchTerms(post.title).join(' ')
      const summary = searchTerms([post.excerpt, post.category].join(' ')).join(' ')
      const body = ' ' + (post.bodyTerms || '') + ' '
      let score = 0
      for (const term of terms) {
        if (title.includes(term)) score += 4
        else if (summary.includes(term)) score += 2
        else if (body.includes(' ' + term + ' ')) score += 1
        else return null
      }
      return { post, score }
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.post)
}
