interface InteractionPromptProps {
  visible: boolean;
  label?: string;
}

export function InteractionPrompt({
  visible,
  label = 'INTERACT',
}: InteractionPromptProps) {
  return (
    <div
      className={`interaction-prompt ${visible ? 'is-visible' : ''}`}
      aria-hidden={!visible}
    >
      <kbd>E</kbd>
      {label}
    </div>
  );
}
