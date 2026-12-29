import { useEffect } from 'react';
import { StudioWorkspace } from '../../studio/StudioWorkspace';
import { useAppState } from '../../state/AppState';

export default function PracticeScreen() {
  const { moduleId, setPracticeMode } = useAppState();
  useEffect(() => {
    setPracticeMode(true);
    return () => setPracticeMode(false);
  }, [setPracticeMode]);
  return <StudioWorkspace moduleId={moduleId} />;
}
