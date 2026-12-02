import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { useTheme, type ThemePreference } from '@/lib/theme'

const options = [
  { value: 'system', label: 'auto' },
  { value: 'light', label: 'light' },
  { value: 'dark', label: 'dark' },
] as const satisfies readonly { value: ThemePreference; label: string }[]

export function ThemeSwitch() {
  const { preference, setPreference } = useTheme()
  return (
    <SegmentedControl label="Theme" options={options} value={preference} onChange={setPreference} />
  )
}
