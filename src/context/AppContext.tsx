"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type UserRole = "tech" | "engineer" | "manager";

export interface AlertItem {
  id: string;
  timestamp: string;
  severity: "high" | "medium" | "low";
  title: string;
  description: string;
  assetTag: string;
  agent: string;
}

export interface ValidationItem {
  id: string;
  entityName: string;
  sourceSystem: string;
  extractedTag: string;
  confidence: number;
  docSource: string;
  page: number;
  bbox: string;
}

interface AppContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  systemHealth: "nominal" | "degraded" | "critical";
  setSystemHealth: (health: "nominal" | "degraded" | "critical") => void;
  modelImprovements: number;
  incrementModelImprovements: () => void;
  validationQueue: ValidationItem[];
  resolveValidationItem: (id: string, correctedTag: string) => void;
  alerts: AlertItem[];
  addAlert: (alert: AlertItem) => void;
  globalSearch: string;
  setGlobalSearch: (search: string) => void;
  triggerSearchAnimation: boolean;
  setTriggerSearchAnimation: (trigger: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole>("engineer");
  const [systemHealth, setSystemHealth] = useState<"nominal" | "degraded" | "critical">("nominal");
  const [modelImprovements, setModelImprovements] = useState<number>(142);
  const [globalSearch, setGlobalSearch] = useState<string>("");
  const [triggerSearchAnimation, setTriggerSearchAnimation] = useState<boolean>(false);

  // Pre-populate the validation queue
  const [validationQueue, setValidationQueue] = useState<ValidationItem[]>([
    {
      id: "val-1",
      entityName: "feedwater pump near the east wall",
      sourceSystem: "SOP-PMP-START",
      extractedTag: "PMP-101",
      confidence: 0.68,
      docSource: "SOP-PMP-START.md",
      page: 1,
      bbox: "[120, 45, 240, 90]",
    },
    {
      id: "val-2",
      entityName: "Functional Location 1000-PMP-A101",
      sourceSystem: "SAP Work Order WO-2026-9882",
      extractedTag: "PMP-101",
      confidence: 0.72,
      docSource: "WO-2026-9882.json",
      page: 1,
      bbox: "[20, 200, 300, 230]",
    },
    {
      id: "val-3",
      entityName: "Pump #1, Building 3",
      sourceSystem: "Inspection Report INS-2026-04",
      extractedTag: "PMP-101",
      confidence: 0.55,
      docSource: "INS-2026-04.md",
      page: 2,
      bbox: "[450, 80, 520, 140]",
    },
  ]);

  // Pre-populate system alerts from Lessons-Learned & compliance
  const [alerts, setAlerts] = useState<AlertItem[]>([
    {
      id: "alert-1",
      timestamp: "10 mins ago",
      severity: "high",
      title: "Recurrence Signature Detected",
      description: "Vibration anomalies on Functional Location 1000-PMP-A101 match 2019 rotor failure pattern #A-114.",
      assetTag: "PMP-101",
      agent: "Lessons Learned & Failure Intelligence",
    },
    {
      id: "alert-2",
      timestamp: "1 hour ago",
      severity: "medium",
      title: "Compliance Gap Flagged",
      description: "Isolation sequence in SOP-PMP-START deviates from OISD-STD-118 Section 4.2 requirements.",
      assetTag: "PMP-101",
      agent: "Quality & Compliance Intelligence",
    },
    {
      id: "alert-3",
      timestamp: "2 hours ago",
      severity: "low",
      title: "New Document Ingested",
      description: "Inspection report INS-2026-04 successfully parsed. 3 low-confidence entities queued.",
      assetTag: "PMP-101",
      agent: "Substrate Ingestion Layer",
    },
  ]);

  const incrementModelImprovements = () => {
    setModelImprovements((prev) => prev + 1);
  };

  const resolveValidationItem = (id: string, correctedTag: string) => {
    setValidationQueue((prev) => prev.filter((item) => item.id !== id));
    incrementModelImprovements();
  };

  const addAlert = (alert: AlertItem) => {
    setAlerts((prev) => [alert, ...prev]);
  };

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        systemHealth,
        setSystemHealth,
        modelImprovements,
        incrementModelImprovements,
        validationQueue,
        resolveValidationItem,
        alerts,
        addAlert,
        globalSearch,
        setGlobalSearch,
        triggerSearchAnimation,
        setTriggerSearchAnimation,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
