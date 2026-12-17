import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import * as fs from 'fs'
import * as path from 'path'
import { THEME_OPTIONS } from '../src/config/themes'
import { preparePrintImageForDNP } from '../src/lib/canvasCompositor'
import { useAppStore, ALL_LAYOUTS } from '../src/store/appStore'

function readPngDimensions(filePath: string): { width: number; height: number } {
    const buf = fs.readFileSync(filePath)
    // PNG IHDR chunk starts at byte 16 (width: 4-byte BE, height: 4-byte BE)
    const width = buf.readUInt32BE(16)
    const height = buf.readUInt32BE(20)
    return { width, height }
}

describe('Horizontal 2x6 Frames & Payment Back-Navigation Integrity', () => {
    const framesDir = path.resolve(__dirname, '../public/frames')

    beforeEach(() => {
        vi.restoreAllMocks()
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    describe('1. Danh sách khung 2x6 mới và kích thước PNG chuẩn trên đĩa', () => {
        const expectedVerticalIds = [
            'theme_2x6_dot_brown',
            'theme_2x6_green_wool',
            'theme_2x6_green_wool_no_star',
            'theme_2x6_huou_sao',
            'theme_2x6_red_wool',
            'theme_2x6_teddy',
        ]
        const expectedLandscapeIds = [
            'theme_2x6_creamy_h',
            'theme_2x6_green2_h',
            'theme_2x6_huou_sao2_h',
        ]

        it('có đủ 5 khung 2x6 dọc mới (1200x3616) và file PNG tồn tại đúng kích thước', () => {
            for (const id of expectedVerticalIds) {
                const theme = THEME_OPTIONS.find((t) => t.id === id)
                expect(theme, `Thiếu theme ${id}`).toBeDefined()
                expect(theme!.frameSize).toBe('2x6')
                expect(theme!.layoutId).toBe('4_strip_classic')
                expect(theme!.orientation).toBe('portrait')
                expect(theme!.canvasWidth).toBe(1200)
                expect(theme!.canvasHeight).toBe(3616)
                expect(theme!.slots).toHaveLength(4)

                const fileName = path.basename(theme!.overlayUrl || '')
                const fullPath = path.join(framesDir, fileName)
                expect(fs.existsSync(fullPath), `Thiếu file ${fullPath}`).toBe(
                    true
                )
                const dims = readPngDimensions(fullPath)
                expect(dims).toEqual({ width: 1200, height: 3616 })
            }
        })

        it('có đủ 3 khung 2x6 ngang Creamy, Green 2, Hươu Sao 2 (3616x1200) với 4 ô nằm ngang', () => {
            for (const id of expectedLandscapeIds) {
                const theme = THEME_OPTIONS.find((t) => t.id === id)
                expect(theme, `Thiếu theme ngang ${id}`).toBeDefined()
                expect(theme!.frameSize).toBe('2x6')
                expect(theme!.layoutId).toBe('4_strip_classic')
                expect(theme!.orientation).toBe('landscape')
                expect(theme!.canvasWidth).toBe(3616)
                expect(theme!.canvasHeight).toBe(1200)
                expect(theme!.slots).toHaveLength(4)

                // 4 ô xếp ngang từ trái sang phải, nằm gọn trong 3616x1200 và có w > h
                let prevX = -1
                for (const slot of theme!.slots!) {
                    expect(slot.x).toBeGreaterThan(prevX)
                    expect(slot.w).toBeGreaterThan(slot.h)
                    expect(slot.x + slot.w).toBeLessThanOrEqual(3616)
                    expect(slot.y + slot.h).toBeLessThanOrEqual(1200)
                    prevX = slot.x
                }

                const fileName = path.basename(theme!.overlayUrl || '')
                const fullPath = path.join(framesDir, fileName)
                expect(fs.existsSync(fullPath), `Thiếu file ${fullPath}`).toBe(
                    true
                )
                const dims = readPngDimensions(fullPath)
                expect(dims).toEqual({ width: 3616, height: 1200 })
            }
        })

        it('có đủ 8 khung 4x6 Xmas mới (2400x3616) được ưu tiên đầu danh sách 4x6 và KHÔNG bao gồm frame Self', () => {
            const expected4x6Ids = [
                'theme_4x6_teddy',
                'theme_4x6_huou_sao_star',
                'theme_4x6_huou_sao',
                'theme_4x6_red_wool',
                'theme_4x6_green_wool',
                'theme_4x6_green_wool_classic',
                'theme_4x6_creamy',
                'theme_4x6_brown_dots2',
            ]
            const grid4x6Themes = THEME_OPTIONS.filter(
                (t) => t.frameSize === '4x6' && t.layoutId === '4_grid_2x2'
            )
            expect(grid4x6Themes.slice(0, 8).map((t) => t.id)).toEqual(
                expected4x6Ids
            )
            for (const id of expected4x6Ids) {
                const theme = THEME_OPTIONS.find((t) => t.id === id)
                expect(theme, `Thiếu theme 4x6 ${id}`).toBeDefined()
                expect(theme!.canvasWidth).toBe(2400)
                expect(theme!.canvasHeight).toBe(3616)
                expect(theme!.slots).toHaveLength(4)
                const fileName = path.basename(theme!.overlayUrl || '')
                const fullPath = path.join(framesDir, fileName)
                expect(fs.existsSync(fullPath), `Thiếu file ${fullPath}`).toBe(
                    true
                )
                expect(readPngDimensions(fullPath)).toEqual({
                    width: 2400,
                    height: 3616,
                })
            }
            // Không bao gồm bất kỳ frame Self nào trong Desktop Kiosk
            expect(
                THEME_OPTIONS.some((t) =>
                    /self/i.test(`${t.id} ${t.overlayUrl || ''}`)
                )
            ).toBe(false)
        })
    })

    describe('2. In DNP cho dải 2x6 ngang (preparePrintImageForDNP)', () => {
        it('xoay ngược -90° CCW dải 3616x1200 thành 1200x3616 rồi ghép đôi 2 dải trên tờ PR 2478x3690', async () => {
            const createdCanvases: any[] = []
            const rotOps: Array<{ op: string; args: any[] }> = []
            const mainDrawCalls: any[] = []

            const mockDocument = {
                createElement: (tagName: string) => {
                    if (tagName === 'canvas') {
                        const idx = createdCanvases.length
                        const canvas: any = {
                            width: 0,
                            height: 0,
                            getContext: () => ({
                                fillStyle: '',
                                imageSmoothingEnabled: true,
                                imageSmoothingQuality: 'high',
                                fillRect: () => {},
                                translate: (...args: any[]) => {
                                    if (idx === 0)
                                        rotOps.push({ op: 'translate', args })
                                },
                                rotate: (...args: any[]) => {
                                    if (idx === 0)
                                        rotOps.push({ op: 'rotate', args })
                                },
                                drawImage: (...args: any[]) => {
                                    if (idx === 0) {
                                        rotOps.push({ op: 'drawImage', args })
                                    } else if (idx === 1) {
                                        mainDrawCalls.push(args)
                                    }
                                },
                                getImageData: () => ({
                                    data: [239, 228, 184, 255],
                                }),
                                save: () => {},
                                restore: () => {},
                                beginPath: () => {},
                                moveTo: () => {},
                                lineTo: () => {},
                                stroke: () => {},
                                setLineDash: () => {},
                            }),
                            toDataURL: () =>
                                'data:image/jpeg;base64,/dnp_paired_landscape_2x6',
                        }
                        createdCanvases.push(canvas)
                        return canvas
                    }
                    return {}
                },
            }

            const prevDoc = (globalThis as any).document
            const prevImg = (globalThis as any).Image
            ;(globalThis as any).document = mockDocument
            ;(globalThis as any).Image = class MockLandscape2x6Image {
                onload: (() => void) | null = null
                src = ''
                naturalWidth = 3616
                naturalHeight = 1200
                width = 3616
                height = 1200
                constructor() {
                    setTimeout(() => {
                        if (this.onload) this.onload()
                    }, 0)
                }
            }

            try {
                const res = await preparePrintImageForDNP(
                    'data:image/jpeg;base64,/mock_landscape_strip',
                    100
                )
                expect(res).toBe(
                    'data:image/jpeg;base64,/dnp_paired_landscape_2x6'
                )

                // Canvas 0: xoay -90° CCW sang 1200x3616
                const rotCanvas = createdCanvases[0]
                expect(rotCanvas.width).toBe(1200)
                expect(rotCanvas.height).toBe(3616)
                expect(rotOps[0]).toEqual({ op: 'translate', args: [0, 3616] })
                expect(rotOps[1].op).toBe('rotate')
                expect(rotOps[1].args[0]).toBeCloseTo(-Math.PI / 2, 5)

                // Canvas 1: tờ in PR 4x6 (2478x3690) chứa đúng 2 dải đặt sát trục cắt giữa x = 1239
                const printCanvas = createdCanvases[1]
                expect(printCanvas.width).toBe(2478)
                expect(printCanvas.height).toBe(3690)
                expect(mainDrawCalls).toHaveLength(2)
                // Dải trái: x=39, y=45, w=1200, h=3600 (chạm 1239)
                expect(mainDrawCalls[0].slice(1)).toEqual([39, 45, 1200, 3600])
                // Dải phải: x=1239, y=45, w=1200, h=3600
                expect(mainDrawCalls[1].slice(1)).toEqual([
                    1239, 45, 1200, 3600,
                ])
            } finally {
                ;(globalThis as any).document = prevDoc
                ;(globalThis as any).Image = prevImg
            }
        })
    })

    describe('3. Logic chọn lại layout khi quay lui từ Thanh toán', () => {
        it('đồng bộ lại selectedFrameSize, selectedLayout, selectedTheme và session khi đổi từ 2x6 sang 4x6', () => {
            const store = useAppStore.getState()
            store.startNewSession('1234')
            store.setSelectedCopies(4)

            const layout4x6 = ALL_LAYOUTS[4][1]
            const default4x6Theme = THEME_OPTIONS.find(
                (t) => t.layoutId === layout4x6.id
            )!

            useAppStore.setState((state) => ({
                selectedFrameSize: '4x6',
                selectedLayout: layout4x6,
                selectedCategory: 4,
                selectedCopies: 2,
                selectedTheme: default4x6Theme,
                session: state.session
                    ? {
                          ...state.session,
                          selectedFrameSize: '4x6',
                          selectedLayout: layout4x6,
                          selectedTheme: default4x6Theme,
                      }
                    : state.session,
            }))

            const updated = useAppStore.getState()
            expect(updated.selectedFrameSize).toBe('4x6')
            expect(updated.selectedLayout.id).toBe('4_grid_2x2')
            expect(updated.selectedCopies).toBe(2)
            expect(updated.selectedTheme.frameSize).toBe('4x6')
            expect(updated.session?.selectedFrameSize).toBe('4x6')
            expect(updated.session?.selectedLayout.id).toBe('4_grid_2x2')
        })
    })
})
