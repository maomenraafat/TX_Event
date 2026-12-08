export function TxBrandMark({ width = 51, height = 48 }: { width?: number; height?: number }) {
  return <svg viewBox="0 0 100 90" width={width} height={height} aria-hidden="true">
    <path d="M9 0h22l58 69H67L24 20Z" fill="#fff" />
    <path d="M0 69 33 20l18-2L67 0h23L54 38l-11 1L24 69Z" fill="#DB6714" />
    <path d="m0 69 43-30L24 69Z" fill="#70798B" />
    <text x="50" y="87" textAnchor="middle" fill="#fff" fontFamily="Arial, sans-serif" fontSize="15.5" fontWeight="700" letterSpacing=".15">TX EVENTS</text>
    <path d="m15.5 87 7.2-11.3h4.1L19.6 87Z" fill="#DB6714" />
  </svg>;
}
