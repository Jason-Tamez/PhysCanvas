import { StudioWorkspace } from '../../studio/StudioWorkspace';
import { useAppState } from '../../state/AppState';
import { Screen } from '../../components/Screen';

export default function StudioScreen() {
  const { moduleId, theme } = useAppState();
  return (
    <Screen style={{ backgroundColor: theme.bg }}>
      <StudioWorkspace moduleId={moduleId} />
    </Screen>
  );
}
