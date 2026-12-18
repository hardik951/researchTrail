export default function Placeholder({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-4xl p-8">
      <h1 className="text-2xl font-semibold text-navy">{title}</h1>
      <p className="mt-2 text-sm text-slate-500">This page is built in a later step.</p>
    </div>
  )
}
