import { describe, expect, it } from 'vitest'
import { existsSync, statSync } from 'node:fs'
import path from 'node:path'
import type { CapturedPhoto } from '../src/store/slices/sessionSlice'
import {
    buildPhotoUrlCandidates,
    fromFileUrl,
    getBackupSlotFileName,
    getBackupSlotPublicPath,
    isResolvablePhotoSource,
    planMissingSlotsWithBackup,
    resolveBackupFrameVariant,
    toFileUrl,
} from '../src/lib/photoboothSlotIntegrity'
import { ALL_LAYOUTS } from '../src/config/layouts'
import { THEME_OPTIONS } from '../src/config/themes'

function makePhoto(slotNum: number, overrides: Partial<CapturedPhoto> = {}): CapturedPhoto {
    const raw = `F:\\Fotolism_image\\sessions\\s1\\raw\\fotolism_shot_${slotNum}_100${slotNum}.jpg`
    const enh = `file:///F:/Fotolism_image/sessions/s1/final/fotolism_enhanced_${slotNum}_100${slotNum}.jpg`
    return {
        id: `photo_100${slotNum}_${slotNum}`,
        rawPath: raw,
        enhancedPath: enh,
        compositedPath: enh,
        enhanceStatus: 'processed',
        timestamp: 1000 + slotNum,
        ...overrides,
    }
}

describe('photobooth slot integrity & branded backup images', () => {
    it('bundles 4 non-empty backup images for 2x6_4, 4x6_4, 4x6_6 and 4x6_9 in public/backup-slots', () => {
        const variants = ['2x6_4', '4x6_4', '4x6_6', '4x6_9'] as const
        for (const variant of variants) {
            const assetFile = path.resolve(__dirname, '..', 'public', 'backup-slots', getBackupSlotFileName(variant))
            expect(existsSync(assetFile)).toBe(true)
            expect(statSync(assetFile).size).toBeGreaterThan(1000)
        }
        expect(resolveBackupFrameVariant('2x6', 4)).toBe('2x6_4')
        expect(resolveBackupFrameVariant('4x6', 4)).toBe('4x6_4')
        expect(resolveBackupFrameVariant('4x6', 6)).toBe('4x6_6')
        expect(resolveBackupFrameVariant('4x6', 9)).toBe('4x6_9')
        expect(getBackupSlotPublicPath('2x6_4')).toBe('./backup-slots/backup_2x6_4.jpg')
        expect(getBackupSlotPublicPath('4x6_6')).toBe('./backup-slots/backup_4x6_6.jpg')
    })

    it('normalizes file paths to file:/// and preserves static backup paths', () => {
        expect(toFileUrl('F:\\Fotolism_image\\sessions\\s1\\raw\\shot_2.jpg')).toBe(
            'file:///F:/Fotolism_image/sessions/s1/raw/shot_2.jpg'
        )
        expect(toFileUrl('file://F:/Fotolism_image/a.jpg')).toBe('file:///F:/Fotolism_image/a.jpg')
        expect(toFileUrl('./backup-slots/backup_4x6_4.jpg')).toBe('./backup-slots/backup_4x6_4.jpg')
        expect(fromFileUrl('file:///F:/Fotolism_image/a.jpg')).toBe('F:/Fotolism_image/a.jpg')
        expect(fromFileUrl('./backup-slots/backup_4x6_4.jpg')).toBe('')
        expect(fromFileUrl('data:image/jpeg;base64,abc')).toBe('')
        expect(isResolvablePhotoSource('photo_1234_2.jpg')).toBe(false)
        expect(isResolvablePhotoSource('./backup-slots/backup_4x6_4.jpg')).toBe(true)
        expect(isResolvablePhotoSource('F:\\Fotolism_image\\a.jpg')).toBe(true)
    })

    it('builds deduplicated fallback chain composited -> enhanced -> raw', () => {
        const candidates = buildPhotoUrlCandidates({
            compositedPath: 'file:///F:/Fotolism_image/final/2.jpg',
            enhancedPath: 'file://F:/Fotolism_image/final/2.jpg',
            rawPath: 'F:\\Fotolism_image\\raw\\2.jpg',
        })
        expect(candidates).toEqual([
            'file:///F:/Fotolism_image/final/2.jpg',
            'file:///F:/Fotolism_image/raw/2.jpg',
        ])
    })

    it('preserves captured slot positions and fills missing slots with 4x6_4 backup logo', () => {
        const p1 = makePhoto(1)
        const p3 = makePhoto(3)
        const { variant, filledSlots, backupPlans } = planMissingSlotsWithBackup(
            [p1, null, p3, null],
            '4x6',
            4,
            9999
        )
        expect(variant).toBe('4x6_4')
        expect(filledSlots).toHaveLength(4)
        expect(filledSlots[0]?.id).toBe(p1.id)
        expect(filledSlots[2]?.id).toBe(p3.id)
        expect(filledSlots[1]?.isBackup).toBe(true)
        expect(filledSlots[3]?.isBackup).toBe(true)
        expect(filledSlots[1]?.enhancedPath).toBe('./backup-slots/backup_4x6_4.jpg')
        expect(backupPlans.map((p) => p.slotIndex)).toEqual([1, 3])
    })

    it('uses 2x6_4 and 4x6_9 backup logos when slots are empty (including 0-photo case)', () => {
        const res2x6 = planMissingSlotsWithBackup([null, makePhoto(2), null, null], '2x6', 4, 111)
        expect(res2x6.variant).toBe('2x6_4')
        expect(res2x6.filledSlots[1]?.isBackup).toBeUndefined()
        expect(res2x6.filledSlots[0]?.enhancedPath).toBe('./backup-slots/backup_2x6_4.jpg')

        const res9 = planMissingSlotsWithBackup([], '4x6', 9, 222)
        expect(res9.variant).toBe('4x6_9')
        expect(res9.filledSlots).toHaveLength(9)
        expect(res9.backupPlans).toHaveLength(9)
        expect(res9.filledSlots[8]?.enhancedPath).toBe('./backup-slots/backup_4x6_9.jpg')

        const res6 = planMissingSlotsWithBackup([makePhoto(1), null, makePhoto(3), null, null, null], '4x6', 6, 333)
        expect(res6.variant).toBe('4x6_6')
        expect(res6.filledSlots).toHaveLength(6)
        expect(res6.backupPlans.map((p) => p.slotIndex)).toEqual([1, 3, 4, 5])
        expect(res6.filledSlots[5]?.enhancedPath).toBe('./backup-slots/backup_4x6_6.jpg')
    })

    it('enables 6_grid_2x3 layout and bundles all 13 4x6 (6 photos) frames with 102..106 ordered last', () => {
        const layout6 = ALL_LAYOUTS[6].find((l) => l.id === '6_grid_2x3')
        expect(layout6).toBeDefined()
        expect(layout6?.disabled).toBe(false)
        expect(layout6?.photosCount).toBe(6)
        expect(layout6?.cols).toBe(2)
        expect(layout6?.rows).toBe(3)

        const themes6 = THEME_OPTIONS.filter((t) => t.layoutId === '6_grid_2x3' && t.frameSize === '4x6')
        expect(themes6).toHaveLength(13)
        expect(themes6.slice(-5).map((t) => t.id)).toEqual([
            'theme_4x6_6_creme',
            'theme_4x6_6_blue_star',
            'theme_4x6_6_brown_ren',
            'theme_4x6_6_star_jeans',
            'theme_4x6_6_black_film',
        ])
        for (const theme of themes6) {
            expect(theme.slots).toHaveLength(6)
            expect(theme.overlayUrl).toBeTruthy()
            const rel = (theme.overlayUrl || '').replace(/^\.\//, '')
            const fullPath = path.resolve(__dirname, '..', 'public', rel)
            expect(existsSync(fullPath)).toBe(true)
            expect(statSync(fullPath).size).toBeGreaterThan(1000)
        }

        const iconSvg = path.resolve(__dirname, '..', 'public', 'reference-ui', 'l_group13.svg')
        expect(existsSync(iconSvg)).toBe(true)
    })
})
