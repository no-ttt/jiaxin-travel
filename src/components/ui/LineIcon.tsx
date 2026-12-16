/**
 * LINE's speech-bubble mark, for LINE buttons on phones (Taiwanese visitors recognise the bubble,
 * not the word). The bubble takes `currentColor`; `textColor` is the "LINE" cut-out (the button's
 * background). Decorative: the button itself carries the accessible label.
 */
export default function LineIcon({
  size = 24,
  textColor = "#06C755",
  className,
}: {
  size?: number;
  textColor?: string;
  className?: string;
}) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" className={className}>
      <path
        fill="currentColor"
        d="M12 2.6c-5.6 0-10.1 3.65-10.1 8.15 0 4.03 3.58 7.4 8.42 8.04.33.07.78.22.89.5.1.26.07.66.03.92l-.14.86c-.04.26-.2 1 .87.55 1.08-.46 5.8-3.43 7.9-5.86 1.46-1.6 2.13-3.22 2.13-5.01 0-4.5-4.5-8.15-10-8.15Z"
      />
      <text
        x="12"
        y="12.9"
        textAnchor="middle"
        fontSize="5.4"
        fontWeight="800"
        fontFamily="Arial, Helvetica, sans-serif"
        letterSpacing="-0.1"
        fill={textColor}
      >
        LINE
      </text>
    </svg>
  );
}
