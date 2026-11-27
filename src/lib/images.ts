import type { ImageMetadata } from 'astro';
import carlaBrake from '../assets/projects/carla-brake.png';
import laneOverlay from '../assets/projects/lane-overlay.png';
import miniCar from '../assets/projects/mini-car.jpg';
import lkaScenarios from '../assets/projects/lka-scenarios.png';

/** career.yaml 의 web.image 키 → 실제 프로젝트 결과 이미지 */
export const PROJECT_IMAGES: Record<string, { src: ImageMetadata; alt: string }> = {
  'carla-brake': {
    src: carlaBrake,
    alt: 'CARLA 곡선 주행 중 선행 차량을 탐지하고 AEB 제동이 걸린 화면. 탐지 box, 차선 추정선, 지연·TTC 오버레이가 표시됨',
  },
  'lane-overlay': {
    src: laneOverlay,
    alt: '고속도로 주행 영상 위에 U-Net 차선 분할 결과를 겹쳐 표시한 validation 프레임 (Dice 0.904)',
  },
  'mini-car': {
    src: miniCar,
    alt: '미니카 카메라 영상에서 좌우 차선까지의 거리와 계산된 조향각 20도를 표시한 OpenCV 화면',
  },
  'lka-scenarios': {
    src: lkaScenarios,
    alt: 'MATLAB 재구성 시뮬레이션 7개 시나리오의 횡방향 오차, 헤딩 오차, 조향 명령, 속도 그래프',
  },
};
