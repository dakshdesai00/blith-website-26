import { Suspense, useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF, useTexture, Html } from "@react-three/drei";
import * as THREE from "three";
import "./landing-old.css";
import ArcadeScreen from "../../components/arcade-screen/ArcadeScreen";
import { FaInstagram, FaYoutube, FaTwitter, FaThreads } from "react-icons/fa6";
import { CanvasWrapper } from "@isaac_ua/drei-html-fix";
import { motion } from "framer-motion";
import { Provider } from "react-redux";
import { store } from "../../store/store";
import LoadingScreen from "../../components/loading-screen/LoadingScreen";
import Pacman from "../../components/pacman/Pacman";
import Navbar from "../../components/navbar/Navbar";

function RealisticCircularFog() {
  const { scene } = useThree();

  useEffect(() => {
    scene.fog = new THREE.FogExp2("#0A0E1A", 0.015);
    const fogLayers = [];
    const mainFogGeometry = new THREE.CylinderGeometry(20, 20, 30, 32, 1, true);
    const mainFogMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color("#0A0E1A") },
        uDensity: { value: 0.8 },
        uHeight: { value: 15.0 },
        uRadius: { value: 20.0 },
        uFalloff: { value: 3.0 },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        varying float vHeight;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          vHeight = worldPosition.y;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uDensity;
        uniform float uHeight;
        uniform float uRadius;
        uniform float uFalloff;
        varying vec3 vWorldPosition;
        varying float vHeight;

        void main() {
          float distance = length(vWorldPosition.xz);

          // Circular fade from center
          float radialFade = smoothstep(uRadius * 0.6, uRadius, distance);

          // Height-based fade (more fog at ground level)
          float heightFade = 1.0 - smoothstep(-2.0, uHeight, vHeight);

          // Combine fades with realistic falloff
          float alpha = radialFade * heightFade * uDensity;
          alpha = pow(alpha, uFalloff); // Natural fog falloff

          gl_FragColor = vec4(uColor, alpha);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    const mainFog = new THREE.Mesh(mainFogGeometry, mainFogMaterial);
    mainFog.position.set(0, 0, 0);
    scene.add(mainFog);
    fogLayers.push(mainFog);
    const groundFogGeometry = new THREE.PlaneGeometry(50, 50, 32, 32);
    const groundFogMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color("#0A0E1A") },
        uOpacity: { value: 0.4 },
        uRadius: { value: 18.0 },
        uSoftness: { value: 8.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldPosition;
        void main() {
          vUv = uv;
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform float uRadius;
        uniform float uSoftness;
        varying vec2 vUv;
        varying vec3 vWorldPosition;

        void main() {
          vec2 center = vec2(0.0, 0.0);
          float distance = length(vWorldPosition.xz - center);

          // Smooth circular fade
          float fade = smoothstep(uRadius - uSoftness, uRadius, distance);

          // Add some noise for realistic variation
          float noise = sin(vWorldPosition.x * 0.1) * cos(vWorldPosition.z * 0.1) * 0.1;
          fade += noise;

          float alpha = fade * uOpacity;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const groundFog = new THREE.Mesh(groundFogGeometry, groundFogMaterial);
    groundFog.rotation.x = -Math.PI / 2;
    groundFog.position.set(0, -0.1, 0);
    scene.add(groundFog);
    fogLayers.push(groundFog);
    const hazeGeometry = new THREE.SphereGeometry(35, 16, 8);
    const hazeMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color("#0A0E1A") },
        uOpacity: { value: 0.2 },
        uCenter: { value: new THREE.Vector3(0, 0, 0) },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        varying vec3 vNormal;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform vec3 uCenter;
        varying vec3 vWorldPosition;
        varying vec3 vNormal;

        void main() {
          float distance = length(vWorldPosition - uCenter);

          // Fresnel effect for atmospheric scattering
          float fresnel = 1.0 - abs(dot(vNormal, normalize(vWorldPosition - uCenter)));

          float alpha = fresnel * uOpacity * 0.5;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false,
    });

    const haze = new THREE.Mesh(hazeGeometry, hazeMaterial);
    haze.position.set(0, 0, 0);
    scene.add(haze);
    fogLayers.push(haze);

    return () => {
      fogLayers.forEach((layer) => {
        scene.remove(layer);
        layer.geometry.dispose();
        layer.material.dispose();
      });
    };
  }, [scene]);

  return null;
}

function isWebkitProblematic() {
  const ua = navigator.userAgent;
  const isIOS = /iP(ad|hone|od)/i.test(ua);
  const isMac = /Macintosh/i.test(ua);
  const isSafari =
    /Safari/i.test(ua) && !/Chrome|CriOS|Edg|OPR|Brave/i.test(ua);
  return isIOS || (isMac && isSafari);
}

function SceneBackground() {
  const { scene } = useThree();

  useEffect(() => {
    scene.background = new THREE.Color("#0A0E1A");
  }, [scene]);

  return null;
}

function useResponsiveCameraSettings() {
  const [cameraSettings, setCameraSettings] = useState(() => {
    const width = window.innerWidth;
    return getCameraSettings(width);
  });

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setCameraSettings(getCameraSettings(width));
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return cameraSettings;
}

function getCameraSettings(screenWidth) {
  if (screenWidth <= 480) {
    return {
      startPosition: [0, 12, 20],
      endPosition: [-1.48, 0.625, 3.5],
      endLookAt: [-1.48, 0.625, 0],
      fov: 70,
    };
  } else if (screenWidth <= 768) {
    return {
      startPosition: [0, 11, 18],
      endPosition: [-1.48, 0.625, 3.3],
      endLookAt: [-1.48, 0.625, 0],
      fov: 55,
    };
  } else {
    return {
      startPosition: [0, 10, 16],
      endPosition: [-1.5, 0.625, 3.15],
      endLookAt: [-1.5, 0.625, 0],
      fov: 45,
    };
  }
}

function Model({
  onArcadeMachineClick,
  showScreenElement,
  arcadeScreenRef,
  showPacman,
}) {
  const { scene } = useGLTF("/assets/landing-old/main-model.glb", true);
  const bakedLightmap = useTexture("/assets/landing-old/test3.png");
  const [screenMesh, setScreenMesh] = useState(null);
  const [screenPosition, setScreenPosition] = useState([0, 0, 0]);
  const [screenRotation, setScreenRotation] = useState([0, 0, 0]);

  bakedLightmap.flipY = false;
  bakedLightmap.channel = 1;
  bakedLightmap.minFilter = THREE.LinearMipMapLinearFilter;
  bakedLightmap.magFilter = THREE.LinearFilter;
  bakedLightmap.generateMipmaps = true;
  bakedLightmap.anisotropy = 16;
  bakedLightmap.colorSpace = THREE.SRGBColorSpace;

  const arcadeMachineNames = [
    "Cube001_34",
    "Cube001_16",
    "Cube001_8",
    "Cube001_17",
    "Cube001_18",
  ];

  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh && child.geometry) {
        const geo = child.geometry;
        geo.computeVertexNormals();
        const mat = child.material;
        mat.lightMap = bakedLightmap;
        mat.lightMapIntensity = 2;
        mat.flatShading = false;
        mat.needsUpdate = true;

        if (isWebkitProblematic() && child.name === "Cube001_34") {
          if (child.material.map) {
            child.material.map.center.set(0.5, 0.5);
            child.material.map.rotation = Math.PI;
            child.material.map.needsUpdate = true;
          }
        }

        if (child.name === "Cube001_16") {
          setScreenMesh(child);
          child.updateWorldMatrix(true, false);
          const worldPosition = new THREE.Vector3();
          child.getWorldPosition(worldPosition);
          setScreenPosition([
            worldPosition.x,
            worldPosition.y,
            worldPosition.z,
          ]);
          const worldQuaternion = new THREE.Quaternion();
          child.getWorldQuaternion(worldQuaternion);
          const euler = new THREE.Euler().setFromQuaternion(worldQuaternion);
          setScreenRotation([euler.x, euler.y, euler.z]);
        }
      }
    });
  }, [scene, bakedLightmap]);

  const handleClick = (event) => {
    event.stopPropagation();
    const clickedMeshName = event.object.name;
    console.log("Clicked mesh:", clickedMeshName);
    if (arcadeMachineNames.includes(clickedMeshName)) {
      onArcadeMachineClick();
    }
  };

  return (
    <group>
      <primitive object={scene} onClick={handleClick} />
      {screenMesh && (
        <group position={screenPosition} rotation={screenRotation}>
          {!showScreenElement && (
            <mesh position={[-1.478, 0.6, 2.001]} scale={0.3} rotation-x={-0.2}>
              <planeGeometry args={[3.5, 2.5]} />
              <meshBasicMaterial color="black" />
            </mesh>
          )}
          {!showPacman && (
            <Html
              transform={true}
              position={[-1.48, 0.6, 2]}
              rotation-x={-0.2}
              distanceFactor={1.25}
              zIndexRange={[100, 0]}
              occlude="blending"
              style={{
                display: showScreenElement ? "block" : "none",
                pointerEvents: showScreenElement ? "auto" : "none",
                userSelect: showScreenElement ? "auto" : "none",
              }}
            >
              <Provider store={store}>
                <ArcadeScreen ref={arcadeScreenRef} />
              </Provider>
            </Html>
          )}
        </group>
      )}
    </group>
  );
}

function CameraController({
  onAnimationComplete,
  isExploring,
  cameraSettings,
  isReturning,
  onReturnComplete,
  exploreAnimationStateRef,
  orbitControlsRef,
}) {
  const { camera, clock } = useThree();
  const animationRef = useRef({
    startTime: null,
    duration: 1500,
    animating: true,
  });

  const returnAnimationRef = useRef({
    startTime: null,
    duration: 1200,
    animating: false,
    startPosition: null,
    startLookAt: null,
  });

  const exploreAnimationRef = useRef({
    startTime: null,
    duration: 1200,
    animating: false,
    startPosition: null,
    startLookAt: null,
    targetPosition: null,
    targetLookAt: null,

    startQuaternion: null,
    targetQuaternion: null,
    useQuaternionRotation: false,
  });

  useEffect(() => {
    if (exploreAnimationStateRef) {
      exploreAnimationStateRef.current.animating =
        exploreAnimationRef.current.animating;
    }
  });

  const startPosition = useRef(
    new THREE.Vector3(...cameraSettings.startPosition),
  );
  const startLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const endPosition = useRef(new THREE.Vector3(...cameraSettings.endPosition));
  const endLookAt = useRef(new THREE.Vector3(...cameraSettings.endLookAt));
  const currentPosition = useRef(new THREE.Vector3());
  const currentLookAt = useRef(new THREE.Vector3());
  const currentQuaternion = useRef(new THREE.Quaternion());

  useEffect(() => {
    startPosition.current.set(...cameraSettings.startPosition);
    endPosition.current.set(...cameraSettings.endPosition);
    endLookAt.current.set(...cameraSettings.endLookAt);
    camera.fov = cameraSettings.fov;
    camera.updateProjectionMatrix();
  }, [cameraSettings, camera]);

  useEffect(() => {
    if (isExploring && !exploreAnimationRef.current.animating && !isReturning) {
      exploreAnimationRef.current.startPosition = camera.position.clone();
      exploreAnimationRef.current.startQuaternion = camera.quaternion.clone();

      const direction = new THREE.Vector3();
      camera.getWorldDirection(direction);
      const lookAtPoint = camera.position
        .clone()
        .add(direction.multiplyScalar(5));
      exploreAnimationRef.current.startLookAt = lookAtPoint;

      const currentPos = camera.position.clone();

      const backwardDirection = direction.clone().negate();

      const moveBackDistance = 1;
      const moveUpAmount = 0.5;
      const moveSideAmount = 4.5;

      const targetPos = currentPos.clone();
      targetPos.add(backwardDirection.multiplyScalar(moveBackDistance));
      targetPos.y += moveUpAmount;

      const rightDirection = new THREE.Vector3();
      rightDirection.crossVectors(direction, camera.up).normalize();
      targetPos.add(rightDirection.multiplyScalar(moveSideAmount));

      exploreAnimationRef.current.targetPosition = targetPos;

      exploreAnimationRef.current.targetLookAt = new THREE.Vector3(
        -1.5,
        0.5,
        0,
      );

      exploreAnimationRef.current.useQuaternionRotation = false;

      if (exploreAnimationRef.current.useQuaternionRotation) {
        const targetEuler = new THREE.Euler(-0.1, 0.2, 0);

        exploreAnimationRef.current.targetQuaternion = new THREE.Quaternion();
        exploreAnimationRef.current.targetQuaternion.setFromEuler(targetEuler);
      }
      exploreAnimationRef.current.startTime = null;
      exploreAnimationRef.current.animating = true;
      if (exploreAnimationStateRef) {
        exploreAnimationStateRef.current.animating = true;
      }
    }
  }, [isExploring, camera, isReturning, exploreAnimationStateRef]);

  useEffect(() => {
    if (isReturning && !returnAnimationRef.current.animating) {
      returnAnimationRef.current.startPosition = camera.position.clone();

      const direction = new THREE.Vector3();
      camera.getWorldDirection(direction);
      const lookAtPoint = camera.position
        .clone()
        .add(direction.multiplyScalar(5));
      returnAnimationRef.current.startLookAt = lookAtPoint;

      returnAnimationRef.current.startTime = null;
      returnAnimationRef.current.animating = true;
    }
  }, [isReturning, camera]);

  useFrame(() => {
    if (isExploring && exploreAnimationRef.current.animating) {
      const { startTime, duration } = exploreAnimationRef.current;

      if (startTime === null) {
        exploreAnimationRef.current.startTime = clock.getElapsedTime();
        return;
      }

      const elapsed = (clock.getElapsedTime() - startTime) * 1000;
      const progress = Math.min(elapsed / duration, 1);

      const easeProgress = 1 - Math.pow(1 - progress, 3);

      currentPosition.current.lerpVectors(
        exploreAnimationRef.current.startPosition,
        exploreAnimationRef.current.targetPosition,
        easeProgress,
      );

      camera.position.copy(currentPosition.current);

      if (
        exploreAnimationRef.current.useQuaternionRotation &&
        exploreAnimationRef.current.targetQuaternion
      ) {
        // Method 1: Quaternion-based rotation (more control)
        currentQuaternion.current.slerpQuaternions(
          exploreAnimationRef.current.startQuaternion,
          exploreAnimationRef.current.targetQuaternion,
          easeProgress,
        );
        camera.quaternion.copy(currentQuaternion.current);
      } else {
        currentLookAt.current.lerpVectors(
          exploreAnimationRef.current.startLookAt,
          exploreAnimationRef.current.targetLookAt,
          easeProgress,
        );
        camera.lookAt(currentLookAt.current);
      }

      camera.up.set(0, 1, 0);

      if (progress >= 1) {
        exploreAnimationRef.current.animating = false;

        if (exploreAnimationStateRef) {
          exploreAnimationStateRef.current.animating = false;
        }

        setTimeout(() => {
          if (orbitControlsRef.current) {
            orbitControlsRef.current.target.copy(
              exploreAnimationRef.current.targetLookAt,
            );

            orbitControlsRef.current.object.position.copy(camera.position);
            orbitControlsRef.current.object.quaternion.copy(camera.quaternion);

            orbitControlsRef.current.update();
          }
        }, 16);
      }
      return;
    }

    if (isReturning && returnAnimationRef.current.animating) {
      const { startTime, duration } = returnAnimationRef.current;

      if (startTime === null) {
        returnAnimationRef.current.startTime = clock.getElapsedTime();
        return;
      }

      const elapsed = (clock.getElapsedTime() - startTime) * 1000;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);

      currentPosition.current.lerpVectors(
        returnAnimationRef.current.startPosition,
        endPosition.current,
        easeProgress,
      );
      currentLookAt.current.lerpVectors(
        returnAnimationRef.current.startLookAt,
        endLookAt.current,
        easeProgress,
      );

      camera.position.copy(currentPosition.current);
      camera.lookAt(currentLookAt.current);
      camera.up.set(0, 1, 0);

      if (progress >= 1) {
        returnAnimationRef.current.animating = false;
        camera.position.copy(endPosition.current);
        camera.lookAt(endLookAt.current);
        onReturnComplete();
      }
      return;
    }

    if (isExploring) return;

    const { startTime, duration, animating } = animationRef.current;
    if (startTime === null) {
      animationRef.current.startTime = clock.getElapsedTime();
      return;
    }

    if (animating) {
      const elapsed = (clock.getElapsedTime() - startTime) * 1000;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      currentPosition.current.lerpVectors(
        startPosition.current,
        endPosition.current,
        easeProgress,
      );
      currentLookAt.current.lerpVectors(
        startLookAt.current,
        endLookAt.current,
        easeProgress,
      );
      camera.position.copy(currentPosition.current);
      camera.lookAt(currentLookAt.current);
      camera.up.set(0, 1, 0);

      if (progress >= 1) {
        animationRef.current.animating = false;
        camera.position.copy(endPosition.current);
        camera.lookAt(endLookAt.current);
        onAnimationComplete();
      }
    } else {
      camera.position.copy(endPosition.current);
      camera.lookAt(endLookAt.current);
      camera.up.set(0, 1, 0);
    }
  });

  return null;
}

export default function LandingOld() {
  const [showExploreButton, setShowExploreButton] = useState(false);
  const [isExploring, setIsExploring] = useState(false);
  const [isReturning, setIsReturning] = useState(false);
  const [showNavandFooter, setShowNavandFooter] = useState(false);
  const cameraSettings = useResponsiveCameraSettings();
  const arcadeScreenRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showPacman, setShowPacman] = useState(false);
  const exploreAnimationStateRef = useRef({ animating: false });
  const orbitControlsRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(e) {
      if (!isExploring && !showPacman && e.key.toLowerCase() === "p") {
        setShowPacman(true);
      }
      if (showPacman && e.key === "Escape") {
        setShowPacman(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isExploring, showPacman]);

  const footerVariants = {
    hidden: {
      y: 100,
      opacity: 0,
    },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.3,
        ease: "easeOut",
        delay: 0.2,
      },
    },
  };

  const handleExploreClick = () => {
    setIsExploring(true);
    setShowExploreButton(false);
  };

  const handleExitExploreClick = () => {
    setIsExploring(false);
    setIsReturning(true);
  };

  const handleArcadeMachineClick = () => {
    if (isExploring && !isReturning) {
      setIsExploring(false);
      setIsReturning(true);
    }
  };

  const handleAnimationComplete = () => {
    setShowExploreButton(true);
    setShowNavandFooter(true);
  };

  const handleReturnComplete = () => {
    setIsReturning(false);
    setShowExploreButton(true);
  };

  const handleLoadingComplete = () => {
    setIsLoading(false);
  };

  const showScreenElement = !isExploring && !isReturning;

  useEffect(() => {
    let touchStartY = null;
    let touchStartTime = null;
    let lastTouchY = null;
    let lastTouchTime = null;
    let velocityHistory = [];

    const handleWheel = (e) => {
      if (
        e.target.closest('[data-no-arcade-interaction="true"]') ||
        e.target.closest(".navbar") ||
        e.target.closest(".footer") ||
        e.target.classList.contains("navbar") ||
        e.target.classList.contains("footer")
      ) {
        return;
      }

      if (showScreenElement && arcadeScreenRef.current) {
        e.preventDefault();
        const scrollAmount = e.deltaY * 20;
        arcadeScreenRef.current.handleExternalScroll(scrollAmount);
      }
    };

    const handleTouchStart = (e) => {
      if (
        e.target.closest('[data-no-arcade-interaction="true"]') ||
        e.target.closest(".navbar") ||
        e.target.closest(".footer") ||
        e.target.classList.contains("navbar") ||
        e.target.classList.contains("footer")
      ) {
        return;
      }

      if (showScreenElement && e.touches.length === 1) {
        touchStartY = e.touches[0].clientY;
        touchStartTime = Date.now();
        lastTouchY = touchStartY;
        lastTouchTime = touchStartTime;
        velocityHistory = [];
      }
    };

    const handleTouchMove = (e) => {
      if (
        e.target.closest('[data-no-arcade-interaction="true"]') ||
        e.target.closest(".navbar") ||
        e.target.closest(".footer") ||
        e.target.classList.contains("navbar") ||
        e.target.classList.contains("footer")
      ) {
        return;
      }

      if (
        showScreenElement &&
        arcadeScreenRef.current &&
        touchStartY !== null
      ) {
        e.preventDefault();
        const currentY = e.touches[0].clientY;
        const currentTime = Date.now();
        const deltaY = lastTouchY - currentY;
        const timeDelta = currentTime - lastTouchTime;
        if (timeDelta > 0) {
          const velocity = deltaY / timeDelta;
          velocityHistory.push({ velocity, time: currentTime });
          velocityHistory = velocityHistory.filter(
            (v) => currentTime - v.time < 100,
          );
        }
        arcadeScreenRef.current.handleExternalScroll(deltaY * 10);

        lastTouchY = currentY;
        lastTouchTime = currentTime;
      }
    };

    const handleTouchEnd = (e) => {
      if (
        e.target.closest('[data-no-arcade-interaction="true"]') ||
        e.target.closest(".navbar") ||
        e.target.closest(".footer") ||
        e.target.classList.contains("navbar") ||
        e.target.classList.contains("footer")
      ) {
        return;
      }

      if (
        showScreenElement &&
        arcadeScreenRef.current &&
        touchStartY !== null
      ) {
        const touchEndY = e.changedTouches[0].clientY;
        const touchEndTime = Date.now();
        const totalDelta = touchStartY - touchEndY;
        const totalDuration = touchEndTime - touchStartTime;
        let avgVelocity = 0;
        if (velocityHistory.length > 0) {
          const recentVelocities = velocityHistory.slice(-3);
          avgVelocity =
            recentVelocities.reduce((sum, v) => sum + v.velocity, 0) /
            recentVelocities.length;
        }
        if (
          totalDuration < 300 &&
          Math.abs(totalDelta) > 15 &&
          Math.abs(avgVelocity) > 0.3
        ) {
          const momentum = avgVelocity * 50;
          const dampedMomentum =
            Math.sign(momentum) * Math.min(Math.abs(momentum), 150);

          arcadeScreenRef.current.handleExternalScroll(dampedMomentum);
        }
        touchStartY = null;
        touchStartTime = null;
        lastTouchY = null;
        lastTouchTime = null;
        velocityHistory = [];
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [showScreenElement]);

  if (isLoading) {
    return (
      <LoadingScreen
        onLoadingComplete={handleLoadingComplete}
        customAssets={[
          "/assets/landing-old/main-model.glb",
          "/assets/landing-old/test3.png",
        ]}
      />
    );
  }

  return (
    <div
      style={{
        position: "relative",
        width: "100dvw",
        height: "100svh",
        overflow: "auto",
      }}
    >
      <CanvasWrapper
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          outputColorSpace: THREE.SRGBColorSpace,
          clearColor: "#0A0E1A",
        }}
        camera={{
          position: cameraSettings.startPosition,
          fov: cameraSettings.fov,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor("#0A0E1A", 1);
          gl.clear();
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.1;
          gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        }}
        style={{
          width: "100%",
          height: "100%",
          position: "absolute",
          top: 0,
          left: 0,
          zIndex: 1,
          backgroundColor: "#0A0E1A",
        }}
      >
        <Suspense fallback={null}>
          <SceneBackground />

          <RealisticCircularFog />

          <Model
            onArcadeMachineClick={handleArcadeMachineClick}
            showScreenElement={showScreenElement}
            arcadeScreenRef={arcadeScreenRef}
            showPacman={showPacman}
          />
          <CameraController
            onAnimationComplete={handleAnimationComplete}
            isExploring={isExploring}
            cameraSettings={cameraSettings}
            isReturning={isReturning}
            onReturnComplete={handleReturnComplete}
            exploreAnimationStateRef={exploreAnimationStateRef}
            orbitControlsRef={orbitControlsRef}
          />
          <ambientLight intensity={0.12} />
          <directionalLight
            position={[5, 8, 5]}
            intensity={0.15}
            castShadow
            shadow-mapSize={[2048, 2048]}
          />
        </Suspense>

        {isExploring &&
          !isReturning &&
          !exploreAnimationStateRef.current.animating && (
            <OrbitControls
              ref={orbitControlsRef}
              target={[-1.5, 0.5, 0]}
              minDistance={3}
              maxDistance={11}
              enablePan={false}
              enableZoom={true}
              enableRotate={true}
              minPolarAngle={0}
              maxPolarAngle={Math.PI * 0.5}
              minAzimuthAngle={-Math.PI * 0.1}
              maxAzimuthAngle={Math.PI * 0.6}
              enableDamping={true}
              dampingFactor={0.08}
              rotateSpeed={0.5}
              zoomSpeed={0.6}
              panSpeed={0.8}
            />
          )}

        {showPacman && (
          <Html
            transform={true}
            position={[-1.48, 0.6, 2]}
            rotation-x={-0.2}
            distanceFactor={1.25}
            zIndexRange={[100, 0]}
            occlude="blending"
            style={{
              display: showScreenElement ? "block" : "none",
              pointerEvents: showScreenElement ? "auto" : "none",
              userSelect: showScreenElement ? "auto" : "none",
            }}
          >
            <Provider store={store}>
              <Pacman />
            </Provider>
          </Html>
        )}
      </CanvasWrapper>

      {showNavandFooter && (
        <motion.div initial="hidden" animate="visible" exit="hidden">
          <Navbar
            logoSrc="/assets/navbar/blith logo.svg"
            logoAlt="Blith Logo"
            isLandingPage={true}
            showExploreButton={!isExploring}
            onExploreClick={() => {
              handleExploreClick();
            }}
            onExitClick={() => {
              handleExitExploreClick();
            }}
            menuItems={[
              { label: "Home", href: "/" },
              { label: "Merch", href: "/merch" },
              { label: "Gallery", href: "/gallery" },
            ]}
            onMenuToggle={(isOpen) => {
              document.body.classList.toggle("sidebar-open", isOpen);
            }}
          />

          <motion.footer
            className="footer-landing"
            data-no-arcade-interaction="true"
            variants={footerVariants}
            onWheel={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="social-icons">
              <a
                href="https://www.instagram.com/blithchron_iitgn"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <FaInstagram />
              </a>
              <a
                href="https://www.youtube.com/user/IITGnBlithchron"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
              >
                <FaYoutube />
              </a>
              <a
                href="http://x.com/blithchroniitgn"
                target="_blank"
                rel="noreferrer"
                aria-label="Twitter"
              >
                <FaTwitter />
              </a>
              <a
                href="https://www.threads.com/@blithchron_iitgn"
                target="_blank"
                rel="noreferrer"
                aria-label="Threads"
              >
                <FaThreads />
              </a>
            </div>
          </motion.footer>
        </motion.div>
      )}
    </div>
  );
}
