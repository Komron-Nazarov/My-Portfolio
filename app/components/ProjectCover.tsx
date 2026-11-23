import Image from "next/image";
import type { Project } from "../types/project";

export default function ProjectCover({ project, category, sizes }: { project: Project; category: string; sizes: string }) {
  const remote = /^https:\/\//.test(project.image);
  const local = project.image.startsWith("/") && !project.image.startsWith("//");
  return (
    <div className="project-cover" aria-hidden="true">
      {local || remote ? (
        <Image src={project.image} alt="" fill sizes={sizes} unoptimized={remote} referrerPolicy="no-referrer" />
      ) : (
        <div className="project-cover-type">
          <span>{category}</span>
          <strong>{project.title}</strong>
        </div>
      )}
    </div>
  );
}
