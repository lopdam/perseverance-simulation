type IconProps = { path: string }

const Icon = ({ path }: IconProps) => (
  <svg className="photo-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d={path} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const ChevronLeft = () => <Icon path="M15 5 8 12l7 7" />
export const ChevronRight = () => <Icon path="m9 5 7 7-7 7" />
export const ChevronUp = () => <Icon path="m5 15 7-7 7 7" />
export const ChevronDown = () => <Icon path="m5 9 7 7 7-7" />
export const CloseIcon = () => <Icon path="M6 6l12 12M18 6 6 18" />
