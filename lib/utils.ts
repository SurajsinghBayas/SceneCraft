export function cn(...classes: Array<string | false | undefined | null>) {
  return classes.filter(Boolean).join(' ')
}

export type Scene = {
  id: string
  title: string
  description?: string
  url?: string // preview URL
}
