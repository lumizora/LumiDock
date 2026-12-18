import type { WindowState } from "@shared/ipc";
import { useEffect, useState } from "react";

export function useWindowState(): WindowState {
  const [state, setState] = useState<WindowState>({ maximized: false, fullScreen: false });

  useEffect(() => {
    let acceptInitialState = true;
    const unsubscribe = window.commands.onWindowStateChange((nextState) => {
      acceptInitialState = false;
      setState(nextState);
    });

    void window.commands.windowGetState().then((initialState) => {
      if (acceptInitialState) setState(initialState);
    });

    return () => {
      acceptInitialState = false;
      unsubscribe();
    };
  }, []);

  return state;
}
