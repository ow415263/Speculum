import React, {
  createContext, useContext, useState,
  useCallback, useRef, useEffect,
} from 'react';
import { Event, GBCProject } from '../data/mock';
import { XP_ACTIONS, XPAction, getTierForXP, TIERS } from '../utils/xpSystem';

export interface BasketItem {
  event: Event;
  checked: boolean;
}

export interface XPEvent {
  id: string;
  action: XPAction;
  amount: number;
  label: string;
  projectId?: string;
  timestamp: number;
}

interface AppContextType {
  // ── City mode ────────────────────────────────────────────────────────────
  basket: BasketItem[];
  addToBasket: (event: Event) => void;
  removeFromBasket: (eventId: string) => void;
  toggleBasketCheck: (eventId: string) => void;
  isInBasket: (eventId: string) => boolean;
  basketOpen: boolean;
  setBasketOpen: (open: boolean) => void;

  // ── Social ────────────────────────────────────────────────────────────────
  nfcModalOpen: boolean;
  setNfcModalOpen: (open: boolean) => void;
  addFriendsOpen: boolean;
  setAddFriendsOpen: (open: boolean) => void;

  // ── Navigation ─────────────────────────────────────────────────────────
  mapExpanded: boolean;
  setMapExpanded: (expanded: boolean) => void;
  activeNav: number;
  setActiveNav: (index: number) => void;
  tappedIn: boolean;
  setTappedIn: (on: boolean) => void;

  // ── Show mode — program selection ─────────────────────────────────────
  selectedPrograms: string[];
  toggleProgram: (programId: string) => void;
  isProgram: (programId: string) => boolean;
  clearPrograms: () => void;

  // ── Show mode — XP system ─────────────────────────────────────────────
  xp: number;
  tier: string;
  tierColor: string;
  xpHistory: XPEvent[];
  pendingXPToast: XPEvent | null;
  clearPendingXPToast: () => void;
  awardXP: (action: XPAction, label?: string, projectId?: string) => void;

  // ── Show mode — project tracking ──────────────────────────────────────
  visitedProjects: string[];
  ratedProjects: Record<string, number>;
  capturedPhotos: Record<string, string>; // projectId → data URL
  markVisited: (projectId: string) => void;
  rateProject: (projectId: string, stars: number) => void;
  savePhoto: (projectId: string, dataUrl: string) => void;
  isVisited: (projectId: string) => boolean;
  getRating: (projectId: string) => number;

  // ── Show mode — QR / proximity ───────────────────────────────────────
  nearbyProject: GBCProject | null;
  setNearbyProject: (project: GBCProject | null) => void;

  // ── Misc ─────────────────────────────────────────────────────────────────
  pendingFriends: number;
  setPendingFriends: (n: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  // ── City mode ─────────────────────────────────────────────────────────────
  const [basket, setBasket] = useState<BasketItem[]>([]);
  const [basketOpen, setBasketOpen] = useState(false);

  const addToBasket = useCallback((event: Event) => {
    setBasket((prev) => {
      if (prev.find((i) => i.event.id === event.id)) return prev;
      return [...prev, { event, checked: false }];
    });
  }, []);

  const removeFromBasket = useCallback((eventId: string) => {
    setBasket((prev) => prev.filter((i) => i.event.id !== eventId));
  }, []);

  const toggleBasketCheck = useCallback((eventId: string) => {
    setBasket((prev) =>
      prev.map((i) => i.event.id === eventId ? { ...i, checked: !i.checked } : i)
    );
  }, []);

  const isInBasket = useCallback(
    (eventId: string) => basket.some((i) => i.event.id === eventId),
    [basket]
  );

  // ── Social ────────────────────────────────────────────────────────────────
  const [nfcModalOpen, setNfcModalOpen] = useState(false);
  const [addFriendsOpen, setAddFriendsOpen] = useState(false);
  const [pendingFriends, setPendingFriends] = useState(0);

  // ── Navigation ────────────────────────────────────────────────────────────
  const [mapExpanded, setMapExpanded] = useState(false);
  const [activeNav, setActiveNav] = useState(2);
  const [tappedIn, setTappedIn] = useState(false);

  // ── Show mode — programs ─────────────────────────────────────────────────
  const [selectedPrograms, setSelectedPrograms] = useState<string[]>([]);

  const toggleProgram = useCallback((programId: string) => {
    setSelectedPrograms((prev) =>
      prev.includes(programId)
        ? prev.filter((p) => p !== programId)
        : [...prev, programId]
    );
    try { navigator.vibrate?.(8); } catch (_) { }
  }, []);

  const isProgram = useCallback(
    (programId: string) => selectedPrograms.includes(programId),
    [selectedPrograms]
  );

  const clearPrograms = useCallback(() => setSelectedPrograms([]), []);

  // ── Show mode — XP system ─────────────────────────────────────────────────
  const [xp, setXP] = useState(0);
  const [xpHistory, setXPHistory] = useState<XPEvent[]>([]);
  const [pendingXPToast, setPendingXPToast] = useState<XPEvent | null>(null);
  const xpIdRef = useRef(0);

  const tier = getTierForXP(xp).name;
  const tierColor = getTierForXP(xp).color;

  const awardXP = useCallback(
    (action: XPAction, label?: string, projectId?: string) => {
      const amount = XP_ACTIONS[action];
      const entry: XPEvent = {
        id: String(++xpIdRef.current),
        action,
        amount,
        label: label ?? action.replace(/_/g, ' ').toLowerCase(),
        projectId,
        timestamp: Date.now(),
      };
      setXP((prev) => prev + amount);
      setXPHistory((prev) => [entry, ...prev].slice(0, 20));
      setPendingXPToast(entry);
      try { navigator.vibrate?.([10, 5, 20]); } catch (_) { }
    },
    []
  );

  const clearPendingXPToast = useCallback(() => setPendingXPToast(null), []);

  // Tier-up detection
  const prevTierRef = useRef(tier);
  useEffect(() => {
    if (prevTierRef.current !== tier) {
      prevTierRef.current = tier;
      // Could trigger confetti here — consumers listen to tier changes
    }
  }, [tier]);

  // ── Show mode — project tracking ──────────────────────────────────────────
  const [visitedProjects, setVisitedProjects] = useState<string[]>([]);
  const [ratedProjects, setRatedProjects] = useState<Record<string, number>>({});
  const [capturedPhotos, setCapturedPhotos] = useState<Record<string, string>>({});

  const markVisited = useCallback((projectId: string) => {
    setVisitedProjects((prev) =>
      prev.includes(projectId) ? prev : [...prev, projectId]
    );
  }, []);

  const rateProject = useCallback((projectId: string, stars: number) => {
    setRatedProjects((prev) => ({ ...prev, [projectId]: stars }));
  }, []);

  const savePhoto = useCallback((projectId: string, dataUrl: string) => {
    setCapturedPhotos((prev) => ({ ...prev, [projectId]: dataUrl }));
  }, []);

  const isVisited = useCallback(
    (projectId: string) => visitedProjects.includes(projectId),
    [visitedProjects]
  );

  const getRating = useCallback(
    (projectId: string) => ratedProjects[projectId] ?? 0,
    [ratedProjects]
  );

  // ── Show mode — proximity ─────────────────────────────────────────────────
  const [nearbyProject, setNearbyProject] = useState<GBCProject | null>(null);

  return (
    <AppContext.Provider
      value={{
        basket, addToBasket, removeFromBasket, toggleBasketCheck, isInBasket,
        basketOpen, setBasketOpen,
        nfcModalOpen, setNfcModalOpen,
        addFriendsOpen, setAddFriendsOpen,
        mapExpanded, setMapExpanded,
        activeNav, setActiveNav,
        tappedIn, setTappedIn,
        selectedPrograms, toggleProgram, isProgram, clearPrograms,
        xp, tier, tierColor, xpHistory,
        pendingXPToast, clearPendingXPToast, awardXP,
        visitedProjects, ratedProjects, capturedPhotos,
        markVisited, rateProject, savePhoto, isVisited, getRating,
        nearbyProject, setNearbyProject,
        pendingFriends, setPendingFriends,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}