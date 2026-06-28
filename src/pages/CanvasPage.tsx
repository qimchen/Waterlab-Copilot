import { useEffect } from "react";
import { useParams } from "react-router-dom";
import CanvasPage from "@/components/canvas/CanvasPage";
import { useProjectStore } from "@/stores/projectStore";

export default function CanvasRoutePage() {
  const { projectId } = useParams();
  const loadProject = useProjectStore((s) => s.loadProject);
  const reset = useProjectStore((s) => s.reset);
  const currentProject = useProjectStore((s) => s.currentProject);

  useEffect(() => {
    if (projectId && projectId !== "new") {
      // 编辑现有项目
      if (currentProject?.id !== projectId) {
        loadProject(projectId);
      }
    } else if (projectId === "new" || !projectId) {
      // 新建项目，重置画布
      if (currentProject?.id) {
        reset();
      }
    }
  }, [projectId, currentProject?.id, loadProject, reset]);

  return <CanvasPage />;
}
