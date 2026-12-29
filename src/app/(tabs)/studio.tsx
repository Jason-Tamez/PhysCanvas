import { StudioWorkspace } from '../../studio/StudioWorkspace';
import { useAppState } from '../../state/AppState';

export default function StudioScreen() {
  const { moduleId } = useAppState();
  return <StudioWorkspace moduleId={moduleId} />;
}
