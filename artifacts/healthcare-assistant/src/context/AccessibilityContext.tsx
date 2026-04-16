import React, { createContext, useContext, useState, useEffect } from "react";

type AccessibilityContextType = {
  accessibilityMode: boolean;
  toggleAccessibilityMode: () => void;
};

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accessibilityMode, setAccessibilityMode] = useState(() => {
    return localStorage.getItem("accessibility-mode") === "true";
  });

  useEffect(() => {
    localStorage.setItem("accessibility-mode", String(accessibilityMode));
    if (accessibilityMode) {
      document.documentElement.classList.add("accessibility-mode");
    } else {
      document.documentElement.classList.remove("accessibility-mode");
    }
  }, [accessibilityMode]);

  const toggleAccessibilityMode = () => setAccessibilityMode(prev => !prev);

  return (
    <AccessibilityContext.Provider value={{ accessibilityMode, toggleAccessibilityMode }}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) throw new Error("useAccessibility must be used within AccessibilityProvider");
  return context;
};
