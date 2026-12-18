import { useSafeAreaInsets } from 'react-native-safe-area-context';
import theme from '../config/theme';

// Keeps screen headers below the status bar / notch, where iOS does not deliver taps to the app.
const useHeaderPadding = () => {
  const insets = useSafeAreaInsets();
  return { paddingTop: Math.max(insets.top, theme.spacing.xl) };
};

export default useHeaderPadding;
