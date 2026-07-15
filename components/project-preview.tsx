import type { Project } from "@/content/projects";

type ProjectPreviewProps = {
  variant: Project["preview"]["variant"];
  caption: string;
};

export function ProjectPreview({ variant, caption }: ProjectPreviewProps) {
  return (
    <div className={`preview preview--${variant}`} aria-label={caption}>
      <div className="preview__top">
        <span />
        <span />
        <span />
      </div>
      <div className="preview__stage">
        {variant === "orchestration" && <OrchestrationPreview />}
        {variant === "command" && <CommandPreview />}
        {variant === "ai" && <AiPreview />}
        {variant === "care" && <CarePreview />}
      </div>
      <p>{caption}</p>
    </div>
  );
}

function OrchestrationPreview() {
  return (
    <>
      <div className="timeline-line" />
      <div className="preview-pill pill-a" />
      <div className="preview-pill pill-b" />
      <div className="preview-pill pill-c" />
      <div className="preview-panel panel-a" />
      <div className="preview-panel panel-b" />
    </>
  );
}

function CommandPreview() {
  return (
    <>
      <div className="monitor-grid">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="wave-line" />
      <div className="preview-panel panel-b" />
    </>
  );
}

function AiPreview() {
  return (
    <>
      <div className="node-map">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="prompt-strip" />
      <div className="preview-panel panel-a" />
    </>
  );
}

function CarePreview() {
  return (
    <>
      <div className="profile-circle" />
      <div className="care-lines">
        <span />
        <span />
        <span />
      </div>
      <div className="meal-grid">
        <span />
        <span />
        <span />
      </div>
    </>
  );
}
