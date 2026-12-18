export const linkIds = (s: string) =>
  s.replace(/\[arXiv:(\d{4}\.\d{4,5})\]/g, '[arXiv:$1](https://arxiv.org/abs/$1)')
