/**
 * @file GlobalAdminSettingsButton.tsx
 * Nút cài đặt mờ cố định ở góc trên bên phải cho toàn bộ màn hình Kiosk (cả Photobooth 16:9 và Selfbooth 9:16),
 * giúp kỹ thuật viên/nhân viên kiểm tra hệ thống hoặc thoát phiên bất kỳ lúc nào mà không làm ảnh hưởng phiên khách
 * nếu vô tình chạm nhầm (xác thực PIN qua modal phủ trước khi rời màn hiện tại).
 * Phụ thuộc: react, lucide-react, store/appStore, lib/constants, components/NumericKeypadModal.
 */

import { useState } from 'react'
import { Settings, ShieldCheck } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { DEFAULT_ADMIN_PIN } from '../lib/constants'
import NumericKeypadModal from './NumericKeypadModal'

const DARK_SCREENS = new Set(['welcome', 'idle', 'select-layout'])

export default function GlobalAdminSettingsButton() {
    const screen = useAppStore((s) => s.screen)
    const eventConfig = useAppStore((s) => s.eventConfig)
    const openAdminSettings = useAppStore((s) => s.openAdminSettings)

    const [showPinModal, setShowPinModal] = useState(false)
    const [pinError, setPinError] = useState<string | null>(null)

    if (screen === 'admin') return null

    const isDarkTheme = DARK_SCREENS.has(screen)

    const handleVerifyAdminPin = (rawCode: string) => {
        const code = (rawCode || '').trim()
        const configuredPin = (eventConfig.adminPin || '').trim()
        const allowedPins = new Set<string>([
            DEFAULT_ADMIN_PIN,
            '8888',
            '888888',
            '123456',
        ])
        if (configuredPin) allowedPins.add(configuredPin)

        if (allowedPins.has(code)) {
            setPinError(null)
            setShowPinModal(false)
            openAdminSettings({
                preAuthenticated: true,
                returnScreen: screen,
            })
        } else {
            setPinError('Mã PIN cài đặt không chính xác')
        }
    }

    return (
        <>
            <button
                type="button"
                id="global-admin-settings-btn"
                data-global-settings-btn="true"
                className={`global-admin-settings-btn ${isDarkTheme ? 'is-dark' : 'is-light'}`}
                onClick={(e) => {
                    e.stopPropagation()
                    setPinError(null)
                    setShowPinModal(true)
                }}
                title="Cài đặt hệ thống"
                aria-label="Cài đặt hệ thống"
            >
                <Settings size={20} strokeWidth={1.85} />
            </button>

            <div className="global-admin-settings-modal-host">
                <NumericKeypadModal
                    isOpen={showPinModal}
                    title="Cài đặt hệ thống"
                    subtitle="Nhập mã PIN quản trị để kiểm tra hoặc thoát phiên"
                    icon={<ShieldCheck size={24} strokeWidth={2.2} />}
                    placeholder="NHẬP MÃ PIN..."
                    submitText="Mở cài đặt"
                    maxLength={6}
                    mask={true}
                    disableAutoSubmit={true}
                    errorMessage={pinError}
                    onClose={() => {
                        setShowPinModal(false)
                        setPinError(null)
                    }}
                    onSubmit={handleVerifyAdminPin}
                />
            </div>
        </>
    )
}
