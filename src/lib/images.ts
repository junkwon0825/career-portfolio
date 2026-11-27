import type { ImageMetadata } from 'astro';
import carlaBrake from '../assets/projects/carla-brake.png';
import laneOverlay from '../assets/projects/lane-overlay.png';
import miniCar from '../assets/projects/mini-car.jpg';
import lkaScenarios from '../assets/projects/lka-scenarios.png';
import lkaOriginalScope from '../assets/projects/lka-original-scope.png';

/**
 * career.yaml 의 web.image 키 → 실제 프로젝트 결과 이미지.
 * 출처는 각 공개 저장소. 원본 프로젝트와 이후 재구성 결과는 키를 분리한다.
 */
export const PROJECT_IMAGES: Record<string, { src: ImageMetadata; alt: string }> = {
  'carla-brake': {
    src: carlaBrake,
    alt: 'CARLA 곡선 주행 중 선행 차량을 탐지하고 AEB 제동이 걸린 화면. 탐지 box, 차선 추정선, 지연·TTC 오버레이가 표시됨',
  },
  'lane-overlay': {
    src: laneOverlay,
    alt: '고속도로 주행 영상 위에 U-Net 차선 분할 결과를 겹쳐 표시한 2026 개선 버전의 validation 프레임 (Dice 0.904)',
  },
  'mini-car': {
    src: miniCar,
    alt: '미니카 카메라 화면을 촬영한 사진. 바닥의 검은 차선 테이프와 OpenCV가 그린 빨간 가로 기준선, "Left Dist: 650px" 표시가 보인다',
  },
  'lka-original-scope': {
    src: lkaOriginalScope,
    alt: '원본 Simulink LKA 팀 프로젝트의 Scope 결과. 약 250초 주행 동안 Lateral Offset, Steering Angle, Yaw angle, 속도 변화 그래프',
  },
  // 2026 MATLAB 재구성 결과. 원본 Simulink 결과와 섞어 쓰지 않는다 (LKA 상세 페이지 전용)
  'lka-scenarios': {
    src: lkaScenarios,
    alt: '2026년 MATLAB 재구성 시뮬레이션 7개 시나리오의 횡방향 오차, 헤딩 오차, 조향 명령, 속도 그래프',
  },
};
