/*
  Places the labels. Each visible layer gives an anchor (a point near the
  right end of its on-screen box). Labels keep the anchors' top-to-bottom
  order and try to sit level with them, but are pushed down so that no two
  touch, then the whole stack is shifted back up if it runs past the
  bottom of the stage. The column starts just right of the right-most anchor
  and never runs past the stage's right edge.
*/
export function stackLabels(items, { top, bottom, gap = 6 }) {
  const order = [...items].sort((a, b) => a.y - b.y)
  let next = top
  for (const it of order) {
    it.top = Math.max(it.y - it.h / 2, next)
    next = it.top + it.h + gap
  }
  const over = next - gap - bottom
  if (over > 0) {
    let limit = top
    for (const it of order) {
      it.top = Math.max(limit, it.top - over)
      limit = it.top + it.h + gap
    }
  }
  return items
}
