import { createContext, useState, ReactNode } from "react";

interface AppContextType {
  highContrast: boolean;
  toggleContrast: () => void;
}

export const AppContext = createContext<AppContextType>({
  highContrast: false,
  toggleContrast: () => {}
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [highContrast, setHighContrast] = useState(false);

  const toggleContrast = () => {
    setHighContrast(!highContrast);
  };

  return (
    <AppContext.Provider value={{ highContrast, toggleContrast }}>
      {children}
    </AppContext.Provider>
  );
}
