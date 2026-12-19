import Icon from '../layout/Icon.jsx'

// A list of conditions that update live, e.g. password rules. Each line is an icon plus a word,
// "Met" with a check or "Not yet" with a dash, never colour alone.
// items: [{ label: '12 or more characters', met: true }]. Point inputs at `id` with aria-describedby.
// Screen readers announce a line when it changes state.
export default function RequirementList({ id, label, items, className = '' }) {
  return (
    <ul id={id} aria-label={label} aria-live="polite" className={`flex flex-col gap-2 rounded-card border border-line bg-surface-muted px-4 py-3 text-sm ${className}`}>
      {items.map((item) => (
        <li
          key={item.label}
          className={`flex items-center gap-2.5 transition-colors duration-120 ease-portcullis ${item.met ? 'text-ink' : 'text-ink-muted'}`}
        >
          {/* Both icons stay mounted and cross-fade, so nothing animates when the page first loads. */}
          <span className="relative size-4 shrink-0">
            <Icon
              name="check"
              className={`absolute inset-0 size-4 text-navy-700 transition-opacity duration-120 ease-portcullis ${item.met ? 'opacity-100' : 'opacity-0'}`}
            />
            <Icon name="dash" className={`absolute inset-0 size-4 transition-opacity duration-120 ease-portcullis ${item.met ? 'opacity-0' : 'opacity-100'}`} />
          </span>
          <span>
            <span className="font-medium">{item.met ? 'Met' : 'Not yet'}:</span> {item.label}
          </span>
        </li>
      ))}
    </ul>
  )
}
