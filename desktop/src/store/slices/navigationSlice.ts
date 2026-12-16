import type { StateCreator } from 'zustand'

export type AppScreen =
    | 'welcome'
    | 'activate'
    | 'idle'
    | 'select-layout'
    | 'confirm'
    | 'payment'
    | 'capture-guide'
    | 'capture'
    | 'select-theme'
    | 'processing'
    | 'review'
    | 'admin'
    | 'selfbooth-setup'
    | 'selfbooth-select'

export type BoothMode = 'attended' | 'unattended'
export type CaptureMode = 'photobooth' | 'selfbooth'

export interface NavigationSlice {
    screen: AppScreen
    setScreen: (screen: AppScreen) => void
    adminPreAuthenticated: boolean
    adminReturnScreen: AppScreen | null
    openAdminSettings: (options?: {
        preAuthenticated?: boolean
        returnScreen?: AppScreen | null
    }) => void
    clearAdminAuthHandoff: () => void
    isKioskLocked: boolean
    setIsKioskLocked: (locked: boolean) => void
    boothMode: BoothMode
    setBoothMode: (mode: BoothMode) => void
}

export const createNavigationSlice: StateCreator<
    any,
    [],
    [],
    NavigationSlice
> = (set) => ({
    screen: 'welcome',
    setScreen: (screen) =>
        set((state: NavigationSlice) => ({
            screen,
            adminPreAuthenticated:
                screen === 'admin' ? state.adminPreAuthenticated : false,
            adminReturnScreen:
                screen === 'admin' ? state.adminReturnScreen : null,
        })),
    adminPreAuthenticated: false,
    adminReturnScreen: null,
    openAdminSettings: (options) =>
        set({
            screen: 'admin',
            adminPreAuthenticated: Boolean(options?.preAuthenticated),
            adminReturnScreen: options?.returnScreen ?? null,
        }),
    clearAdminAuthHandoff: () => set({ adminPreAuthenticated: false }),
    isKioskLocked: false,
    setIsKioskLocked: (isKioskLocked) => set({ isKioskLocked }),
    boothMode: 'unattended',
    setBoothMode: (boothMode) => set({ boothMode }),
})
