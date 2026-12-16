import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { COLOR_FILTERS } from '../src/config/filters'
import {
    isCustomColorFilter,
    renderFilteredShotDataUrl,
} from '../src/lib/retroFilter'

describe('Photobooth Per-Shot Filter Pipeline (Natural / B&W / Vintage)', () => {
    const prevDoc = (globalThis as any).document
    const prevImg = (globalThis as any).Image

    beforeEach(() => {
        vi.restoreAllMocks()
    })

    afterEach(() => {
        ;(globalThis as any).document = prevDoc
        ;(globalThis as any).Image = prevImg
    })

    it('isCustomColorFilter chỉ kích hoạt cho B&W và Vintage, bỏ qua Natural', () => {
        const natural = COLOR_FILTERS.find((f) => f.id === 'normal')!
        const bw = COLOR_FILTERS.find((f) => f.id === 'vintage_noir')!
        const vintage = COLOR_FILTERS.find((f) => f.id === 'retro_90s')!

        expect(isCustomColorFilter(natural)).toBe(false)
        expect(isCustomColorFilter({ id: 'natural', cssFilter: 'none' })).toBe(
            false
        )
        expect(isCustomColorFilter(null)).toBe(false)
        expect(isCustomColorFilter(bw)).toBe(true)
        expect(isCustomColorFilter(vintage)).toBe(true)
    })

    it('renderFilteredShotDataUrl bỏ qua ngay (trả về null, không tạo canvas) khi chọn Natural', async () => {
        const createElementSpy = vi.fn()
        ;(globalThis as any).document = { createElement: createElementSpy }

        const natural = COLOR_FILTERS.find((f) => f.id === 'normal')!
        const out = await renderFilteredShotDataUrl(
            'data:image/jpeg;base64,/mock_shot',
            natural
        )

        expect(out).toBeNull()
        expect(createElementSpy).not.toHaveBeenCalled()
    })

    it('renderFilteredShotDataUrl giới hạn cạnh dài <= 3600px, áp B&W, fallback ứng viên và giải phóng canvas sau khi xuất', async () => {
        const createdCanvases: any[] = []
        const recordedDims: Array<{ w: number; h: number }> = []
        const filtersUsed: string[] = []

        ;(globalThis as any).document = {
            createElement: (tag: string) => {
                if (tag !== 'canvas') return {}
                const canvas: any = {
                    width: 0,
                    height: 0,
                    getContext: (kind: string) => {
                        if (kind === 'webgl2') return null
                        return {
                            filter: 'none',
                            imageSmoothingEnabled: true,
                            imageSmoothingQuality: 'high',
                            globalCompositeOperation: 'source-over',
                            fillStyle: '',
                            canvas,
                            drawImage: () => {
                                recordedDims.push({
                                    w: canvas.width,
                                    h: canvas.height,
                                })
                                filtersUsed.push(String(canvas._lastFilter ?? ''))
                            },
                            getImageData: (_x: number, _y: number, w: number, h: number) => ({
                                data: new Uint8ClampedArray(w * h * 4).fill(128),
                            }),
                            putImageData: () => {},
                            createRadialGradient: () => ({ addColorStop: () => {} }),
                            fillRect: () => {},
                            save: () => {},
                            restore: () => {},
                        }
                    },
                    toDataURL: () => 'data:image/jpeg;base64,/filtered_bw_jpeg',
                }
                const origGetContext = canvas.getContext
                canvas.getContext = (kind: string) => {
                    const ctx = origGetContext(kind)
                    if (ctx && kind === '2d') {
                        return new Proxy(ctx, {
                            set(target, prop, value) {
                                if (prop === 'filter') canvas._lastFilter = value
                                ;(target as any)[prop] = value
                                return true
                            },
                        })
                    }
                    return ctx
                }
                createdCanvases.push(canvas)
                return canvas
            },
        }

        ;(globalThis as any).Image = class MockCanon24MpImage {
            onload: (() => void) | null = null
            onerror: ((e?: any) => void) | null = null
            width = 6000
            height = 4000
            private _src = ''
            set src(val: string) {
                this._src = val
                setTimeout(() => {
                    if (val.includes('broken_enhanced')) {
                        this.onerror?.(new Error('load failed'))
                    } else {
                        this.onload?.()
                    }
                }, 0)
            }
            get src() {
                return this._src
            }
        }

        const bw = COLOR_FILTERS.find((f) => f.id === 'vintage_noir')!
        const res = await renderFilteredShotDataUrl(
            ['file:///broken_enhanced.jpg', 'file:///valid_raw.jpg'],
            bw
        )

        expect(res).toBe('data:image/jpeg;base64,/filtered_bw_jpeg')
        // 6000x4000 phải được giới hạn về 3600x2400 để an toàn RAM & GPU
        expect(recordedDims[0]).toEqual({ w: 3600, h: 2400 })
        expect(filtersUsed[0]).toBe(bw.cssFilter)
        // Canvas phải được giải phóng bộ nhớ (width=0, height=0) trong finally
        expect(createdCanvases[0].width).toBe(0)
        expect(createdCanvases[0].height).toBe(0)
    })
})
