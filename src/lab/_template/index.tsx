/**
 * Starting point for a lab tool. Copy this folder to `src/lab/<slug>/` (see README.md).
 *
 * The tool renders inside its layer, below the layer header, and owns everything here.
 * Use the design tokens (`text-*`, `bg-surface-*`, `text-fg*`) and the `pressable` utility so it
 * matches the rest of the site. Keep heavy dependencies inside the tool: it is code-split.
 */
export default function Tool() {
  return <div className="flex min-h-[40vh] flex-col gap-4" />
}
