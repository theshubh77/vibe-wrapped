// Leave the final instructions on screen a little longer for reading and scanning.
export const durations = [4, 4, 4, 4, 4, 4, 6]
export const starts = durations.map((_, i) => durations.slice(0, i).reduce((sum, n) => sum + n, 0))
export const storySeconds = starts.at(-1) + durations.at(-1)
export const slideAt = (time) => starts.findLastIndex((start) => time >= start)
