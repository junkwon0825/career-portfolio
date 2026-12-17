/** 목록용 썸네일: 실제 실행 화면이 있으면 그 사진, 없으면 발표자료 슬라이드 */
import type { ImageMetadata } from 'astro';
import carla from '../assets/projects/carla-brake.png';
import lane from '../assets/projects/lane-best-overlay.jpg';
import council from '../assets/home/council-dashboard.jpg';
import mini from '../assets/home/mini-car-hardware.png';
import factory from '../assets/home/smart-factory-unity.jpg';
import { slideSrc, type Work } from '../data/works';

const ASSET: Record<string, { img: ImageMetadata; alt: string }> = {
  'carla-npu-autonomous-driving': { img: carla, alt: 'CARLA 곡선 주행 중 선행 차량을 탐지하고 AEB 제동이 걸린 화면' },
  'lane-segmentation': { img: lane, alt: '고속도로 주행 영상 위에 U-Net 차선 분할 예측을 겹친 프레임' },
  'council-minutes-ai': { img: council, alt: 'Council Issue Radar 웹 대시보드 (합성 데이터 데모)' },
  'lka-control': { img: mini, alt: 'Raspberry Pi 5와 카메라를 얹은 1/10 스케일 미니카' },
  'smart-factory': { img: factory, alt: 'Unity로 만든 스마트팩토리 디지털 트윈의 조립 라인' },
};
/** 실행 화면이 없는 작업은 대표 슬라이드 번호 */
const SLIDE: Record<string, number> = { 'port-vessel-matching': 5, 'npu-study': 29 };

export type Thumb = { kind: 'asset'; img: ImageMetadata; alt: string } | { kind: 'slide'; src: string; alt: string };
export function thumbOf(w: Work): Thumb {
  const a = ASSET[w.slug];
  if (a) return { kind: 'asset', ...a };
  const n = SLIDE[w.slug] ?? 1;
  return { kind: 'slide', src: slideSrc(w.deck.id, n), alt: `${w.title} 발표자료 슬라이드` };
}
