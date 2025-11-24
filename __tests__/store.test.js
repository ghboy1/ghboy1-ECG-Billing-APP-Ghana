import { act } from 'react-dom/test-utils';
import { useAppStore } from '../src/store/useAppStore';

test('store initial state and setActiveTab works', () => {
  // Zustand stores expose getState/setState via the hook function
  const state = useAppStore.getState();
  expect(state).toHaveProperty('activeTab');
  const initial = state.activeTab;

  act(() => {
    useAppStore.getState().setActiveTab('readings');
  });

  expect(useAppStore.getState().activeTab).toBe('readings');

  // restore
  act(() => {
    useAppStore.getState().setActiveTab(initial);
  });
});
