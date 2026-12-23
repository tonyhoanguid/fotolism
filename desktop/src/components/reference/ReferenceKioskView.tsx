import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Film, Maximize2, Timer, X } from 'lucide-react';
import { DEFAULT_ACCOUNT_NUMBER, DEFAULT_BANK_BIN } from '../../lib/constants';
import { generateVietQrSvgDataUrl } from '../../lib/vietqr';
import { BRAND_LOGO_SRC } from '../../lib/brandLogo';
import { BW_CSS_FILTER } from '../../config/bwFilter';
import './fonts.css';
import './reference.css';

const REFERENCE_ASSET_BASE = `${import.meta.env.BASE_URL}reference-ui/`;

export type ScreenId =
  | 'welcome'
  | 'select-layout'
  | 'confirm-info'
  | 'payment'
  | 'camera-booth'
  | 'frame-filter'
  | 'printing';

export interface LayoutOption {
  id: '2x6' | '4x6_4' | '4x6_6' | '4x6_9';
  title: string;
  confirmTitle: string;
  subtitle: string;
  photosPerSheet: number;
  sheetsIncluded: number;
  basePrice: number;
  extraPrice: number;
  extraStep: number;
  priceLabel: string;
  confirmPriceLabel: string;
  badgeText: string;
  svgAsset: string;
  confirmSvgAsset: string;
  starLeft: number;
}

export const DEFAULT_LAYOUT_OPTIONS: LayoutOption[] = [
  {
    id: '2x6',
    title: '4 ảnh 2x6',
    confirmTitle: 'Khổ 2x6 inch ',
    subtitle: '(Gói 2 dải in)',
    photosPerSheet: 4,
    sheetsIncluded: 2,
    basePrice: 70000,
    extraPrice: 30000,
    extraStep: 2,
    priceLabel: '70.000',
    confirmPriceLabel: '70.000đ/ 2 tấm',
    badgeText: '4 ảnh / dải dọc',
    svgAsset: `${REFERENCE_ASSET_BASE}l_group10.svg`,
    confirmSvgAsset: `${REFERENCE_ASSET_BASE}c_group10.svg`,
    starLeft: 315.7,
  },
  {
    id: '4x6_4',
    title: '4 ảnh 4x6',
    confirmTitle: 'Khổ 4x6 (4 ảnh)',
    subtitle: '(Gói 2 tấm in)',
    photosPerSheet: 4,
    sheetsIncluded: 2,
    basePrice: 90000,
    extraPrice: 30000,
    extraStep: 1,
    priceLabel: '90.000',
    confirmPriceLabel: '90.000đ/ 2 tấm',
    badgeText: '4 ảnh / lưới đôi',
    svgAsset: `${REFERENCE_ASSET_BASE}l_group11.svg`,
    confirmSvgAsset: `${REFERENCE_ASSET_BASE}l_group11.svg`,
    starLeft: 535.7,
  },
  {
    id: '4x6_6',
    title: '6 ảnh 4x6',
    confirmTitle: 'Khổ 4x6 (6 ảnh)',
    subtitle: '(Gói 2 tấm in)',
    photosPerSheet: 6,
    sheetsIncluded: 2,
    basePrice: 90000,
    extraPrice: 30000,
    extraStep: 1,
    priceLabel: '90.000',
    confirmPriceLabel: '90.000đ/ 2 tấm',
    badgeText: '6 ảnh / lưới dọc',
    svgAsset: `${REFERENCE_ASSET_BASE}l_group13.svg`,
    confirmSvgAsset: `${REFERENCE_ASSET_BASE}l_group13.svg`,
    starLeft: 895.7,
  },
  {
    id: '4x6_9',
    title: '9 ảnh 4x6',
    confirmTitle: 'Khổ 4x6 (9 ảnh)',
    subtitle: '(Gói 2 tấm in)',
    photosPerSheet: 9,
    sheetsIncluded: 2,
    basePrice: 90000,
    extraPrice: 30000,
    extraStep: 1,
    priceLabel: '90.000',
    confirmPriceLabel: '90.000đ/ 2 tấm',
    badgeText: '9 ảnh / lưới vuông',
    svgAsset: `${REFERENCE_ASSET_BASE}l_group12.svg`,
    confirmSvgAsset: `${REFERENCE_ASSET_BASE}l_group12.svg`,
    starLeft: 1255.7,
  },
];

export interface FrameOption {
  id: string;
  name: string;
  left: number;
  labelCenter: number;
  spriteStyle: React.CSSProperties;
  stripBg: string;
  stripBorder?: string;
  stripPattern?: string;
  logoFilter?: string;
}

export const FRAME_OPTIONS: FrameOption[] = [
  {
    id: 'black',
    name: 'Đen',
    left: 100,
    labelCenter: 142,
    spriteStyle: {
      height: '592.59%',
      left: '-1009.26%',
      top: '-216.3%',
      width: '2370.37%',
    },
    stripBg: '#121110',
    logoFilter: 'none',
  },
  {
    id: 'pastel-blue',
    name: 'Xanh pastel',
    left: 248,
    labelCenter: 290,
    spriteStyle: {
      height: '597.01%',
      left: '-1173.58%',
      top: '-218.66%',
      width: '2415.09%',
    },
    stripBg: '#d8eef8',
    stripPattern:
      'radial-gradient(circle, #79b8d9 2px, transparent 2.5px) 0 0 / 18px 18px',
    logoFilter: 'invert(1) sepia(1) saturate(3) hue-rotate(175deg) brightness(0.45)',
  },
  {
    id: 'brown-dots',
    name: 'Chấm nâu',
    left: 396,
    labelCenter: 438,
    spriteStyle: {
      height: '597.01%',
      left: '-1318.87%',
      top: '-218.66%',
      width: '2415.09%',
    },
    stripBg: '#fbf6ee',
    stripPattern:
      'radial-gradient(circle, #653125 2.2px, transparent 2.8px) 0 0 / 20px 20px',
    logoFilter: 'invert(0.8) sepia(1) saturate(4) hue-rotate(345deg) brightness(0.35)',
  },
  {
    id: 'vintage',
    name: 'Vintage',
    left: 544,
    labelCenter: 586,
    spriteStyle: {
      height: '597.01%',
      left: '-1492.31%',
      top: '-218.66%',
      width: '2461.54%',
    },
    stripBg: '#592e20',
    stripBorder: '2px dashed rgba(246, 243, 232, 0.35)',
    logoFilter: 'none',
  },
  {
    id: 'cream',
    name: 'Kem',
    left: 692,
    labelCenter: 734,
    spriteStyle: {
      height: '597.01%',
      left: '-1638.46%',
      top: '-218.66%',
      width: '2461.54%',
    },
    stripBg: '#f6f2e6',
    stripBorder: '1px solid #e0d6c3',
    logoFilter: 'invert(0.8) sepia(1) saturate(4) hue-rotate(345deg) brightness(0.35)',
  },
  {
    id: 'navy',
    name: 'Xanh đậm',
    left: 840,
    labelCenter: 882,
    spriteStyle: {
      height: '597.01%',
      left: '-1786.54%',
      top: '-218.66%',
      width: '2461.54%',
    },
    stripBg: '#1c3a69',
    stripPattern:
      'radial-gradient(circle, #f3d060 1.8px, transparent 2.3px) 6px 6px / 28px 28px',
    logoFilter: 'none',
  },
];

export interface FilterOption {
  id: 'natural' | 'monochrome' | 'warm-brown';
  name: string;
  nodeId: string;
  labelNodeId: string;
  swatchColor: string;
  ringColor: string;
  checkColor: string;
  selectedSvg: string;
  cssFilter: string;
}

export const FILTER_OPTIONS: FilterOption[] = [
  {
    id: 'natural',
    name: 'Natural',
    nodeId: '13:1734',
    labelNodeId: '0:370',
    swatchColor: '#e5d1bd',
    ringColor: '#653125',
    checkColor: '#653125',
    selectedSvg: `${REFERENCE_ASSET_BASE}f_neutral_selected.svg`,
    cssFilter: 'none',
  },
  {
    id: 'monochrome',
    name: 'B&W',
    nodeId: '13:1730',
    labelNodeId: '0:373',
    swatchColor: '#262626',
    ringColor: '#151312',
    checkColor: '#f6f3e8',
    selectedSvg: `${REFERENCE_ASSET_BASE}f_mono_selected.svg`,
    cssFilter: BW_CSS_FILTER,
  },
  {
    id: 'warm-brown',
    name: 'Vintage',
    nodeId: '13:1726',
    labelNodeId: '0:376',
    swatchColor: '#96522b',
    ringColor: '#653125',
    checkColor: '#f6f3e8',
    selectedSvg: `${REFERENCE_ASSET_BASE}f_browny_selected.svg`,
    cssFilter: 'contrast(0.92) brightness(0.90) sepia(0.28) saturate(0.92) hue-rotate(-6deg)',
  },
];

function formatVND(amount: number, withSuffix = true): string {
  const formatted = amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return withSuffix ? `${formatted}đ` : formatted;
}

export interface ReferenceThemeOption {
  id: string;
  name: string;
  overlayUrl?: string;
  bgColor?: string;
  is2x6?: boolean;
  orientation?: 'portrait' | 'landscape';
}

export interface ReferenceProps {
  screen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  values?: Record<string, unknown>;
  changes?: Record<string, (value: unknown) => void>;
  layouts?: LayoutOption[];
  themes?: ReferenceThemeOption[];
  framePreview?: React.ReactNode;
  camera?: React.ReactNode;
  qrUrl?: string;
  onCapture?: (index?: number) => void;
  onPromo?: () => void;
  onOpenPromoKeyboard?: () => void;
  appliedPromos?: Array<{ code: string; label: string }>;
  onRemovePromo?: (code: string) => void;
  promoIsError?: boolean;
  onFinish?: () => void;
  status?: string;
  bank?: { name: string; holder: string; account: string; code: string };
  photoOffsets?: { x: number; y: number }[];
  onOffsets?: (offsets: { x: number; y: number }[]) => void;
  finishReady?: boolean;
  delivery?: React.ReactNode;
  portrait?: boolean;
}
function useReferenceState<T>(props: ReferenceProps, name: string, initial: T | (() => T)): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [local, setLocal] = useState(initial);
  const value = (props.values && name in props.values ? props.values[name] : local) as T;
  return [value, (next) => {
    const resolved = typeof next === 'function' ? (next as (prev: T) => T)(value) : next;
    if (props.changes?.[name]) props.changes[name](resolved);
    else setLocal(resolved);
  }];
}
export default function ReferenceKioskView(props: ReferenceProps) {
  const LAYOUT_OPTIONS = props.layouts || DEFAULT_LAYOUT_OPTIONS;
  const screen = props.screen;
  const setScreen = props.onNavigate;
  const [viewport, setViewport] = useState<{
    scale: number;
    stageW: number;
    stageH: number;
  }>({
    scale: 1,
    stageW: 1920,
    stageH: 1080,
  });

  const [selectedLayoutIdx, setSelectedLayoutIdx] = useReferenceState<number>(props, "selectedLayoutIdx", 0);
  const [printCount, setPrintCount] = useReferenceState<number>(props, "printCount", 2);
  const [promoCode, setPromoCode] = useReferenceState<string>(props, "promoCode", '');
  const [appliedDiscount] = useReferenceState<number>(props, "appliedDiscount", 0);
  const [promoFeedback] = useReferenceState<string>(props, "promoFeedback", '');
  const [paymentConfirmed, setPaymentConfirmed] = useReferenceState<boolean>(props, "paymentConfirmed", false);

  // Screen 5: Camera booth state
  const [countdownSetting, setCountdownSetting] = useReferenceState<number>(props, "countdownSetting", 5);
  const [activeCountdown] = useReferenceState<number | null>(props, "activeCountdown", null);
  const [isProcessing] = useReferenceState<boolean>(props, "isProcessing", false);
  const [capturedPhotos] = useReferenceState<(string | null)[]>(props, "capturedPhotos", [
    null,
    null,
    null,
    null,
  ]);
  const [isFlashing] = useReferenceState<boolean>(props, "isFlashing", false);
  const [remainingDeletes] = useReferenceState<number>(props, "remainingDeletes", 2);
  const canDeletePhoto = remainingDeletes > 0;

  // Screen 6: Frame & Filter state
  const [selectedFrameIdx, setSelectedFrameIdx] = useReferenceState<number>(props, "selectedFrameIdx", 0);
  const [selectedFilterIdx, setSelectedFilterIdx] = useReferenceState<number>(props, "selectedFilterIdx", 0);
  const [isFrameExpandOpen, setIsFrameExpandOpen] = useState(false);
  const frameTrackRef = useRef<HTMLDivElement | null>(null);
  const portraitTrackRef = useRef<HTMLDivElement | null>(null);
  const landscapeTrackRef = useRef<HTMLDivElement | null>(null);
  const [landscapeScrollMetrics, setLandscapeScrollMetrics] = useState({
    thumbTopPct: 0,
    thumbHeightPct: 68,
  });

  // Đồng bộ vị trí và tỉ lệ thanh kéo dọc riêng của cột Frame ngang để không đè lên thumbnail
  const syncLandscapeScrollbar = useCallback(() => {
    const el = landscapeTrackRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    if (scrollHeight <= clientHeight + 1) {
      setLandscapeScrollMetrics({ thumbTopPct: 0, thumbHeightPct: 100 });
      return;
    }
    const rawHeightPct = (clientHeight / scrollHeight) * 100;
    const thumbHeightPct = Math.max(24, Math.min(82, rawHeightPct));
    const maxScroll = Math.max(1, scrollHeight - clientHeight);
    const thumbTopPct = (scrollTop / maxScroll) * (100 - thumbHeightPct);
    setLandscapeScrollMetrics({ thumbTopPct, thumbHeightPct });
  }, []);

  useEffect(() => {
    if (!isFrameExpandOpen) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setIsFrameExpandOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFrameExpandOpen]);

  useEffect(() => {
    if (screen !== 'frame-filter' && screen !== 'printing') return;
    const tracks = [frameTrackRef.current, portraitTrackRef.current, landscapeTrackRef.current];
    for (const track of tracks) {
      if (!track) continue;
      const activeCard = track.querySelector<HTMLElement>(`[data-frame-idx="${selectedFrameIdx}"]`);
      if (activeCard) {
        activeCard.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
    const rafId = window.requestAnimationFrame(syncLandscapeScrollbar);
    return () => window.cancelAnimationFrame(rafId);
  }, [screen, selectedFrameIdx, props.themes?.length, syncLandscapeScrollbar]);
  const [photoOffsets] = useReferenceState<{ x: number; y: number }[]>(props, "photoOffsets", [
    { x: 0, y: 0 },
    { x: 0, y: 0 },
    { x: 0, y: 0 },
    { x: 0, y: 0 },
  ]);
  const [draggingSlot, setDraggingSlot] = useState<{
    index: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const [remainingSeconds] = useReferenceState<number>(props, "remainingSeconds", 59);

  const selectedLayout = LAYOUT_OPTIONS[selectedLayoutIdx];
  const totalCaptureSlots = selectedLayout?.photosPerSheet || 4;
  const isDarkScreen = screen === 'welcome' || screen === 'select-layout';

  // Compute adaptive full-viewport scale & virtual stage dimensions
  useEffect(() => {
    const updateViewport = () => {
      const vw = Math.max(window.innerWidth, 320);
      const vh = Math.max(window.innerHeight, 240);
      if (props.portrait) {
        const scale = Math.min(vw / 1080, vh / 1920);
        setViewport({ scale, stageW: 1080, stageH: 1920 });
        return;
      }
      const scale = Math.min(vw / 1920, vh / 1080);
      const stageW = Math.round(vw / scale);
      const stageH = Math.round(vh / scale);
      setViewport({ scale, stageW, stageH });
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, [props.portrait]);

  const extraUnits = Math.max(
    0,
    Math.floor(
      (printCount - selectedLayout.sheetsIncluded) / selectedLayout.extraStep
    )
  );
  const rawTotal =
    selectedLayout.basePrice + extraUnits * selectedLayout.extraPrice;
  const finalTotal = Number(props.values?.finalTotal ?? Math.max(0, rawTotal - appliedDiscount));

  const handleSelectLayout = (idx: number) => {
    setSelectedLayoutIdx(idx);
    setPrintCount(LAYOUT_OPTIONS[idx].sheetsIncluded);
  };

  const handleAdjustQuantity = (delta: number) => {
    const step = selectedLayout.extraStep;
    const min = selectedLayout.sheetsIncluded;
    setPrintCount((prev) => Math.max(min, Math.min(20, prev + delta * step)));
  };

  const handleApplyPromo = () => props.onPromo?.();
  const capturedCount = capturedPhotos.filter(Boolean).length;
  const triggerCaptureSlot = (slotIdx: number) => props.onCapture?.(slotIdx);
  const handleStartShoot = () => props.onCapture?.();

  // Khóa toàn bộ thao tác kéo căn chỉnh vị trí ảnh trong ô (ngang & dọc)
  const handleSlotPointerDown = (
    _index: number,
    _e: React.PointerEvent<HTMLDivElement>
  ) => {};

  const handleGlobalMouseMove = (_e: React.PointerEvent<HTMLDivElement>) => {};

  const handleGlobalMouseUp = () => {
    if (draggingSlot) setDraggingSlot(null);
  };

  const formattedTimer = `${Math.floor(remainingSeconds / 60).toString().padStart(2, '0')}:${(remainingSeconds % 60).toString().padStart(2, '0')}s`;
  const activeFrame = FRAME_OPTIONS[selectedFrameIdx];
  const activeFilter = FILTER_OPTIONS[selectedFilterIdx];

  return (
    <div
      className={`reference-kiosk fotolism-viewport ${isDarkScreen ? 'theme-dark' : 'theme-light'} ${props.portrait ? 'portrait-916' : ''}`}
      onPointerMove={handleGlobalMouseMove}
      onPointerUp={handleGlobalMouseUp}
      onPointerCancel={handleGlobalMouseUp}
    >
      {/* SVG Filter for Hand-Drawn Fotolism Brush Borders (--brushstyle) */}
      <svg
        width="0"
        height="0"
        style={{ position: 'absolute', pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <defs>
          <filter
            id="fotolism-brush-stroke"
            x="-4%"
            y="-4%"
            width="108%"
            height="108%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.08"
              numOctaves="3"
              seed="7"
              result="brushNoise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="brushNoise"
              scale="2.1"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Fullscreen Paper Grit Texture for Dark Screens */}
      {isDarkScreen && (
        <div className="viewport-paper-grit" data-node-id="0:79">
          <img
            alt=""
            src={
              screen === 'welcome'
                ? `${REFERENCE_ASSET_BASE}ap_paper_grit.png`
                : `${REFERENCE_ASSET_BASE}l_paper_grit.png`
            }
          />
        </div>
      )}

      {/* Adaptive Stage filling 100% of the browser aspect ratio */}
      <div
        className="fotolism-stage"
        style={{
          width: viewport.stageW,
          height: viewport.stageH,
          transform: `translate(-50%, -50%) scale(${viewport.scale})`,
        }}
      >
        {/* ============================================================
            SCREEN 1: WELCOME (node-id="0:77")
        ============================================================ */}
        {screen === 'welcome' && (
          <div
            className="screen-canvas-center"
            data-node-id="0:77"
            data-name="Welcome"
          >
            <div
              className="welcome-hero-group"
              style={{
                position: 'absolute',
                left: '50%',
                transform: props.portrait
                  ? 'translate(-50%, -50%) scale(0.76)'
                  : 'translateX(-50%)',
                top: props.portrait ? '50%' : 184.05,
                width: 1311.126,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              data-node-id="0:80"
            >
              <div
                style={{
                  position: 'relative',
                  width: 1311.126,
                  height: 657.074,
                  marginBottom: -26,
                  flexShrink: 0,
                }}
                data-node-id="0:81"
              >
                {/* Brand Lockup */}
                <div
                  style={{
                    position: 'absolute',
                    left: 276.25,
                    top: 79.28,
                    width: 745.313,
                    height: 347.437,
                    color: '#f6f3e8',
                  }}
                  data-node-id="0:82"
                >
                  <p
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      width: 732.014,
                      height: 336.754,
                      fontFamily: 'var(--font-script)',
                      fontSize: 269.298,
                      lineHeight: 'normal',
                      fontWeight: 400,
                    }}
                    data-node-id="0:83"
                  >
                    fotolism
                  </p>
                  <p
                    style={{
                      position: 'absolute',
                      left: 251.71,
                      top: 254.83,
                      width: 493.6,
                      height: 92.607,
                      fontFamily: 'var(--font-serif)',
                      fontSize: 62.299,
                      letterSpacing: '-4.3609px',
                      lineHeight: 'normal',
                      fontWeight: 400,
                    }}
                    data-node-id="0:84"
                  >
                    made of moments
                  </p>
                </div>

                {/* 4 Hand-drawn blue stars with playful wiggle ("rung rinh") on hover */}
                <div
                  className="welcome-star-hitbox"
                  style={{
                    position: 'absolute',
                    left: 1119.82,
                    top: 79.28,
                    width: 68.398,
                    height: 57.437,
                  }}
                  data-node-id="0:85"
                >
                  <div className="welcome-star-anim">
                    <img
                      alt=""
                      src={`${REFERENCE_ASSET_BASE}w_vector0.svg`}
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'block',
                      }}
                    />
                  </div>
                </div>

                <div
                  className="welcome-star-hitbox"
                  style={{
                    position: 'absolute',
                    left: 131.55,
                    top: 0,
                    width: 94.407,
                    height: 79.277,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  data-node-id="0:86"
                >
                  {/* Static transform wrapper kept separate from animated wiggle child */}
                  <div style={{ transform: 'scaleY(-1) rotate(180deg)' }}>
                    <div className="welcome-star-anim welcome-star-delay-1">
                      <img
                        alt=""
                        src={`${REFERENCE_ASSET_BASE}w_vector1.svg`}
                        style={{
                          width: 94.407,
                          height: 79.277,
                          display: 'block',
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div
                  className="welcome-star-hitbox"
                  style={{
                    position: 'absolute',
                    left: 1021.57,
                    top: 388.52,
                    width: 289.561,
                    height: 268.55,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  data-node-id="0:87"
                >
                  <div style={{ transform: 'scaleY(-1) rotate(-158.37deg)' }}>
                    <div className="welcome-star-anim welcome-star-delay-2">
                      <img
                        alt=""
                        src={`${REFERENCE_ASSET_BASE}w_vector2.svg`}
                        style={{
                          width: 233.685,
                          height: 196.234,
                          display: 'block',
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div
                  className="welcome-star-hitbox"
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 380.41,
                    width: 158.355,
                    height: 142.388,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  data-node-id="0:88"
                >
                  <div style={{ transform: 'scaleY(-1) rotate(166.36deg)' }}>
                    <div className="welcome-star-anim welcome-star-delay-3">
                      <img
                        alt=""
                        src={`${REFERENCE_ASSET_BASE}w_vector3.svg`}
                        style={{
                          width: 135.369,
                          height: 113.675,
                          display: 'block',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Button · Fotolism ("bắt đầu thui") */}
              <div
                className="interactive-btn"
                onClick={() => setScreen('select-layout')}
                style={{
                  position: 'relative',
                  width: 320,
                  height: 118.721,
                  flexShrink: 0,
                }}
                data-node-id="0:89"
                role="button"
                tabIndex={0}
              >
                <p
                  style={{
                    position: 'absolute',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    top: 30.02,
                    width: 320,
                    fontFamily: 'var(--font-serif)',
                    fontWeight: 400,
                    fontSize: 40.938,
                    letterSpacing: '-2.8657px',
                    lineHeight: 'normal',
                    color: '#f6f3e8',
                    textAlign: 'center',
                  }}
                  data-node-id="I0:89;197:3241"
                >
                  bắt đầu thui
                </p>
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    width: 323.525,
                    height: 129.671,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  data-node-id="I0:89;197:3242"
                >
                  <div style={{ transform: 'rotate(-4.89deg)' }}>
                    <div
                      style={{
                        position: 'relative',
                        width: 315.884,
                        height: 103.116,
                      }}
                    >
                      <img
                        alt=""
                        src={`${REFERENCE_ASSET_BASE}w_ellipse2.svg`}
                        style={{
                          position: 'absolute',
                          inset: '-1.93% -0.63% -1.93% -0.65%',
                          width: '101.28%',
                          height: '103.86%',
                          display: 'block',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            SCREEN 2: SELECT LAYOUT (node-id="0:165")
        ============================================================ */}
        {screen === 'select-layout' && (
          <>
            {/* Adaptive Top Header */}
            <div className="header-bar-adaptive" data-node-id="0:237">
              <div
                className="brand-logo"
                onClick={() => setScreen('welcome')}
                data-node-id="0:238"
              >
                <img
                  alt="Fotolism"
                  src={BRAND_LOGO_SRC}
                  style={{ filter: 'brightness(0) invert(0.95)', objectFit: 'contain' }}
                />
              </div>

              <div
                style={{
                  width: 606,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  alignItems: 'center',
                  color: '#f6f3e8',
                  flexShrink: 0,
                }}
                data-node-id="0:247"
              >
                <p
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontWeight: 600,
                    fontSize: 56,
                    letterSpacing: '-3.92px',
                    lineHeight: 'normal',
                    width: '100%',
                    textAlign: 'center',
                  }}
                  data-node-id="0:248"
                >
                  Mời bạn chọn layout ảnh
                </p>
                <p
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 500,
                    fontSize: 24,
                    lineHeight: 'normal',
                    width: '100%',
                    textAlign: 'center',
                  }}
                  data-node-id="0:249"
                >
                  Layout nào cũng đẹp, mời bạn chụp thử nhen
                </p>
              </div>

              <div
                className="timer-shell"
                style={{ visibility: 'hidden' }}
                aria-hidden="true"
                data-node-id="0:250"
              />
            </div>

            {/* Centered 1920x1080 Design Canvas */}
            <div
              className="screen-canvas-center"
              data-node-id="0:165"
              data-name="Layout"
            >
              {/* Option 1: 4 ảnh 2x6 */}
              <div
                className="interactive-card"
                onClick={() => handleSelectLayout(0)}
                style={{
                  position: 'absolute',
                  left: 350,
                  top: 330.2,
                  width: 139.951,
                  height: 419.863,
                }}
                data-node-id="0:168"
              >
                <img
                  alt="4 ảnh 2x6"
                  src={`${REFERENCE_ASSET_BASE}l_group10.svg`}
                  style={{
                    position: 'absolute',
                    inset: '-0.4% -1.15% -0.42% -1.58%',
                    width: '102.73%',
                    height: '100.82%',
                    display: 'block',
                  }}
                />
              </div>

              {/* Option 2: 4 ảnh 4x6 */}
              <div
                className="interactive-card"
                onClick={() => handleSelectLayout(1)}
                style={{
                  position: 'absolute',
                  left: 570,
                  top: 330.2,
                  width: 279.903,
                  height: 419.854,
                }}
                data-node-id="0:182"
              >
                <img
                  alt="4 ảnh 4x6"
                  src={`${REFERENCE_ASSET_BASE}l_group11.svg`}
                  style={{
                    position: 'absolute',
                    inset: '-0.4% -0.57% -0.42% -0.79%',
                    width: '101.36%',
                    height: '100.82%',
                    display: 'block',
                  }}
                />
              </div>

              {/* Option 3: 6 ảnh 4x6 */}
              <div
                className="interactive-card"
                onClick={() => handleSelectLayout(2)}
                style={{
                  position: 'absolute',
                  left: 930,
                  top: 330.2,
                  width: 279.903,
                  height: 419.854,
                }}
                data-node-id="0:190"
              >
                <img
                  alt="6 ảnh 4x6"
                  src={`${REFERENCE_ASSET_BASE}l_group13.svg`}
                  style={{
                    position: 'absolute',
                    inset: '-0.4% -0.57% -0.42% -0.79%',
                    width: '101.36%',
                    height: '100.82%',
                    display: 'block',
                  }}
                />
              </div>

              {/* Option 4: 9 ảnh 4x6 */}
              <div
                className="interactive-card"
                onClick={() => handleSelectLayout(3)}
                style={{
                  position: 'absolute',
                  left: 1290,
                  top: 330.2,
                  width: 279.903,
                  height: 419.854,
                }}
                data-node-id="0:196"
              >
                <img
                  alt="9 ảnh 4x6"
                  src={`${REFERENCE_ASSET_BASE}l_group12.svg`}
                  style={{
                    position: 'absolute',
                    inset: '-0.34% -0.48% -0.35% -0.66%',
                    width: '101.14%',
                    height: '100.69%',
                    display: 'block',
                  }}
                />
              </div>

              {/* Active Star Checkmark Badge */}
              <div
                style={{
                  position: 'absolute',
                  left: selectedLayout.starLeft,
                  top: 291,
                  width: 68.586,
                  height: 68.586,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'left 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
                  pointerEvents: 'none',
                  zIndex: 20,
                }}
                data-node-id="0:253"
              >
                <div style={{ transform: 'rotate(-15deg)' }}>
                  <img
                    alt=""
                    src={`${REFERENCE_ASSET_BASE}l_frame6.svg`}
                    style={{ width: 56, height: 56, display: 'block' }}
                  />
                </div>
              </div>

              {/* Labels & Price Badges (4 layouts căn giữa cân đối trên canvas 1920px) */}
              <p
                onClick={() => handleSelectLayout(0)}
                style={{
                  position: 'absolute',
                  left: 420,
                  top: 760.96,
                  transform: 'translateX(-50%)',
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 600,
                  fontSize: 24,
                  color: '#f6f3e8',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                }}
                data-node-id="0:231"
              >
                4 ảnh 2x6
              </p>
              <p
                onClick={() => handleSelectLayout(0)}
                style={{
                  position: 'absolute',
                  left: 420,
                  top: 793.46,
                  transform: 'translateX(-50%)',
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 500,
                  fontSize: 20,
                  color: '#f6f3e8',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                }}
                data-node-id="0:232"
              >
                (Gói 2 dải in)
              </p>
              <div
                className="interactive-btn"
                onClick={() => handleSelectLayout(0)}
                style={{
                  position: 'absolute',
                  left: 345,
                  top: 826.84,
                  width: 150,
                  height: 50,
                  background: '#88c9e3',
                  border: '5px solid #88c9e3',
                  borderRadius: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                data-node-id="0:256"
              >
                <p
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    fontSize: 32,
                    color: '#151312',
                  }}
                  data-node-id="0:257"
                >
                  {LAYOUT_OPTIONS[0].priceLabel}
                </p>
              </div>

              <p
                onClick={() => handleSelectLayout(1)}
                style={{
                  position: 'absolute',
                  left: 710,
                  top: 760.96,
                  transform: 'translateX(-50%)',
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 600,
                  fontSize: 24,
                  color: '#f6f3e8',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                }}
                data-node-id="0:233"
              >
                4 ảnh 4x6
              </p>
              <p
                onClick={() => handleSelectLayout(1)}
                style={{
                  position: 'absolute',
                  left: 710,
                  top: 793.46,
                  transform: 'translateX(-50%)',
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 500,
                  fontSize: 20,
                  color: '#f6f3e8',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                }}
                data-node-id="0:235"
              >
                (Gói 2 tấm in)
              </p>
              <div
                className="interactive-btn"
                onClick={() => handleSelectLayout(1)}
                style={{
                  position: 'absolute',
                  left: 635,
                  top: 826.84,
                  width: 150,
                  height: 50,
                  background: '#88c9e3',
                  border: '5px solid #88c9e3',
                  borderRadius: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                data-node-id="0:263"
              >
                <p
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    fontSize: 32,
                    color: '#151312',
                  }}
                  data-node-id="0:264"
                >
                  {LAYOUT_OPTIONS[1].priceLabel}
                </p>
              </div>

              <p
                onClick={() => handleSelectLayout(2)}
                style={{
                  position: 'absolute',
                  left: 1070,
                  top: 760.96,
                  transform: 'translateX(-50%)',
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 600,
                  fontSize: 24,
                  color: '#f6f3e8',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                }}
                data-node-id="0:238"
              >
                6 ảnh 4x6
              </p>
              <p
                onClick={() => handleSelectLayout(2)}
                style={{
                  position: 'absolute',
                  left: 1070,
                  top: 793.46,
                  transform: 'translateX(-50%)',
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 500,
                  fontSize: 20,
                  color: '#f6f3e8',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                }}
                data-node-id="0:239"
              >
                (Gói 2 tấm in)
              </p>
              <div
                className="interactive-btn"
                onClick={() => handleSelectLayout(2)}
                style={{
                  position: 'absolute',
                  left: 995,
                  top: 826.84,
                  width: 150,
                  height: 50,
                  background: '#88c9e3',
                  border: '5px solid #88c9e3',
                  borderRadius: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                data-node-id="0:267"
              >
                <p
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    fontSize: 32,
                    color: '#151312',
                  }}
                  data-node-id="0:268"
                >
                  {LAYOUT_OPTIONS[2].priceLabel}
                </p>
              </div>

              <p
                onClick={() => handleSelectLayout(3)}
                style={{
                  position: 'absolute',
                  left: 1430,
                  top: 760.96,
                  transform: 'translateX(-50%)',
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 600,
                  fontSize: 24,
                  color: '#f6f3e8',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                }}
                data-node-id="0:234"
              >
                9 ảnh 4x6
              </p>
              <p
                onClick={() => handleSelectLayout(3)}
                style={{
                  position: 'absolute',
                  left: 1430,
                  top: 793.46,
                  transform: 'translateX(-50%)',
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 500,
                  fontSize: 20,
                  color: '#f6f3e8',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                }}
                data-node-id="0:236"
              >
                (Gói 2 tấm in)
              </p>
              <div
                className="interactive-btn"
                onClick={() => handleSelectLayout(3)}
                style={{
                  position: 'absolute',
                  left: 1355,
                  top: 826.84,
                  width: 150,
                  height: 50,
                  background: '#88c9e3',
                  border: '5px solid #88c9e3',
                  borderRadius: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                data-node-id="0:265"
              >
                <p
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    fontSize: 32,
                    color: '#151312',
                  }}
                  data-node-id="0:266"
                >
                  {LAYOUT_OPTIONS[3].priceLabel}
                </p>
              </div>
            </div>

            {/* Adaptive Bottom Navigation (đã nhập PIN nên ẩn nút quay lại, giữ spacer căn phải nút tiếp tục) */}
            <div className="bottom-bar-adaptive">
              <div style={{ width: 220, height: 120, flexShrink: 0 }} aria-hidden="true" />

              <button
                type="button"
                className="nav-pill-btn interactive-btn"
                onClick={() => setScreen('confirm-info')}
                data-node-id="0:228"
              >
                <div className="nav-pill-oval" data-node-id="0:229">
                  <img alt="" src={`${REFERENCE_ASSET_BASE}l_ellipse3.svg`} />
                </div>
                <span
                  className="nav-pill-label"
                  style={{ color: '#4d140d' }}
                  data-node-id="0:230"
                >
                  tiếp tục
                </span>
              </button>
            </div>
          </>
        )}

        {/* ============================================================
            SCREEN 3: CONFIRM PRINT INFO (node-id="0:90")
        ============================================================ */}
        {screen === 'confirm-info' && (
          <>
            <div className="header-bar-adaptive" data-node-id="0:149">
              <div
                className="brand-logo"
                onClick={() => setScreen('welcome')}
                data-node-id="0:150"
              >
                <img alt="Fotolism" src={BRAND_LOGO_SRC} style={{ objectFit: 'contain' }} />
              </div>

              <div
                style={{
                  width: 960,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  alignItems: 'center',
                  textAlign: 'center',
                  flexShrink: 0,
                }}
                data-node-id="0:159"
              >
                <p
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontWeight: 600,
                    fontSize: 56,
                    letterSpacing: '-3.92px',
                    lineHeight: 'normal',
                    color: '#653125',
                    width: '100%',
                  }}
                  data-node-id="0:160"
                >
                  Mời bạn kiểm tra thông tin
                </p>
                <p
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 400,
                    fontSize: 26,
                    lineHeight: 1.4,
                    color: '#785c4f',
                    width: '100%',
                  }}
                  data-node-id="0:161"
                >
                  Xem lại layout và số bản in trước khi tiếp tục.
                </p>
              </div>

              <div
                className="timer-shell"
                style={{ visibility: 'hidden' }}
                aria-hidden="true"
                data-node-id="0:162"
              />
            </div>

            <div
              className="screen-canvas-center"
              data-node-id="0:90"
              data-name="Layout"
            >
              {/* Left Card: Selected Layout (Box Variant2 - 13:1499) */}
              <div
                className="brush-border-brown"
                style={{
                  position: 'absolute',
                  left: 336,
                  top: 360,
                  width: 576,
                  height: 457,
                  background: '#ffffff',
                  borderRadius: 16,
                  boxShadow: '0px 4px 20px -4px rgba(0,0,0,0.25)',
                  overflow: 'hidden',
                }}
                data-node-id="13:1499"
              >
                <div
                  style={{
                    position: 'absolute',
                    left: selectedLayout.id === '2x6' ? 111.55 : 58,
                    top: 61.48,
                    width: selectedLayout.id === '2x6' ? 109.343 : 190,
                    height: 328.037,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  data-node-id="13:1471"
                >
                  <img
                    alt=""
                    src={selectedLayout.confirmSvgAsset}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      filter:
                        selectedLayout.id === '2x6'
                          ? 'none'
                          : 'invert(0.78) sepia(1) saturate(3.5) hue-rotate(340deg) brightness(0.35)',
                    }}
                  />
                </div>

                <div
                  style={{
                    position: 'absolute',
                    left: 266.45,
                    top: 136.38,
                    width: 260,
                    height: 152,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 18,
                    alignItems: 'flex-start',
                  }}
                  data-node-id="13:1485"
                >
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      width: '100%',
                    }}
                    data-node-id="13:1486"
                  >
                    <p
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontWeight: 500,
                        fontSize: 20,
                        color: '#151312',
                      }}
                      data-node-id="13:1487"
                    >
                      Layout đã chọn
                    </p>
                    <p
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontWeight: 600,
                        fontSize: 32,
                        color: '#653125',
                      }}
                      data-node-id="13:1488"
                    >
                      {selectedLayout.confirmTitle}
                    </p>
                  </div>

                  <div
                    style={{ display: 'flex', gap: 8, alignItems: 'center' }}
                    data-node-id="13:1489"
                  >
                    <img
                      alt=""
                      src={`${REFERENCE_ASSET_BASE}c_camera.svg`}
                      style={{ width: 24, height: 24 }}
                      data-node-id="0:119"
                    />
                    <p
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontWeight: 600,
                        fontSize: 20,
                        color: '#653125',
                      }}
                      data-node-id="13:1491"
                    >
                      {selectedLayout.photosPerSheet} ảnh/ tấm
                    </p>
                  </div>

                  <div
                    style={{ display: 'flex', gap: 8, alignItems: 'center' }}
                    data-node-id="13:1492"
                  >
                    <img
                      alt=""
                      src={`${REFERENCE_ASSET_BASE}c_tag.svg`}
                      style={{ width: 24, height: 24 }}
                      data-node-id="0:124"
                    />
                    <p
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontWeight: 600,
                        fontSize: 20,
                        color: '#653125',
                      }}
                      data-node-id="13:1494"
                    >
                      {selectedLayout.confirmPriceLabel}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Card: Print Quantity & Promo Code (Box Variant3 - 13:1609) */}
              <div
                className="brush-border-brown"
                style={{
                  position: 'absolute',
                  left: 961.89,
                  top: 360,
                  width: 576,
                  height: 457,
                  background: '#ffffff',
                  borderRadius: 16,
                  boxShadow: '0px 4px 20px -4px rgba(0,0,0,0.25)',
                  overflow: 'hidden',
                }}
                data-node-id="13:1609"
              >
                <div
                  style={{
                    position: 'absolute',
                    left: 36.94,
                    top: 63.27,
                    display: 'flex',
                    gap: 8,
                    alignItems: 'center',
                  }}
                  data-node-id="13:1586"
                >
                  <img
                    alt=""
                    src={`${REFERENCE_ASSET_BASE}c_print.svg`}
                    style={{ width: 24, height: 24 }}
                    data-node-id="0:129"
                  />
                  <p
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontWeight: 600,
                      fontSize: 20,
                      color: '#653125',
                    }}
                    data-node-id="13:1588"
                  >
                    Số bản in
                  </p>
                </div>

                <div
                  className="brush-border-brown"
                  style={{
                    position: 'absolute',
                    left: 303.41,
                    top: 43.27,
                    width: 215,
                    height: 64,
                    background: '#fdf5ed',
                    borderRadius: 12,
                    color: '#653125',
                  }}
                  data-node-id="13:1589"
                >
                  <button
                    type="button"
                    onClick={() => handleAdjustQuantity(-1)}
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      width: 62,
                      height: 56,
                      background: 'transparent',
                      border: 'none',
                      fontFamily: 'var(--font-inter)',
                      fontSize: 32,
                      color: '#653125',
                      cursor: 'pointer',
                    }}
                    data-node-id="13:1590"
                  >
                    −
                  </button>
                  <p
                    style={{
                      position: 'absolute',
                      left: 58,
                      top: 7,
                      width: 91,
                      textAlign: 'center',
                      fontFamily: 'var(--font-sans)',
                      fontWeight: 600,
                      fontSize: 30,
                      lineHeight: 1.4,
                      color: '#653125',
                    }}
                    data-node-id="13:1591"
                  >
                    {printCount}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleAdjustQuantity(1)}
                    style={{
                      position: 'absolute',
                      left: 149,
                      top: 0,
                      width: 62,
                      height: 56,
                      background: 'transparent',
                      border: 'none',
                      fontFamily: 'var(--font-inter)',
                      fontSize: 32,
                      color: '#653125',
                      cursor: 'pointer',
                    }}
                    data-node-id="13:1592"
                  >
                    +
                  </button>
                </div>

                <p
                  style={{
                    position: 'absolute',
                    left: 452.94,
                    top: 115.89,
                    fontFamily: 'var(--font-sans)',
                    fontSize: 20,
                    lineHeight: 1.4,
                    color: '#785c4f',
                  }}
                  data-node-id="13:1593"
                >
                  tấm
                </p>

                <p
                  style={{
                    position: 'absolute',
                    left: 36.94,
                    top: 138.08,
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    fontSize: 24,
                    lineHeight: 1.4,
                    color: '#653125',
                  }}
                  data-node-id="13:1597"
                >
                  Mã giảm giá
                </p>

                <div
                  className="brush-border-tan"
                  onClick={() => props.onOpenPromoKeyboard?.()}
                  style={{
                    position: 'absolute',
                    left: 36.94,
                    top: 202.89,
                    width: 330,
                    height: 64,
                    background: '#ffffff',
                    borderRadius: 10,
                    overflow: 'hidden',
                    cursor: props.onOpenPromoKeyboard ? 'pointer' : undefined,
                  }}
                  data-node-id="13:1598"
                >
                  <input
                    type="text"
                    value={promoCode}
                    readOnly={Boolean(props.onOpenPromoKeyboard)}
                    onClick={() => props.onOpenPromoKeyboard?.()}
                    onFocus={() => props.onOpenPromoKeyboard?.()}
                    onChange={(e) => setPromoCode(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleApplyPromo()}
                    placeholder="Chạm để nhập mã"
                    style={{
                      width: '100%',
                      height: '100%',
                      border: 'none',
                      outline: 'none',
                      padding: '0 16px',
                      fontFamily: 'var(--font-sans)',
                      fontSize: 22,
                      color: '#653125',
                      background: 'transparent',
                      cursor: props.onOpenPromoKeyboard ? 'pointer' : undefined,
                    }}
                    data-node-id="13:1599"
                  />
                </div>

                <button
                  type="button"
                  className="interactive-btn"
                  onClick={handleApplyPromo}
                  style={{
                    position: 'absolute',
                    left: 366.94,
                    top: 173.89,
                    width: 206,
                    height: 112.364,
                    borderRadius: 104.873,
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  data-node-id="13:1600"
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '50%',
                      width: 174.167,
                      height: 56.854,
                      transform: 'translate(-50%, -50%)',
                    }}
                    data-node-id="13:1601"
                  >
                    <img
                      alt=""
                      src={`${REFERENCE_ASSET_BASE}c_apply_oval.svg`}
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'block',
                      }}
                    />
                  </div>
                  <span
                    style={{
                      position: 'relative',
                      fontFamily: 'var(--font-serif)',
                      fontWeight: 400,
                      fontSize: 24,
                      letterSpacing: '-1.68px',
                      color: '#f7f8e0',
                      whiteSpace: 'nowrap',
                    }}
                    data-node-id="13:1602"
                  >
                    Áp dụng
                  </span>
                </button>

                {(props.appliedPromos && props.appliedPromos.length > 0) || promoFeedback ? (
                  <div
                    style={{
                      position: 'absolute',
                      left: 36.94,
                      top: 266,
                      width: 496,
                      display: 'flex',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    {props.appliedPromos?.map((promo) => (
                      <span
                        key={promo.code}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '3px 10px',
                          borderRadius: 999,
                          background: '#ebf7f0',
                          border: '1px solid #b9e4c9',
                          color: '#146e40',
                          fontSize: 13,
                          fontWeight: 700,
                        }}
                      >
                        <span>
                          ✓ {promo.code} ({promo.label})
                        </span>
                        {props.onRemovePromo && (
                          <button
                            type="button"
                            onClick={() => props.onRemovePromo?.(promo.code)}
                            aria-label={`Xóa mã ${promo.code}`}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: 18,
                              height: 18,
                              borderRadius: 999,
                              border: 'none',
                              background: '#d1f0dc',
                              color: '#146e40',
                              cursor: 'pointer',
                              padding: 0,
                              fontSize: 12,
                              fontWeight: 800,
                              lineHeight: 1,
                            }}
                          >
                            ✕
                          </button>
                        )}
                      </span>
                    ))}
                    {promoFeedback && (!props.appliedPromos?.length || props.promoIsError) && (
                      <span
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: props.promoIsError ? '#b91c1c' : '#146e40',
                        }}
                      >
                        {props.promoIsError ? promoFeedback : `✓ ${promoFeedback}`}
                      </span>
                    )}
                  </div>
                ) : null}

                <div
                  style={{
                    position: 'absolute',
                    left: 36.94,
                    top: 306.89,
                    width: 496,
                    height: 1,
                    background: '#e5d9cf',
                  }}
                  data-node-id="13:1594"
                />

                <p
                  style={{
                    position: 'absolute',
                    left: 36.94,
                    top: 338.89,
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    fontSize: 26,
                    lineHeight: 1.4,
                    color: '#653125',
                  }}
                  data-node-id="13:1595"
                >
                  Tổng thanh toán
                </p>

                <p
                  style={{
                    position: 'absolute',
                    right: 37,
                    top: 329.89,
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    fontSize: 40,
                    lineHeight: 1.4,
                    color: '#653125',
                    textAlign: 'right',
                  }}
                  data-node-id="13:1596"
                >
                  {formatVND(finalTotal)}
                </p>
              </div>
            </div>

            <div className="bottom-bar-adaptive" data-node-id="0:92">
              <button
                type="button"
                className="nav-pill-btn interactive-btn"
                onClick={() => setScreen('select-layout')}
                aria-label="Quay lại chọn layout"
                data-node-id="0:93"
              >
                <div className="nav-pill-oval" data-node-id="0:94">
                  <img alt="" src={`${REFERENCE_ASSET_BASE}c_ellipse2.svg`} />
                </div>
                <span
                  className="nav-pill-label"
                  style={{ color: '#653125' }}
                  data-node-id="0:95"
                >
                  quay lại
                </span>
              </button>

              <div
                className="brush-border-soft-brown"
                style={{
                  position: 'relative',
                  width: 650,
                  height: 60,
                  background: '#fcddc0',
                  borderRadius: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
                data-node-id="0:258"
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    color: '#151312',
                  }}
                  data-node-id="0:259"
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontWeight: 600,
                      fontSize: 24.3,
                    }}
                    data-node-id="0:260"
                  >
                    Giá in thêm
                  </span>
                  <span
                    style={{
                      width: 2,
                      height: 24.3,
                      background: '#653125',
                      display: 'inline-block',
                    }}
                    data-node-id="0:261"
                  />
                  <p
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontSize: 19.44,
                      color: '#151312',
                    }}
                    data-node-id="0:262"
                  >
                    <span style={{ fontWeight: 400 }}>Khổ 2x6:</span>
                    <span style={{ fontWeight: 600 }}>{` + ${formatVND(LAYOUT_OPTIONS[0].extraPrice)}/ 2 tấm •  `}</span>
                    <span style={{ fontWeight: 400 }}>Khổ 4x6:</span>
                    <span style={{ fontWeight: 600 }}>{` + ${formatVND(LAYOUT_OPTIONS[1].extraPrice)}/ 1 tấm`}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="nav-pill-btn interactive-btn"
                onClick={() => setScreen('payment')}
                data-node-id="0:96"
              >
                <div className="nav-pill-oval" data-node-id="0:97">
                  <img alt="" src={`${REFERENCE_ASSET_BASE}c_ellipse3.svg`} />
                </div>
                <span
                  className="nav-pill-label"
                  style={{ color: '#f7f8e0' }}
                  data-node-id="0:98"
                >
                  tiếp tục
                </span>
              </button>
            </div>
          </>
        )}

        {/* ============================================================
            SCREEN 4: PAYMENT (node-id="0:291")
        ============================================================ */}
        {screen === 'payment' && (
          <>
            <div className="header-bar-adaptive" data-node-id="0:315">
              <div
                className="brand-logo"
                onClick={() => setScreen('welcome')}
                data-node-id="0:316"
              >
                <img alt="Fotolism" src={BRAND_LOGO_SRC} style={{ objectFit: 'contain' }} />
              </div>

              <div
                style={{
                  width: 960,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  alignItems: 'center',
                  textAlign: 'center',
                  flexShrink: 0,
                }}
                data-node-id="0:325"
              >
                <p
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontWeight: 600,
                    fontSize: 56,
                    letterSpacing: '-3.92px',
                    lineHeight: 'normal',
                    color: '#653125',
                    width: '100%',
                  }}
                  data-node-id="0:326"
                >
                  Mời bạn thanh toán
                </p>
                <p
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 400,
                    fontSize: 23,
                    lineHeight: 1.4,
                    color: '#785c4f',
                    width: '100%',
                  }}
                  data-node-id="0:327"
                >
                  Vui lòng chuyển đúng số tiền giúp chúng mình nhé
                </p>
              </div>

              <div
                className="timer-shell"
                style={{ visibility: 'hidden' }}
                aria-hidden="true"
                data-node-id="0:328"
              >
                <div className="timer-oval-img" data-node-id="0:329">
                  <img alt="" src={`${REFERENCE_ASSET_BASE}p_ellipse4.svg`} />
                </div>
                <p
                  className="timer-text"
                  style={{ color: '#653125' }}
                  data-node-id="0:330"
                >
                  {formattedTimer}
                </p>
              </div>
            </div>

            <div
              className="screen-canvas-center"
              data-node-id="0:291"
              data-name="Thanh toán"
            >
              {/* Left Card: QR Code (Box Variant4 - 13:1654) */}
              <div
                className="brush-border-brown"
                style={{
                  position: 'absolute',
                  left: 352.28,
                  top: 360,
                  width: 576,
                  height: 457,
                  background: '#ffffff',
                  borderRadius: 16,
                  boxShadow: '0px 4px 20px -4px rgba(0,0,0,0.25)',
                  overflow: 'hidden',
                }}
                data-node-id="13:1654"
              >
                <div
                  style={{
                    position: 'absolute',
                    left: 105.38,
                    top: 33,
                    width: 360,
                    height: 360,
                    overflow: 'hidden',
                  }}
                  data-node-id="13:1635"
                >
                  {(() => {
                    const fallbackQrDataUrl = generateVietQrSvgDataUrl(
                      DEFAULT_BANK_BIN,
                      props.bank?.account || DEFAULT_ACCOUNT_NUMBER,
                      finalTotal,
                      props.bank?.code ? `SEVQR TKPNVF ${props.bank.code}` : ''
                    );
                    const effectiveQrUrl = props.qrUrl || fallbackQrDataUrl;
                    return effectiveQrUrl ? (
                      <img
                        alt="Mã QR thanh toán"
                        src={effectiveQrUrl}
                        onError={(e) => {
                          if (
                            fallbackQrDataUrl &&
                            e.currentTarget.src !== fallbackQrDataUrl
                          ) {
                            e.currentTarget.src = fallbackQrDataUrl;
                          }
                        }}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                          display: 'block',
                        }}
                      />
                    ) : null;
                  })()}
                </div>
                <p
                  style={{
                    position: 'absolute',
                    left: 285.38,
                    transform: 'translateX(-50%)',
                    top: 408,
                    width: 512,
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 400,
                    fontSize: 22,
                    lineHeight: 1.4,
                    color: '#785c4f',
                    textAlign: 'center',
                  }}
                  data-node-id="13:1636"
                >
                  Mở ứng dụng ngân hàng để quét mã
                </p>
              </div>

              {/* Right Card: Bank Transfer Details (Box Variant5 - 13:1657) */}
              <div
                className="brush-border-brown"
                style={{
                  position: 'absolute',
                  left: 976.28,
                  top: 360,
                  width: 576,
                  height: 457,
                  background: '#ffffff',
                  borderRadius: 16,
                  boxShadow: '0px 4px 20px -4px rgba(0,0,0,0.25)',
                  overflow: 'hidden',
                }}
                data-node-id="13:1657"
              >
                <p
                  style={{
                    position: 'absolute',
                    left: 37.38,
                    top: 31,
                    width: 496,
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    fontSize: 28,
                    lineHeight: 1.4,
                    color: '#653125',
                  }}
                  data-node-id="13:1638"
                >
                  {props.bank?.name || ''}
                </p>
                <p
                  style={{
                    position: 'absolute',
                    left: 37.38,
                    top: 99,
                    width: 184,
                    fontFamily: 'var(--font-inter)',
                    fontSize: 23,
                    lineHeight: 1.4,
                    color: '#785c4f',
                  }}
                  data-node-id="13:1639"
                >
                  Chủ tài khoản
                </p>
                <p
                  style={{
                    position: 'absolute',
                    left: 205,
                    top: 101,
                    width: 345,
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    fontSize: 22,
                    lineHeight: 1.4,
                    color: '#653125',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                  data-node-id="13:1640"
                >
                  {props.bank?.holder || ''}
                </p>
                <p
                  style={{
                    position: 'absolute',
                    left: 37.38,
                    top: 148,
                    width: 184,
                    fontFamily: 'var(--font-inter)',
                    fontSize: 23,
                    lineHeight: 1.4,
                    color: '#785c4f',
                  }}
                  data-node-id="13:1641"
                >
                  Số tài khoản
                </p>
                <p
                  style={{
                    position: 'absolute',
                    left: 223.38,
                    top: 148,
                    width: 310,
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    fontSize: 25,
                    lineHeight: 1.4,
                    color: '#653125',
                  }}
                  data-node-id="13:1642"
                >
                  {props.bank?.account || ''}
                </p>
                <p
                  style={{
                    position: 'absolute',
                    left: 37.38,
                    top: 197,
                    width: 184,
                    fontFamily: 'var(--font-inter)',
                    fontSize: 23,
                    lineHeight: 1.4,
                    color: '#785c4f',
                  }}
                  data-node-id="13:1643"
                >
                  Nội dung CK
                </p>
                <p
                  style={{
                    position: 'absolute',
                    left: 223.38,
                    top: 197,
                    width: 310,
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    fontSize: 25,
                    lineHeight: 1.4,
                    color: '#653125',
                  }}
                  data-node-id="13:1644"
                >
                  {props.bank?.code || ''}
                </p>
                <div
                  style={{
                    position: 'absolute',
                    left: 37.38,
                    top: 255,
                    width: 496,
                    height: 1,
                    background: '#e5d9cf',
                  }}
                  data-node-id="13:1645"
                />
                <p
                  style={{
                    position: 'absolute',
                    left: 37.38,
                    top: 280,
                    width: 200,
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    fontSize: 25,
                    lineHeight: 1.4,
                    color: '#653125',
                  }}
                  data-node-id="13:1646"
                >
                  Số tiền
                </p>
                <p
                  style={{
                    position: 'absolute',
                    right: 36.62,
                    top: 267,
                    width: 286,
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    fontSize: 40,
                    lineHeight: 1.4,
                    color: '#653125',
                    textAlign: 'right',
                  }}
                  data-node-id="13:1647"
                >
                  {formatVND(finalTotal)}
                </p>

                <div
                  className="brush-border-black"
                  onClick={() => setPaymentConfirmed((v) => !v)}
                  style={{
                    position: 'absolute',
                    left: 37.38,
                    top: 359,
                    width: 496,
                    height: 64,
                    background: paymentConfirmed ? '#dcf3e4' : '#f0f7f0',
                    borderRadius: 12,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    paddingLeft: 19.5,
                  }}
                  data-node-id="13:1648"
                  title="Chạm để giả lập xác nhận thanh toán"
                >
                  <p
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontWeight: 600,
                      fontSize: 25,
                      lineHeight: 1.4,
                      color: '#146e40',
                    }}
                    data-node-id="13:1649"
                  >
                    {paymentConfirmed
                      ? 'Đã nhận thanh toán ✓ (Bấm tiếp tục)'
                      : 'Chờ thanh toán…'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bottom-bar-adaptive">
              {!paymentConfirmed ? (
                <button
                  type="button"
                  className="nav-pill-btn interactive-btn"
                  onClick={() => setScreen('confirm-info')}
                  aria-label="Quay lại kiểm tra thông tin"
                  data-node-id="0:309"
                >
                  <div className="nav-pill-oval">
                    <img alt="" src={`${REFERENCE_ASSET_BASE}c_ellipse2.svg`} />
                  </div>
                  <span
                    className="nav-pill-label"
                    style={{ color: '#653125' }}
                  >
                    quay lại
                  </span>
                </button>
              ) : (
                <div
                  className="nav-pill-btn"
                  style={{ visibility: 'hidden', pointerEvents: 'none' }}
                  aria-hidden="true"
                  data-node-id="0:309"
                />
              )}

              <button
                type="button"
                className="nav-pill-btn interactive-btn"
                onClick={() => setScreen('camera-booth')}
                data-node-id="0:312"
              >
                <div className="nav-pill-oval" data-node-id="0:313">
                  <img alt="" src={`${REFERENCE_ASSET_BASE}p_ellipse3.svg`} />
                </div>
                <span
                  className="nav-pill-label"
                  style={{ color: '#f7f8e0' }}
                  data-node-id="0:314"
                >
                  tiếp tục
                </span>
              </button>
            </div>
          </>
        )}

        {/* ============================================================
            SCREEN 5: CAMERA BOOTH (node-id="0:267")
        ============================================================ */}
        {screen === 'camera-booth' && (
          <>
            {/* Adaptive Top Header Bar: Brand Logo (left) + Countdown Timer (right) */}
            <div className="header-bar-adaptive" data-node-id="0:268-header">
              <div
                className="brand-logo"
                onClick={() => setScreen('welcome')}
              >
                <img alt="Fotolism" src={BRAND_LOGO_SRC} style={{ objectFit: 'contain' }} />
              </div>

              <div className="timer-shell" data-node-id="0:269">
                <div className="timer-oval-img" data-node-id="0:270">
                  <img alt="" src={`${REFERENCE_ASSET_BASE}s_ellipse2.svg`} />
                </div>
                <p
                  className="timer-text"
                  style={{ color: '#653125' }}
                  data-node-id="0:271"
                >
                  {formattedTimer}
                </p>
              </div>
            </div>

            <div
              className="screen-canvas-center"
              data-node-id="0:267"
              data-name="Chụp ảnh · Sẵn sàng"
            >
              {/* Left Vertical Countdown Selector Rail (8s / 5s đặt dọc bên trái khung chụp) */}
              <div
                style={{
                  position: 'absolute',
                  left: 96,
                  top: 538,
                  transform: 'translateY(-50%)',
                  width: 112,
                  padding: '16px 10px 10px',
                  borderRadius: 28,
                  background: '#fdf5ed',
                  border: '1.5px solid #e5d9cf',
                  boxShadow: '0px 12px 26px rgba(64, 33, 20, 0.09)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10,
                  zIndex: 15,
                  opacity: activeCountdown !== null || isProcessing ? 0.55 : 1,
                  transition: 'opacity 0.16s ease',
                }}
                aria-label="Chọn thời gian đếm ngược chụp ảnh"
              >
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <Timer size={22} strokeWidth={2.2} color="#653125" />
                  <span
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontWeight: 600,
                      fontSize: 15,
                      lineHeight: 1.2,
                      color: '#785c4f',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Hẹn giờ
                  </span>
                </div>

                <div
                  style={{
                    width: 56,
                    height: 1,
                    background: '#eadcd0',
                  }}
                />

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    width: '100%',
                    alignItems: 'center',
                  }}
                >
                  {[8, 5].map((sec) => {
                    const isActive = countdownSetting === sec;
                    const isLocked = activeCountdown !== null || isProcessing;
                    return (
                      <button
                        key={sec}
                        type="button"
                        disabled={isLocked}
                        onClick={() => !isLocked && setCountdownSetting(sec)}
                        aria-pressed={isActive}
                        style={{
                          width: 88,
                          height: 76,
                          borderRadius: 20,
                          border: isActive
                            ? 'none'
                            : '1px solid #e7d9cc',
                          outline: 'none',
                          background: isActive ? '#653125' : '#f5ece2',
                          color: isActive ? '#fdf5ed' : '#653125',
                          boxShadow: isActive
                            ? '0px 6px 14px rgba(101, 49, 37, 0.24)'
                            : 'none',
                          fontFamily: 'var(--font-sans)',
                          fontWeight: 600,
                          fontSize: 22,
                          lineHeight: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: isLocked ? 'not-allowed' : 'pointer',
                          transition:
                            'background 0.16s ease, color 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease',
                        }}
                      >
                        {sec}s
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Left/Main Camera Column */}
              <div
                style={{
                  position: 'absolute',
                  left: 133.28,
                  top: 0,
                  width: 1400,
                  height: 1080,
                  paddingTop: 94,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                data-node-id="0:268"
              >
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 22,
                    alignItems: 'center',
                    width: '100%',
                  }}
                  data-node-id="0:272"
                >
                  <div
                    onClick={handleStartShoot}
                    style={{
                      position: 'relative',
                      width: 1170,
                      aspectRatio: '3 / 2',
                      height: 'auto',
                      borderRadius: 19.449,
                      border: '1.216px solid #e5d9cf',
                      boxShadow: '0px 17.018px 29.174px 0px rgba(64,33,20,0.12)',
                      overflow: 'hidden',
                      cursor: 'pointer',
                    }}
                    data-node-id="0:273"
                    data-name="Camera"
                  >
                  {props.camera}
                  {activeCountdown !== null && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'rgba(21, 19, 18, 0.25)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fdf5ed',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'var(--font-serif)',
                          fontSize: 180,
                          fontWeight: 600,
                          opacity: 0.6,
                          textShadow: '0 8px 32px rgba(0,0,0,0.45)',
                        }}
                      >
                        {activeCountdown}
                      </span>
                    </div>
                  )}

                  {isFlashing && <div className="camera-flash-overlay" />}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <button
                    type="button"
                    className="interactive-btn"
                    disabled={isProcessing}
                    onClick={handleStartShoot}
                    style={{
                      position: 'relative',
                      minWidth: 230,
                      padding: '0 34px',
                      height: 60,
                      background: '#653125',
                      borderRadius: 999,
                      border: 'none',
                      boxShadow: '0px 7.5px 15px 0px rgba(64,33,20,0.12)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 10,
                      cursor: isProcessing ? 'wait' : 'pointer',
                      opacity: isProcessing ? 0.72 : 1,
                    }}
                    data-node-id="0:276"
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 10,
                      }}
                      data-node-id="0:277"
                    >
                      <img
                        alt=""
                        src={`${REFERENCE_ASSET_BASE}s_camera_icon.svg`}
                        style={{ width: 28, height: 28 }}
                        data-node-id="0:278"
                      />
                      <p
                        style={{
                          fontFamily: 'var(--font-sans)',
                          fontWeight: 600,
                          fontSize: 22,
                          lineHeight: 1.2,
                          color: '#fdf5ed',
                          textAlign: 'center',
                          whiteSpace: 'nowrap',
                        }}
                        data-node-id="0:279"
                      >
                        {isProcessing
                          ? 'Đang xử lý...'
                          : capturedCount < totalCaptureSlots
                            ? 'Chụp ảnh'
                            : 'Tiếp tục →'}
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Sidebar: Photo Strip (node-id="0:280") */}
            <div
              style={{
                position: 'absolute',
                left: 1552.28,
                top: 206.12,
                width: 281,
                height: 750,
              }}
              data-node-id="0:280"
            >
              <div
                style={{
                  position: 'relative',
                  width: 281,
                  height: 750,
                }}
                data-node-id="0:290"
              >
                <p
                  style={{
                    position: 'absolute',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    top: 0,
                    width: 280,
                    fontFamily: 'var(--font-serif)',
                    fontSize: 30,
                    letterSpacing: '-2.1px',
                    color: '#653125',
                    textAlign: 'center',
                  }}
                  data-node-id="I0:290;180:9"
                >
                  Dải ảnh của bạn
                </p>

                {(() => {
                  // Nút X đồng bộ bảng màu espresso/kem ở góc trên phải mỗi ô đã chụp khi còn lượt xóa
                  const renderSlotDeleteBadge = (slotIdx: number, compact = false) => {
                    if (!canDeletePhoto) return null;
                    const size = compact ? 24 : 28;
                    const offset = compact ? 5 : 7;
                    return (
                      <button
                        type="button"
                        className="interactive-btn"
                        data-slot-delete-btn={slotIdx}
                        aria-label={`Xóa và chụp lại ảnh ${slotIdx + 1}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerCaptureSlot(slotIdx);
                        }}
                        style={{
                          position: 'absolute',
                          top: offset,
                          right: offset,
                          width: size,
                          height: size,
                          borderRadius: '50%',
                          background: 'rgba(101, 49, 37, 0.88)',
                          border: '1.5px solid rgba(253, 245, 237, 0.94)',
                          boxShadow: '0 2px 6px rgba(42, 18, 12, 0.34)',
                          color: '#fdf5ed',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: 0,
                          cursor: 'pointer',
                          zIndex: 5,
                        }}
                      >
                        <X size={compact ? 13 : 15} strokeWidth={2.6} />
                      </button>
                    );
                  };

                  if (totalCaptureSlots === 9) {
                    return (
                      <div
                        style={{
                          position: 'absolute',
                          left: -15.125,
                          top: 76,
                          width: 311.25,
                          height: 467.5,
                          padding: 15,
                          borderRadius: 15,
                          background: '#653125',
                          display: 'grid',
                          gridTemplateColumns: 'repeat(3, 1fr)',
                          gridTemplateRows: 'repeat(3, 1fr)',
                          gap: 10,
                        }}
                      >
                        {Array.from({ length: 9 }, (_, slotIdx) => {
                          const isCaptured = Boolean(capturedPhotos[slotIdx]);
                          return (
                            <div
                              key={slotIdx}
                              onClick={() => {
                                if (!isCaptured || canDeletePhoto) {
                                  triggerCaptureSlot(slotIdx);
                                }
                              }}
                              title={
                                isCaptured
                                  ? canDeletePhoto
                                    ? `Chạm để xóa và chụp lại ô này (còn ${remainingDeletes} lượt xóa)`
                                    : 'Chỉ được xóa tối đa 2 ảnh trong dải ảnh chụp'
                                  : 'Chạm để chụp / chụp lại ô này'
                              }
                              style={{
                                position: 'relative',
                                width: '100%',
                                height: '100%',
                                background: '#fdf5ed',
                                overflow: 'hidden',
                                cursor:
                                  isCaptured && !canDeletePhoto
                                    ? 'not-allowed'
                                    : 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              {isCaptured ? (
                                <>
                                  <img
                                    alt={`Ảnh ${slotIdx + 1}`}
                                    src={capturedPhotos[slotIdx] || undefined}
                                    style={{
                                      width: '100%',
                                      height: '100%',
                                      objectFit: 'cover',
                                      display: 'block',
                                    }}
                                  />
                                  {renderSlotDeleteBadge(slotIdx, true)}
                                </>
                              ) : (
                                <p
                                  style={{
                                    fontFamily: 'var(--font-serif)',
                                    fontSize: 27.5,
                                    color: '#653125',
                                  }}
                                >
                                  {slotIdx + 1}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  }

                  if (totalCaptureSlots === 6) {
                    return (
                      <div
                        style={{
                          position: 'absolute',
                          left: -15.125,
                          top: 76,
                          width: 311.25,
                          height: 467.5,
                          padding: '26px 14px 48px 14px',
                          borderRadius: 15,
                          background: '#653125',
                          display: 'grid',
                          gridTemplateColumns: 'repeat(2, 1fr)',
                          gridTemplateRows: 'repeat(3, 1fr)',
                          gap: 8,
                        }}
                      >
                        {Array.from({ length: 6 }, (_, slotIdx) => {
                          const isCaptured = Boolean(capturedPhotos[slotIdx]);
                          return (
                            <div
                              key={slotIdx}
                              onClick={() => {
                                if (!isCaptured || canDeletePhoto) {
                                  triggerCaptureSlot(slotIdx);
                                }
                              }}
                              title={
                                isCaptured
                                  ? canDeletePhoto
                                    ? `Chạm để xóa và chụp lại ô này (còn ${remainingDeletes} lượt xóa)`
                                    : 'Chỉ được xóa tối đa 2 ảnh trong dải ảnh chụp'
                                  : 'Chạm để chụp / chụp lại ô này'
                              }
                              style={{
                                position: 'relative',
                                width: '100%',
                                height: '100%',
                                background: '#fdf5ed',
                                overflow: 'hidden',
                                cursor:
                                  isCaptured && !canDeletePhoto
                                    ? 'not-allowed'
                                    : 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              {isCaptured ? (
                                <>
                                  <img
                                    alt={`Ảnh ${slotIdx + 1}`}
                                    src={capturedPhotos[slotIdx] || undefined}
                                    style={{
                                      width: '100%',
                                      height: '100%',
                                      objectFit: 'cover',
                                      display: 'block',
                                    }}
                                  />
                                  {renderSlotDeleteBadge(slotIdx, true)}
                                </>
                              ) : (
                                <p
                                  style={{
                                    fontFamily: 'var(--font-serif)',
                                    fontSize: 30,
                                    color: '#653125',
                                  }}
                                >
                                  {slotIdx + 1}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  }

                  if (selectedLayoutIdx === 1) {
                    return (
                      <div
                        style={{
                          position: 'absolute',
                          left: -15.125,
                          top: 76,
                          width: 311.25,
                          height: 467.5,
                          padding: '17.5px 17.5px 82.5px 17.5px',
                          borderRadius: 15,
                          background: '#653125',
                          display: 'grid',
                          gridTemplateColumns: 'repeat(2, 1fr)',
                          gridTemplateRows: 'repeat(2, 1fr)',
                          gap: 10,
                        }}
                      >
                        {Array.from({ length: 4 }, (_, slotIdx) => {
                          const isCaptured = Boolean(capturedPhotos[slotIdx]);
                          return (
                            <div
                              key={slotIdx}
                              onClick={() => {
                                if (!isCaptured || canDeletePhoto) {
                                  triggerCaptureSlot(slotIdx);
                                }
                              }}
                              title={
                                isCaptured
                                  ? canDeletePhoto
                                    ? `Chạm để xóa và chụp lại ô này (còn ${remainingDeletes} lượt xóa)`
                                    : 'Chỉ được xóa tối đa 2 ảnh trong dải ảnh chụp'
                                  : 'Chạm để chụp / chụp lại ô này'
                              }
                              style={{
                                position: 'relative',
                                width: '100%',
                                height: '100%',
                                background: '#fdf5ed',
                                overflow: 'hidden',
                                cursor:
                                  isCaptured && !canDeletePhoto
                                    ? 'not-allowed'
                                    : 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              {isCaptured ? (
                                <>
                                  <img
                                    alt={`Ảnh ${slotIdx + 1}`}
                                    src={capturedPhotos[slotIdx] || undefined}
                                    style={{
                                      width: '100%',
                                      height: '100%',
                                      objectFit: 'cover',
                                      display: 'block',
                                    }}
                                  />
                                  {renderSlotDeleteBadge(slotIdx, false)}
                                </>
                              ) : (
                                <p
                                  style={{
                                    fontFamily: 'var(--font-serif)',
                                    fontSize: 32.5,
                                    color: '#653125',
                                  }}
                                >
                                  {slotIdx + 1}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  }

                  return (
                    <>
                      <div
                        style={{
                          position: 'absolute',
                          left: 40.132,
                          top: 60,
                          width: 198.936,
                          height: 596.821,
                          zIndex: 2,
                          pointerEvents: 'none',
                        }}
                        data-node-id="I0:290;180:11"
                      >
                        <img
                          alt=""
                          src={`${REFERENCE_ASSET_BASE}s_rect58.svg`}
                          style={{
                            position: 'absolute',
                            inset: '-0.4% -1.15% -0.42% -1.58%',
                            width: '102.73%',
                            height: '100.82%',
                            display: 'block',
                          }}
                        />
                      </div>

                      {[0, 1, 2, 3].map((slotIdx) => {
                        const topPositions = [86.25, 208.75, 333.125, 457.5];
                        const isCaptured = Boolean(capturedPhotos[slotIdx]);
                        return (
                          <div
                            key={slotIdx}
                            onClick={() => {
                              if (!isCaptured || canDeletePhoto) {
                                triggerCaptureSlot(slotIdx);
                              }
                            }}
                            title={
                              isCaptured
                                ? canDeletePhoto
                                  ? `Chạm để xóa và chụp lại ô này (còn ${remainingDeletes} lượt xóa)`
                                  : 'Chỉ được xóa tối đa 2 ảnh trong dải ảnh chụp'
                                : 'Chạm để chụp / chụp lại ô này'
                            }
                            style={{
                              position: 'absolute',
                              left: 50.757,
                              top: topPositions[slotIdx],
                              width: 178.75,
                              height: 119.375,
                              background: '#fdf5ed',
                              overflow: 'hidden',
                              cursor:
                                isCaptured && !canDeletePhoto
                                  ? 'not-allowed'
                                  : 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              zIndex: 1,
                            }}
                          >
                            {isCaptured ? (
                              <>
                                <img
                                  alt={`Ảnh ${slotIdx + 1}`}
                                  src={capturedPhotos[slotIdx] || undefined}
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    display: 'block',
                                  }}
                                />
                                {renderSlotDeleteBadge(slotIdx, false)}
                              </>
                            ) : (
                              <p
                                style={{
                                  fontFamily: 'var(--font-serif)',
                                  fontSize: 37.5,
                                  letterSpacing: '-2.625px',
                                  color: '#653125',
                                }}
                              >
                                {slotIdx + 1}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </>
                  );
                })()}

                <p
                  style={{
                    position: 'absolute',
                    left: 140,
                    top:
                      totalCaptureSlots === 9 ||
                      totalCaptureSlots === 6 ||
                      selectedLayoutIdx === 1
                        ? 565
                        : 675,
                    transform: 'translateX(-50%)',
                    width: 200,
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 500,
                    fontSize: 24,
                    color: '#653125',
                    textAlign: 'center',
                  }}
                  data-node-id="I0:290;180:20"
                >
                  {capturedCount} / {totalCaptureSlots}
                </p>

                <div
                  data-delete-remaining-note="true"
                  style={{
                    position: 'absolute',
                    left: 140,
                    top:
                      totalCaptureSlots === 9 ||
                      totalCaptureSlots === 6 ||
                      selectedLayoutIdx === 1
                        ? 604
                        : 714,
                    transform: 'translateX(-50%)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5,
                    padding: '5px 14px',
                    borderRadius: 999,
                    background: canDeletePhoto ? '#f6ebe0' : '#f1ebe6',
                    border: '1px solid #e4d4c6',
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 500,
                    fontSize: 15,
                    lineHeight: 1.25,
                    color: canDeletePhoto ? '#653125' : '#9a8478',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <span>Số lượt xóa còn:</span>
                  <strong style={{ fontWeight: 700 }}>{remainingDeletes}</strong>
                </div>
              </div>
            </div>
            </div>
          </>
        )}

        {/* ============================================================
            SCREEN 6 & 7: CHOOSE FRAME & FILTER ("0:331") + PRINTING ("10:23")
        ============================================================ */}
        {(screen === 'frame-filter' || screen === 'printing') && (
          <>
            <div className="header-bar-adaptive" data-node-id="0:384">
              <div
                className="brand-logo"
                onClick={() => setScreen('welcome')}
                data-node-id="0:385"
              >
                <img alt="Fotolism" src={BRAND_LOGO_SRC} style={{ objectFit: 'contain' }} />
              </div>

              <div
                style={{
                  width: 960,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  flexShrink: 0,
                }}
                data-node-id="0:394"
              >
                <p
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontWeight: 600,
                    fontSize: 56,
                    letterSpacing: '-3.92px',
                    lineHeight: 'normal',
                    color: '#653125',
                    textAlign: 'center',
                    width: '100%',
                  }}
                  data-node-id="0:395"
                >
                  Frame &amp; Filter màu
                </p>
              </div>

              <div
                className="timer-shell"
                style={{ visibility: 'hidden' }}
                aria-hidden="true"
                data-node-id="0:396"
              />
            </div>

            <div
              className="screen-canvas-center"
              data-node-id={screen === 'printing' ? '10:23' : '0:331'}
              data-name={
                screen === 'printing' ? 'Đang in ảnh' : 'Chọn Frame & Filter'
              }
            >
              <div
                style={{
                  position: 'absolute',
                  left: 418,
                  top: props.themes?.[selectedFrameIdx]?.orientation === 'landscape' ? 396 : 196,
                  width: 380,
                  transform: 'translateX(-50%)',
                  fontFamily: 'var(--font-sans)',
                  fontSize: 20,
                  lineHeight: 1.4,
                  color: '#785c4f',
                  textAlign: 'center',
                  transition: 'top 0.2s ease',
                }}
                data-node-id="0:377"
              >
                <p>Ảnh xem trước</p>
              </div>

              {/* Live Interactive Photo Strip / 4x6 Preview */}
              {props.framePreview ? (
                <div
                  style={{
                    position: 'absolute',
                    left: props.themes?.[selectedFrameIdx]?.orientation === 'landscape' ? 110 : 138,
                    top: 218,
                    width: props.themes?.[selectedFrameIdx]?.orientation === 'landscape' ? 616 : 560,
                    height: 660,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  data-node-id="0:333"
                  data-name="Dải ảnh xem trước"
                >
                  {props.framePreview}
                </div>
              ) : (
              <div
                style={{
                  position: 'absolute',
                  left: 334.19,
                  top: 290.27,
                  width: 211.611,
                  height: 586,
                  background: activeFrame.stripBg,
                  backgroundImage: activeFrame.stripPattern || 'none',
                  border: activeFrame.stripBorder || 'none',
                  borderRadius: 9.767,
                  boxShadow: '0px 6.511px 14.65px 0px rgba(64,33,20,0.15)',
                  overflow: 'hidden',
                  transition: 'background-color 0.2s ease',
                }}
                data-node-id="0:333"
                data-name="Dải ảnh xem trước"
              >
                {[0, 1, 2, 3].map((slotIdx) => {
                  const tops = [16.28, 149.76, 283.23, 416.71];
                  const nodeIds = ['0:334', '0:335', '0:336', '0:337'];
                  const offset = photoOffsets[slotIdx];
                  return (
                    <div
                      key={slotIdx}
                      onPointerDown={(e) => handleSlotPointerDown(slotIdx, e)}
                      style={{
                        position: 'absolute',
                        left: 13.02,
                        top: tops[slotIdx],
                        width: 185.567,
                        height: 123.711,
                        borderRadius: 3.256,
                        overflow: 'hidden',
                        cursor: 'default',
                      }}
                      data-node-id={nodeIds[slotIdx]}
                    >
                      <img
                        alt=""
                        src={capturedPhotos[slotIdx] || undefined}
                        style={{
                          position: 'absolute',
                          height: '100%',
                          left: `${offset.x}px`,
                          top: `${offset.y}px`,
                          width: '100%', objectFit: 'cover',
                          maxWidth: 'none',
                          filter: activeFilter.cssFilter,
                          transition: draggingSlot
                            ? 'none'
                            : 'filter 0.2s ease',
                          pointerEvents: 'none',
                        }}
                      />
                    </div>
                  );
                })}

                <div
                  style={{
                    position: 'absolute',
                    left: 55.51,
                    top: 545.49,
                    width: 100.596,
                    height: 32.191,
                    overflow: 'hidden',
                    pointerEvents: 'none',
                  }}
                  data-node-id="0:338"
                >
                  <img
                    alt=""
                    src={`${REFERENCE_ASSET_BASE}f_sprite.png`}
                    style={{
                      position: 'absolute',
                      height: '2285.71%',
                      left: '-242.73%',
                      top: '-1954.29%',
                      width: '1163.64%',
                      maxWidth: 'none',
                      filter: activeFrame.logoFilter || 'none',
                    }}
                  />
                </div>
              </div>
              )}

              {/* Right Top Card: Chọn frame (chia 6:4 Frame dọc / Frame ngang, tách rõ nút điều hướng khỏi vùng frame) */}
              {(() => {
                const allThemes = props.themes || [];
                const portraitThemes = allThemes
                  .map((theme, actualIdx) => ({ theme, actualIdx }))
                  .filter((item) => item.theme.orientation !== 'landscape');
                const landscapeThemes = allThemes
                  .map((theme, actualIdx) => ({ theme, actualIdx }))
                  .filter((item) => item.theme.orientation === 'landscape');
                const hasMixedOrientations =
                  portraitThemes.length > 0 && landscapeThemes.length > 0;
                const isLandscapeSelected =
                  allThemes[selectedFrameIdx]?.orientation === 'landscape';

                return (
              <>
              <div
                className="brush-border-brown"
                style={{
                  position: 'absolute',
                  left: 780,
                  top: hasMixedOrientations ? 222 : 274,
                  width: 1030,
                  height: hasMixedOrientations ? 436 : 350,
                  background: '#ffffff',
                  borderRadius: 20,
                  boxShadow: '0px 4px 12px 0px rgba(64,33,20,0.08)',
                  overflow: 'hidden',
                }}
                data-node-id="0:339"
                data-name="Chọn frame"
              >
                <div
                  style={{
                    position: 'absolute',
                    left: 30,
                    right: 26,
                    top: hasMixedOrientations ? 14 : 20,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    color: '#653125',
                  }}
                  data-node-id="0:340"
                >
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Film size={24} strokeWidth={1.9} aria-hidden="true" />
                      <p
                        style={{
                          fontFamily: 'var(--font-sans)',
                          fontWeight: 500,
                          fontSize: 28,
                          lineHeight: 1.3,
                          color: '#653125',
                        }}
                      >
                        Chọn frame
                      </p>
                    </div>
                    <span
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontWeight: 400,
                        fontSize: 15,
                        lineHeight: 1.3,
                        color: '#947768',
                      }}
                    >
                      Lướt để xem thêm frame
                    </span>
                  </div>

                  {allThemes.length > 0 && (
                    <button
                      type="button"
                      className="interactive-btn"
                      data-expand-frames-btn="true"
                      aria-label="Mở rộng xem tất cả frame"
                      onClick={() => setIsFrameExpandOpen(true)}
                      style={{
                        height: 36,
                        padding: '0 14px',
                        borderRadius: 999,
                        background: '#fdf5ed',
                        border: '1.5px solid #dfd0c4',
                        color: '#653125',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 7,
                        fontFamily: 'var(--font-sans)',
                        fontWeight: 500,
                        fontSize: 15,
                        cursor: 'pointer',
                      }}
                    >
                      <Maximize2 size={15} strokeWidth={2.1} />
                      <span>Mở rộng</span>
                    </button>
                  )}
                </div>

                {hasMixedOrientations ? (
                  <div
                    style={{
                      position: 'absolute',
                      left: 26,
                      right: 26,
                      top: 58,
                      bottom: 14,
                      display: 'flex',
                      alignItems: 'stretch',
                    }}
                  >
                    {/* Cột trái (6 phần): Frame dọc — xếp theo chiều ngang, phóng lớn +10%, nút < > tách ngoài vùng cuộn */}
                    <div
                      style={{
                        flex: 6.1,
                        minWidth: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        paddingRight: 16,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '0 4px 7px',
                          marginBottom: 4,
                          borderBottom: !isLandscapeSelected
                            ? '1.5px solid rgba(101, 49, 37, 0.28)'
                            : '1px solid #f0e6de',
                          flexShrink: 0,
                          transition: 'border-color 0.2s ease',
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: '50%',
                            background: !isLandscapeSelected ? '#653125' : '#d6c3b5',
                            transition: 'background-color 0.2s ease',
                            flexShrink: 0,
                          }}
                        />
                        <span
                          style={{
                            fontFamily: 'var(--font-sans)',
                            fontWeight: !isLandscapeSelected ? 600 : 500,
                            fontSize: 17,
                            lineHeight: 1.2,
                            color: !isLandscapeSelected ? '#653125' : '#8a6d5e',
                          }}
                        >
                          Frame dọc
                        </span>
                      </div>

                      <div
                        style={{
                          flex: 1,
                          minHeight: 0,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                        }}
                      >
                        <button
                          type="button"
                          className="interactive-btn"
                          aria-label="Cuộn frame dọc sang trái"
                          onClick={() =>
                            portraitTrackRef.current?.scrollBy({ left: -244, behavior: 'smooth' })
                          }
                          style={{
                            flexShrink: 0,
                            width: 34,
                            height: 34,
                            borderRadius: '50%',
                            background: '#ffffff',
                            border: '1.5px solid #e6d9cf',
                            boxShadow: '0 2px 6px rgba(101,49,37,0.08)',
                            color: '#653125',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          <ChevronLeft size={19} strokeWidth={2} />
                        </button>

                        <div
                          ref={portraitTrackRef}
                          className="reference-frame-track"
                          data-frame-row="portrait"
                          style={{
                            flex: 1,
                            minWidth: 0,
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 18,
                            overflowX: 'auto',
                            overflowY: 'hidden',
                            padding: '12px 10px',
                            scrollBehavior: 'smooth',
                          }}
                        >
                          {portraitThemes.map(({ theme, actualIdx }) => {
                            const isSelected = actualIdx === selectedFrameIdx;
                            return (
                              <div
                                key={theme.id}
                                data-frame-idx={actualIdx}
                                data-orientation="portrait"
                                data-selected={isSelected ? 'true' : 'false'}
                                className={`interactive-card ${isSelected ? 'brush-border-brown' : ''}`}
                                onClick={() => setSelectedFrameIdx(actualIdx)}
                                style={{
                                  position: 'relative',
                                  flexShrink: 0,
                                  width: 104,
                                  height: 280,
                                  borderRadius: 12,
                                  background: isSelected ? '#fdf5ed' : 'transparent',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  padding: 7,
                                  transition: 'background-color 0.2s ease',
                                }}
                              >
                                <div
                                  style={{
                                    width: 86,
                                    aspectRatio: '1200 / 3616',
                                    height: 'auto',
                                    background: theme.overlayUrl ? '#faf6f0' : (theme.bgColor || '#ffffff'),
                                    borderRadius: 6,
                                    border: '1px solid #e5d9cf',
                                    boxShadow: '0 2px 6px rgba(64,33,20,0.08)',
                                    overflow: 'hidden',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                  }}
                                >
                                  {theme.overlayUrl ? (
                                    <img
                                      alt={theme.name}
                                      src={theme.overlayUrl}
                                      style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'contain',
                                        display: 'block',
                                      }}
                                    />
                                  ) : null}
                                </div>

                                {isSelected && (
                                  <div
                                    style={{
                                      position: 'absolute',
                                      right: -6,
                                      top: -6,
                                      width: 26,
                                      height: 26,
                                      pointerEvents: 'none',
                                      zIndex: 20,
                                    }}
                                    data-node-id="0:345"
                                  >
                                    <img
                                      alt=""
                                      src={`${REFERENCE_ASSET_BASE}f_frame6.svg`}
                                      style={{
                                        width: '100%',
                                        height: '100%',
                                        display: 'block',
                                      }}
                                    />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          className="interactive-btn"
                          aria-label="Cuộn frame dọc sang phải"
                          onClick={() =>
                            portraitTrackRef.current?.scrollBy({ left: 244, behavior: 'smooth' })
                          }
                          style={{
                            flexShrink: 0,
                            width: 34,
                            height: 34,
                            borderRadius: '50%',
                            background: '#ffffff',
                            border: '1.5px solid #e6d9cf',
                            boxShadow: '0 2px 6px rgba(101,49,37,0.08)',
                            color: '#653125',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          <ChevronRight size={19} strokeWidth={2} />
                        </button>
                      </div>
                    </div>

                    {/* Đường dọc mảnh ngăn cách giữa Frame dọc và Frame ngang */}
                    <div
                      aria-hidden="true"
                      style={{
                        width: 1,
                        alignSelf: 'stretch',
                        margin: '32px 0 8px 0',
                        borderLeft: '1.5px solid #eaded5',
                        flexShrink: 0,
                      }}
                    />

                    {/* Cột phải (4 phần): Frame ngang — xếp dọc + thanh cuộn riêng bên phải không đè frame */}
                    <div
                      style={{
                        flex: 3.9,
                        minWidth: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        paddingLeft: 16,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '0 4px 7px',
                          marginBottom: 4,
                          borderBottom: isLandscapeSelected
                            ? '1.5px solid rgba(101, 49, 37, 0.28)'
                            : '1px solid #f0e6de',
                          flexShrink: 0,
                          transition: 'border-color 0.2s ease',
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: '50%',
                            background: isLandscapeSelected ? '#653125' : '#d6c3b5',
                            transition: 'background-color 0.2s ease',
                            flexShrink: 0,
                          }}
                        />
                        <span
                          style={{
                            fontFamily: 'var(--font-sans)',
                            fontWeight: isLandscapeSelected ? 600 : 500,
                            fontSize: 17,
                            lineHeight: 1.2,
                            color: isLandscapeSelected ? '#653125' : '#8a6d5e',
                          }}
                        >
                          Frame ngang
                        </span>
                      </div>

                      <div
                        style={{
                          flex: 1,
                          minHeight: 0,
                          display: 'flex',
                          alignItems: 'stretch',
                          gap: 10,
                        }}
                      >
                        <div
                          ref={landscapeTrackRef}
                          className="reference-frame-track"
                          data-frame-row="landscape"
                          onScroll={syncLandscapeScrollbar}
                          style={{
                            flex: 1,
                            minWidth: 0,
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 10,
                            overflowY: 'auto',
                            overflowX: 'hidden',
                            padding: '10px 10px 12px 6px',
                            scrollBehavior: 'smooth',
                          }}
                        >
                          {landscapeThemes.map(({ theme, actualIdx }) => {
                            const isSelected = actualIdx === selectedFrameIdx;
                            return (
                              <div
                                key={theme.id}
                                data-frame-idx={actualIdx}
                                data-orientation="landscape"
                                data-selected={isSelected ? 'true' : 'false'}
                                className={`interactive-card ${isSelected ? 'brush-border-brown' : ''}`}
                                onClick={() => setSelectedFrameIdx(actualIdx)}
                                style={{
                                  position: 'relative',
                                  flexShrink: 0,
                                  width: '100%',
                                  maxWidth: 292,
                                  borderRadius: 12,
                                  background: isSelected ? '#fdf5ed' : 'transparent',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  padding: 8,
                                  transition: 'background-color 0.2s ease',
                                }}
                              >
                                <div
                                  style={{
                                    width: '100%',
                                    aspectRatio: '3616 / 1200',
                                    height: 'auto',
                                    background: theme.overlayUrl ? '#faf6f0' : (theme.bgColor || '#ffffff'),
                                    borderRadius: 6,
                                    border: '1px solid #e5d9cf',
                                    boxShadow: '0 2px 6px rgba(64,33,20,0.08)',
                                    overflow: 'hidden',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                >
                                  {theme.overlayUrl ? (
                                    <img
                                      alt={theme.name}
                                      src={theme.overlayUrl}
                                      style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'contain',
                                        display: 'block',
                                      }}
                                    />
                                  ) : null}
                                </div>

                                {isSelected && (
                                  <div
                                    style={{
                                      position: 'absolute',
                                      right: -6,
                                      top: -6,
                                      width: 26,
                                      height: 26,
                                      pointerEvents: 'none',
                                      zIndex: 20,
                                    }}
                                    data-node-id="0:345"
                                  >
                                    <img
                                      alt=""
                                      src={`${REFERENCE_ASSET_BASE}f_frame6.svg`}
                                      style={{
                                        width: '100%',
                                        height: '100%',
                                        display: 'block',
                                      }}
                                    />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Thanh cuộn dọc tách riêng để điều hướng Frame ngang rõ ràng và không đè thumbnail */}
                        <div
                          data-scrollbar="landscape"
                          style={{
                            flexShrink: 0,
                            width: 24,
                            margin: '8px 0',
                            borderRadius: 999,
                            background: '#f7f1eb',
                            border: '1px solid #e9ddd3',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '4px 0',
                          }}
                        >
                          <button
                            type="button"
                            className="interactive-btn"
                            aria-label="Cuộn frame ngang lên"
                            onClick={() =>
                              landscapeTrackRef.current?.scrollBy({ top: -118, behavior: 'smooth' })
                            }
                            style={{
                              width: 20,
                              height: 20,
                              border: 'none',
                              background: 'transparent',
                              color: '#785c4f',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              flexShrink: 0,
                              padding: 0,
                            }}
                          >
                            <ChevronUp size={15} strokeWidth={2.2} />
                          </button>

                          <div
                            style={{
                              position: 'relative',
                              flex: 1,
                              width: 8,
                              margin: '4px 0',
                              borderRadius: 999,
                              background: '#ece2d9',
                              overflow: 'hidden',
                            }}
                          >
                            <div
                              style={{
                                position: 'absolute',
                                left: 0,
                                right: 0,
                                top: `${landscapeScrollMetrics.thumbTopPct}%`,
                                height: `${landscapeScrollMetrics.thumbHeightPct}%`,
                                borderRadius: 999,
                                background: '#a7988f',
                                transition: 'top 0.12s ease-out, height 0.12s ease-out',
                              }}
                            />
                          </div>

                          <button
                            type="button"
                            className="interactive-btn"
                            aria-label="Cuộn frame ngang xuống"
                            onClick={() =>
                              landscapeTrackRef.current?.scrollBy({ top: 118, behavior: 'smooth' })
                            }
                            style={{
                              width: 20,
                              height: 20,
                              border: 'none',
                              background: 'transparent',
                              color: '#785c4f',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              flexShrink: 0,
                              padding: 0,
                            }}
                          >
                            <ChevronDown size={15} strokeWidth={2.2} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : props.themes && props.themes.length > 0 ? (() => {
                  const total = props.themes.length;
                  return (
                    <div
                      style={{
                        position: 'absolute',
                        left: 24,
                        right: 24,
                        top: 66,
                        bottom: 16,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                      }}
                    >
                      <button
                        type="button"
                        className="interactive-btn"
                        aria-label="Frame trước"
                        onClick={() =>
                          setSelectedFrameIdx((i) => (i - 1 + total) % total)
                        }
                        style={{
                          flexShrink: 0,
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          background: '#ffffff',
                          border: '1.5px solid #e6d9cf',
                          boxShadow: '0 2px 6px rgba(101,49,37,0.08)',
                          color: '#653125',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                        data-node-id="0:359"
                      >
                        <ChevronLeft size={20} strokeWidth={2} />
                      </button>

                      <div
                        ref={frameTrackRef}
                        className="reference-frame-track"
                        style={{
                          flex: 1,
                          minWidth: 0,
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 16,
                          overflowX: 'auto',
                          overflowY: 'hidden',
                          padding: '14px 12px',
                          scrollBehavior: 'smooth',
                        }}
                      >
                        {props.themes.map((theme, actualIdx) => {
                          const isSelected = actualIdx === selectedFrameIdx;
                          const isLandscape = theme.orientation === 'landscape';
                          const slotWidth = isLandscape ? 248 : theme.is2x6 ? 112 : 128;
                          const cardWidth = isLandscape ? 218 : theme.is2x6 ? 70 : 104;
                          const cardAspect = isLandscape
                            ? '3616 / 1200'
                            : theme.is2x6
                              ? '1200 / 3616'
                              : '2 / 3';
                          return (
                            <div
                              key={theme.id}
                              data-frame-idx={actualIdx}
                              data-orientation={isLandscape ? 'landscape' : 'portrait'}
                              data-selected={isSelected ? 'true' : 'false'}
                              className={`interactive-card ${isSelected ? 'brush-border-brown' : ''}`}
                              onClick={() => setSelectedFrameIdx(actualIdx)}
                              style={{
                                position: 'relative',
                                flexShrink: 0,
                                width: slotWidth,
                                height: isLandscape ? 148 : 230,
                                borderRadius: 14,
                                background: isSelected ? '#fdf5ed' : 'transparent',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: isLandscape ? 10 : 0,
                                padding: isLandscape ? '12px 14px' : '8px',
                                transition: 'background-color 0.2s ease',
                              }}
                            >
                              <div
                                style={{
                                  width: cardWidth,
                                  aspectRatio: cardAspect,
                                  height: 'auto',
                                  background: theme.overlayUrl ? '#faf6f0' : (theme.bgColor || '#ffffff'),
                                  borderRadius: isLandscape ? 6 : 8,
                                  border: '1px solid #e5d9cf',
                                  overflow: 'hidden',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                {theme.overlayUrl ? (
                                  <img
                                    alt={theme.name}
                                    src={theme.overlayUrl}
                                    style={{
                                      width: '100%',
                                      height: '100%',
                                      objectFit: 'contain',
                                      display: 'block',
                                    }}
                                  />
                                ) : null}
                              </div>

                              {isSelected && (
                                <div
                                  style={{
                                    position: 'absolute',
                                    right: -8,
                                    top: -8,
                                    width: 32,
                                    height: 32,
                                    pointerEvents: 'none',
                                    zIndex: 20,
                                  }}
                                  data-node-id="0:345"
                                >
                                  <img
                                    alt=""
                                    src={`${REFERENCE_ASSET_BASE}f_frame6.svg`}
                                    style={{
                                      width: '100%',
                                      height: '100%',
                                      display: 'block',
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        className="interactive-btn"
                        aria-label="Frame tiếp theo"
                        onClick={() =>
                          setSelectedFrameIdx((i) => (i + 1) % total)
                        }
                        style={{
                          flexShrink: 0,
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          background: '#ffffff',
                          border: '1.5px solid #e6d9cf',
                          boxShadow: '0 2px 6px rgba(101,49,37,0.08)',
                          color: '#653125',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                        data-node-id="0:361"
                      >
                        <ChevronRight size={20} strokeWidth={2} />
                      </button>
                    </div>
                  );
                })() : (
                <>
                <div
                  className="brush-border-brown"
                  style={{
                    position: 'absolute',
                    left: 92 + selectedFrameIdx * 148,
                    top: 70,
                    width: 100,
                    height: 230,
                    background: '#fdf5ed',
                    borderRadius: 14,
                    transition: 'left 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  data-node-id="0:343"
                />

                {FRAME_OPTIONS.map((frame, idx) => {
                  const isSelected = idx === selectedFrameIdx;
                  return (
                    <React.Fragment key={frame.id}>
                      <div
                        className="interactive-card"
                        onClick={() => setSelectedFrameIdx(idx)}
                        style={{
                          position: 'absolute',
                          left: frame.left,
                          top: 78,
                          width: 84,
                          height: 214,
                          borderRadius: 8,
                          overflow: 'hidden',
                        }}
                      >
                        <img
                          alt={frame.name}
                          src={`${REFERENCE_ASSET_BASE}f_sprite.png`}
                          style={{
                            position: 'absolute',
                            maxWidth: 'none',
                            ...frame.spriteStyle,
                          }}
                        />
                      </div>
                      <p
                        onClick={() => setSelectedFrameIdx(idx)}
                        style={{
                          position: 'absolute',
                          left: frame.labelCenter,
                          top: 305,
                          width: 130,
                          transform: 'translateX(-50%)',
                          fontFamily: 'var(--font-sans)',
                          fontWeight: isSelected ? 600 : 400,
                          fontSize: 20,
                          lineHeight: 1.4,
                          color: '#653125',
                          textAlign: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        {frame.name}
                      </p>
                    </React.Fragment>
                  );
                })}

                <div
                  style={{
                    position: 'absolute',
                    left: 173.28 + selectedFrameIdx * 148,
                    top: 62,
                    width: 32,
                    height: 32,
                    transition: 'left 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
                    pointerEvents: 'none',
                    zIndex: 20,
                  }}
                  data-node-id="0:345"
                >
                  <img
                    alt=""
                    src={`${REFERENCE_ASSET_BASE}f_frame6.svg`}
                    style={{
                      width: '100%',
                      height: '100%',
                      display: 'block',
                    }}
                  />
                </div>

                <button
                  type="button"
                  className="interactive-btn"
                  onClick={() =>
                    setSelectedFrameIdx(
                      (i) =>
                        (i - 1 + FRAME_OPTIONS.length) % FRAME_OPTIONS.length
                    )
                  }
                  style={{
                    position: 'absolute',
                    left: 22,
                    top: 169,
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    background: '#fdf5ed',
                    border: 'none',
                    fontFamily: 'var(--font-sans)',
                    fontSize: 32,
                    color: '#653125',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                  data-node-id="0:359"
                >
                  ‹
                </button>

                <button
                  type="button"
                  className="interactive-btn"
                  onClick={() =>
                    setSelectedFrameIdx((i) => (i + 1) % FRAME_OPTIONS.length)
                  }
                  style={{
                    position: 'absolute',
                    left: 966,
                    top: 169,
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    background: '#fdf5ed',
                    border: 'none',
                    fontFamily: 'var(--font-sans)',
                    fontSize: 32,
                    color: '#653125',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                  data-node-id="0:361"
                >
                  ›
                </button>
                </>
                )}
              </div>

              {/* Right Bottom Card: Chọn filter */}
              <div
                className="brush-border-brown"
                style={{
                  position: 'absolute',
                  left: 780,
                  top: hasMixedOrientations ? 684 : 656,
                  width: 1030,
                  height: hasMixedOrientations ? 188 : 196,
                  background: '#ffffff',
                  borderRadius: 20,
                  boxShadow: '0px 4px 12px 0px rgba(64,33,20,0.08)',
                  overflow: 'hidden',
                }}
                data-node-id="0:363"
                data-name="Chọn filter"
              >
                <p
                  style={{
                    position: 'absolute',
                    left: 33,
                    top: hasMixedOrientations ? 22 : 30.16,
                    width: 800,
                    fontFamily: 'var(--font-sans)',
                    fontSize: 30,
                    lineHeight: 1.4,
                    color: '#653125',
                  }}
                  data-node-id="0:364"
                >
                  Chọn filter
                </p>

                <div
                  style={{
                    position: 'absolute',
                    left: 33,
                    top: hasMixedOrientations ? 80 : 89.31,
                    width: 924,
                    height: 64,
                    display: 'flex',
                    gap: 36,
                    alignItems: 'center',
                  }}
                  data-node-id="0:366"
                >
                  {FILTER_OPTIONS.map((filter, idx) => {
                    const isSelected = idx === selectedFilterIdx;
                    const filterRowIds = ['0:367', '0:371', '0:374'];
                    const swatchNodeIds = ['13:1734', '13:1730', '13:1726'];
                    return (
                      <div
                        key={filter.id}
                        onClick={() => setSelectedFilterIdx(idx)}
                        style={{
                          width: 255,
                          height: 64,
                          display: 'flex',
                          gap: 16,
                          alignItems: 'center',
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                        data-node-id={filterRowIds[idx]}
                      >
                        <div
                          style={{
                            position: 'relative',
                            width: 72,
                            height: 72,
                            flexShrink: 0,
                          }}
                          data-node-id={swatchNodeIds[idx]}
                          data-name={filter.name}
                        >
                          {isSelected ? (
                            idx === 0 ? (
                              <img
                                alt=""
                                src={filter.selectedSvg}
                                style={{
                                  width: '100%',
                                  height: '100%',
                                  display: 'block',
                                }}
                              />
                            ) : (
                              <>
                                <div
                                  style={{
                                    position: 'absolute',
                                    left: '50%',
                                    top: '50%',
                                    transform: 'translate(-50%, -50%)',
                                    width: 66.6,
                                    height: 66.6,
                                    borderRadius: 33.3,
                                    border: `3.6px solid ${filter.ringColor}`,
                                  }}
                                />
                                <div
                                  style={{
                                    position: 'absolute',
                                    left: 7.2,
                                    top: 7.2,
                                    width: 57.6,
                                    height: 57.6,
                                  }}
                                >
                                  <img
                                    alt=""
                                    src={filter.selectedSvg}
                                    style={{
                                      width: '100%',
                                      height: '100%',
                                      display: 'block',
                                    }}
                                  />
                                </div>
                              </>
                            )
                          ) : (
                            <div
                              style={{
                                position: 'absolute',
                                left: 7.2,
                                top: 7.2,
                                width: 57.6,
                                height: 57.6,
                                borderRadius: 28.8,
                                background: filter.swatchColor,
                              }}
                            />
                          )}
                        </div>
                        <p
                          style={{
                            fontFamily: 'var(--font-sans)',
                            fontWeight: 400,
                            fontSize: 24,
                            lineHeight: 1.4,
                            color: '#653125',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {filter.name}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
              </>
              );
              })()}
            </div>

            <div className="bottom-bar-adaptive">
              <div
                className="nav-pill-btn"
                style={{ visibility: 'hidden', pointerEvents: 'none' }}
                aria-hidden="true"
                data-node-id="0:378"
              />

              <button
                type="button"
                className="nav-pill-btn interactive-btn"
                onClick={() => setScreen('printing')}
                data-node-id="0:381"
              >
                <div className="nav-pill-oval" data-node-id="0:382">
                  <img alt="" src={`${REFERENCE_ASSET_BASE}f_ellipse3.svg`} />
                </div>
                <span
                  className="nav-pill-label"
                  style={{ color: '#f7f8e0' }}
                  data-node-id="0:383"
                >
                  tiếp tục
                </span>
              </button>
            </div>

            {/* Popup mở rộng xem toàn bộ các frame kích thước lớn (cuộn từ trên xuống dưới, làm mờ phần màn hình còn lại) */}
            {isFrameExpandOpen &&
              screen === 'frame-filter' &&
              props.themes &&
              props.themes.length > 0 &&
              (() => {
                const allModalThemes = props.themes;
                const modalPortraits = allModalThemes
                  .map((theme, actualIdx) => ({ theme, actualIdx }))
                  .filter((item) => item.theme.orientation !== 'landscape');
                const modalLandscapes = allModalThemes
                  .map((theme, actualIdx) => ({ theme, actualIdx }))
                  .filter((item) => item.theme.orientation === 'landscape');
                const modalHasMixed =
                  modalPortraits.length > 0 && modalLandscapes.length > 0;

                const handlePickFromModal = (actualIdx: number) => {
                  setSelectedFrameIdx(actualIdx);
                  setIsFrameExpandOpen(false);
                };

                return (
                  <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Tất cả khung ảnh"
                    data-expand-frames-modal="true"
                    onClick={() => setIsFrameExpandOpen(false)}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      zIndex: 120,
                      background: 'rgba(38, 19, 13, 0.42)',
                      backdropFilter: 'blur(10px)',
                      WebkitBackdropFilter: 'blur(10px)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: 44,
                    }}
                  >
                    <div
                      className="brush-border-brown"
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        position: 'relative',
                        width: '100%',
                        maxWidth: 1520,
                        height: '100%',
                        maxHeight: 920,
                        borderRadius: 28,
                        background: '#fdf5ed',
                        boxShadow: '0 24px 64px rgba(38, 19, 13, 0.30)',
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          padding: '22px 32px 18px',
                          borderBottom: '1.5px solid #eaded5',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexShrink: 0,
                          background: '#ffffff',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <Film size={26} strokeWidth={1.9} color="#653125" aria-hidden="true" />
                            <h2
                              style={{
                                fontFamily: 'var(--font-serif)',
                                fontWeight: 600,
                                fontSize: 32,
                                letterSpacing: '-1.2px',
                                color: '#653125',
                                margin: 0,
                              }}
                            >
                              Tất cả khung ảnh
                            </h2>
                          </div>
                          <span
                            style={{
                              fontFamily: 'var(--font-sans)',
                              fontSize: 16,
                              color: '#8a6d5e',
                            }}
                          >
                            Chạm vào khung để chọn
                          </span>
                        </div>

                        <button
                          type="button"
                          className="interactive-btn"
                          data-close-expand-frames-btn="true"
                          aria-label="Đóng xem tất cả frame"
                          onClick={() => setIsFrameExpandOpen(false)}
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: '50%',
                            background: '#fdf5ed',
                            border: '1.5px solid #dfd0c4',
                            color: '#653125',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          <X size={22} strokeWidth={2.2} />
                        </button>
                      </div>

                      <div
                        className="reference-frame-track-y"
                        data-expand-frames-scroll="true"
                        style={{
                          flex: 1,
                          minHeight: 0,
                          overflowY: 'auto',
                          overflowX: 'hidden',
                          padding: '26px 36px 36px',
                        }}
                      >
                        {modalHasMixed ? (
                          <>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                marginBottom: 16,
                              }}
                            >
                              <span
                                aria-hidden="true"
                                style={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: '50%',
                                  background: '#653125',
                                }}
                              />
                              <h3
                                style={{
                                  fontFamily: 'var(--font-sans)',
                                  fontWeight: 600,
                                  fontSize: 20,
                                  color: '#653125',
                                  margin: 0,
                                }}
                              >
                                Frame dọc
                              </h3>
                            </div>

                            <div
                              style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
                                gap: 20,
                              }}
                            >
                              {modalPortraits.map(({ theme, actualIdx }) => {
                                const isSelected = actualIdx === selectedFrameIdx;
                                return (
                                  <div
                                    key={theme.id}
                                    data-modal-frame-idx={actualIdx}
                                    data-modal-selected={isSelected ? 'true' : 'false'}
                                    className={`interactive-card ${isSelected ? 'brush-border-brown' : ''}`}
                                    onClick={() => handlePickFromModal(actualIdx)}
                                    style={{
                                      position: 'relative',
                                      borderRadius: 16,
                                      background: isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.58)',
                                      border: isSelected ? 'none' : '1px solid #eaded5',
                                      padding: 14,
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      transition: 'background-color 0.2s ease, transform 0.2s ease',
                                    }}
                                  >
                                    <div
                                      style={{
                                        width: '100%',
                                        maxWidth: 146,
                                        aspectRatio: '1200 / 3616',
                                        background: theme.overlayUrl ? '#faf6f0' : (theme.bgColor || '#ffffff'),
                                        borderRadius: 8,
                                        border: '1px solid #e5d9cf',
                                        boxShadow: '0 4px 12px rgba(64,33,20,0.10)',
                                        overflow: 'hidden',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                      }}
                                    >
                                      {theme.overlayUrl ? (
                                        <img
                                          alt={theme.name}
                                          src={theme.overlayUrl}
                                          style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'contain',
                                            display: 'block',
                                          }}
                                        />
                                      ) : null}
                                    </div>

                                    {isSelected && (
                                      <div
                                        style={{
                                          position: 'absolute',
                                          right: -8,
                                          top: -8,
                                          width: 32,
                                          height: 32,
                                          pointerEvents: 'none',
                                          zIndex: 20,
                                        }}
                                      >
                                        <img
                                          alt=""
                                          src={`${REFERENCE_ASSET_BASE}f_frame6.svg`}
                                          style={{ width: '100%', height: '100%', display: 'block' }}
                                        />
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            <div
                              aria-hidden="true"
                              style={{
                                borderTop: '1.5px solid #eaded5',
                                margin: '28px 0 24px',
                              }}
                            />

                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                marginBottom: 16,
                              }}
                            >
                              <span
                                aria-hidden="true"
                                style={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: '50%',
                                  background: '#653125',
                                }}
                              />
                              <h3
                                style={{
                                  fontFamily: 'var(--font-sans)',
                                  fontWeight: 600,
                                  fontSize: 20,
                                  color: '#653125',
                                  margin: 0,
                                }}
                              >
                                Frame ngang
                              </h3>
                            </div>

                            <div
                              style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                                gap: 22,
                              }}
                            >
                              {modalLandscapes.map(({ theme, actualIdx }) => {
                                const isSelected = actualIdx === selectedFrameIdx;
                                return (
                                  <div
                                    key={theme.id}
                                    data-modal-frame-idx={actualIdx}
                                    data-modal-selected={isSelected ? 'true' : 'false'}
                                    className={`interactive-card ${isSelected ? 'brush-border-brown' : ''}`}
                                    onClick={() => handlePickFromModal(actualIdx)}
                                    style={{
                                      position: 'relative',
                                      borderRadius: 16,
                                      background: isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.58)',
                                      border: isSelected ? 'none' : '1px solid #eaded5',
                                      padding: 14,
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      transition: 'background-color 0.2s ease, transform 0.2s ease',
                                    }}
                                  >
                                    <div
                                      style={{
                                        width: '100%',
                                        aspectRatio: '3616 / 1200',
                                        background: theme.overlayUrl ? '#faf6f0' : (theme.bgColor || '#ffffff'),
                                        borderRadius: 8,
                                        border: '1px solid #e5d9cf',
                                        boxShadow: '0 4px 12px rgba(64,33,20,0.10)',
                                        overflow: 'hidden',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                      }}
                                    >
                                      {theme.overlayUrl ? (
                                        <img
                                          alt={theme.name}
                                          src={theme.overlayUrl}
                                          style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'contain',
                                            display: 'block',
                                          }}
                                        />
                                      ) : null}
                                    </div>

                                    {isSelected && (
                                      <div
                                        style={{
                                          position: 'absolute',
                                          right: -8,
                                          top: -8,
                                          width: 32,
                                          height: 32,
                                          pointerEvents: 'none',
                                          zIndex: 20,
                                        }}
                                      >
                                        <img
                                          alt=""
                                          src={`${REFERENCE_ASSET_BASE}f_frame6.svg`}
                                          style={{ width: '100%', height: '100%', display: 'block' }}
                                        />
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </>
                        ) : (
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                              gap: 24,
                            }}
                          >
                            {allModalThemes.map((theme, actualIdx) => {
                              const isSelected = actualIdx === selectedFrameIdx;
                              const isLandscape = theme.orientation === 'landscape';
                              const aspect = isLandscape
                                ? '3616 / 1200'
                                : theme.is2x6
                                  ? '1200 / 3616'
                                  : '2 / 3';
                              return (
                                <div
                                  key={theme.id}
                                  data-modal-frame-idx={actualIdx}
                                  data-modal-selected={isSelected ? 'true' : 'false'}
                                  className={`interactive-card ${isSelected ? 'brush-border-brown' : ''}`}
                                  onClick={() => handlePickFromModal(actualIdx)}
                                  style={{
                                    position: 'relative',
                                    borderRadius: 16,
                                    background: isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.58)',
                                    border: isSelected ? 'none' : '1px solid #eaded5',
                                    padding: 16,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                >
                                  <div
                                    style={{
                                      width: '100%',
                                      maxWidth: 240,
                                      aspectRatio: aspect,
                                      background: theme.overlayUrl ? '#faf6f0' : (theme.bgColor || '#ffffff'),
                                      borderRadius: 8,
                                      border: '1px solid #e5d9cf',
                                      boxShadow: '0 4px 12px rgba(64,33,20,0.10)',
                                      overflow: 'hidden',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                    }}
                                  >
                                    {theme.overlayUrl ? (
                                      <img
                                        alt={theme.name}
                                        src={theme.overlayUrl}
                                        style={{
                                          width: '100%',
                                          height: '100%',
                                          objectFit: 'contain',
                                          display: 'block',
                                        }}
                                      />
                                    ) : null}
                                  </div>

                                  {isSelected && (
                                    <div
                                      style={{
                                        position: 'absolute',
                                        right: -8,
                                        top: -8,
                                        width: 32,
                                        height: 32,
                                        pointerEvents: 'none',
                                        zIndex: 20,
                                      }}
                                    >
                                      <img
                                        alt=""
                                        src={`${REFERENCE_ASSET_BASE}f_frame6.svg`}
                                        style={{ width: '100%', height: '100%', display: 'block' }}
                                      />
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}

            {/* ============================================================
                SCREEN 7 OVERLAY: ĐANG IN ẢNH (node-id="10:23", Loading Screen "11:94")
                With Bouncing Ball Star Loading Animation
            ============================================================ */}
            {screen === 'printing' && (
              <div
                onClick={() => props.finishReady && props.onFinish?.()}
                aria-label="Trạng thái in ảnh"
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(0, 0, 0, 0.7)',
                  zIndex: 45,
                }}
                data-node-id="10:91"
              >
                <div
                  className="brush-border-cream"
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    position: 'absolute',
                    left: 'calc(50% + 0.28px)',
                    top: 'calc(50% - 0.45px)',
                    transform: 'translate(-50%, -50%)',
                    width: 576,
                    height: 466,
                    background: '#653125',
                    borderRadius: 20,
                    boxShadow: '0px 4px 20px -4px rgba(0, 0, 0, 0.25)',
                    overflow: 'hidden',
                  }}
                  data-node-id="11:94"
                  data-name="Loading Screen"
                >
                  {/* Paper Grit Texture inside Loading Screen */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 'calc(50% - 0.28px)',
                      top: -308.91,
                      transform: 'translateX(-50%)',
                      width: 1919.068,
                      height: 1080,
                      mixBlendMode: 'color-burn',
                      opacity: 0.22,
                      pointerEvents: 'none',
                    }}
                    data-node-id="13:1670"
                    data-name="AP-Paper-Grit-05"
                  >
                    <img
                      alt=""
                      src={`${REFERENCE_ASSET_BASE}ap_paper_grit.png`}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        objectPosition: 'bottom',
                        display: 'block',
                      }}
                    />
                  </div>

                  {/* Loading Text */}
                  <p
                    style={{
                      position: 'absolute',
                      left: 286,
                      top: 318.92,
                      transform: 'translateX(-50%)',
                      width: 576,
                      fontFamily: 'var(--font-serif)',
                      fontWeight: 600,
                      fontSize: 42,
                      letterSpacing: '-2.94px',
                      lineHeight: 'normal',
                      color: '#f6f3e8',
                      textAlign: 'center',
                    }}
                    data-node-id="11:150"
                  >
                    Đang in ảnh của bạn...
                  </p>

                  {/* Hero Animated Bouncing Blue Star ("bouncing ball animation") */}
                  <div
                    className="bouncing-loading-star"
                    data-node-id="11:152"
                    data-name="Bouncing Loading Star"
                  >
                    <img
                      alt=""
                      src={`${REFERENCE_ASSET_BASE}p_loading_star.svg`}
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'block',
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {props.delivery}
      {props.status && <div className="reference-operation-status" role="status">{props.status}</div>}
    </div>
  );
}
