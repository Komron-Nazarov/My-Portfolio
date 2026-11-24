import Image from "next/image";
import type { Project } from "../types/project";

export function isRasterDataUrl(value: string) {
  return value.length <= 4194350 && /^data:image\/(?:jpeg|png|webp|avif|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
}

export default function ProjectCover({ project, category, sizes }: { project: Pick<Project, "image" | "title">; category: string; sizes: string }) {
  const remote = /^https:\/\//.test(project.image);
  const upload = isRasterDataUrl(project.image);
  const local = project.image.startsWith("/") && !project.image.startsWith("//");
  return (
    <div className="project-cover" aria-hidden="true">
      {local || remote || upload ? (
        <Image src={project.image} alt="" fill sizes={sizes} unoptimized={remote || upload} referrerPolicy="no-referrer" />
      ) : (
        <div className="project-cover-type">
          <span>{category}</span>
          <strong>{project.title}</strong>
        </div>
      )}
    </div>
  );
}
