import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass';
import './horizon-hero-section.css';
import { siteNodes } from '../../siteNodesConfig';

gsap.registerPlugin(ScrollTrigger);

const SITE_META = {
  'registry-ui': { title: 'DDHub', section: 'workspace' },
  'hb-docs': { title: 'Docs', section: 'workspace' },
  'hb-registry': { title: 'HB Registry', section: 'workspace' },
  kong: { title: 'Kong', section: 'gateway' },
  supastudio: { title: 'SupaStudio', section: 'observability' },
  grafana: { title: 'Grafana', section: 'observability' },
  prometheus: { title: 'Prometheus', section: 'observability' },
  alertmanager: { title: 'Alertmanager', section: 'observability' },
  ayon: { title: 'Ayon', section: 'gateway' },
  keycloak: { title: 'Keycloak', section: 'workspace' },
  matrix: { title: 'Matrix', section: 'workspace' },
};

const SECTION_META = {
  gateway: {
    sceneTitle: 'HORIZON',
    label: 'Gateway Layer',
    subtitle: [
      'Registry, gateway, and platform entry points,',
      'split into one launch zone for browser access.',
    ],
  },
  observability: {
    sceneTitle: 'COSMOS',
    label: 'Observability',
    subtitle: [
      'Metrics, dashboards, and alerting surfaces,',
      'grouped into one operational viewport.',
    ],
  },
  workspace: {
    sceneTitle: 'INFINITY',
    label: 'Workspace',
    subtitle: [
      'Identity, operations, and collaboration endpoints,',
      'kept together for internal browser workflows.',
    ],
  },
};

function toTitleCase(value) {
  return value
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function getSiteMeta(siteNode) {
  const siteMeta = SITE_META[siteNode.id];

  if (siteNode.title || siteNode.name || siteNode.section) {
    return {
      title: siteNode.title || siteNode.name || siteMeta?.title || toTitleCase(siteNode.id),
      section: siteNode.section || siteMeta?.section || 'workspace',
    };
  }

  if (siteMeta) {
    return siteMeta;
  }

  return {
    title: toTitleCase(siteNode.id),
    section: 'workspace',
  };
}

function getHostname(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

function buildSections() {
  const groupedSites = {
    gateway: [],
    observability: [],
    workspace: [],
  };

  siteNodes.forEach((siteNode) => {
    const siteMeta = getSiteMeta(siteNode);

    if (!groupedSites[siteMeta.section]) {
      groupedSites[siteMeta.section] = groupedSites.workspace;
    }

    groupedSites[siteMeta.section].push({
      id: siteNode.id,
      title: siteMeta.title,
      url: siteNode.url,
      hostname: getHostname(siteNode.url),
    });
  });

  return ['gateway', 'observability', 'workspace'].map((sectionKey) => ({
    key: sectionKey,
    ...SECTION_META[sectionKey],
    sites: groupedSites[sectionKey],
  }));
}

export function HorizonHeroSection() {
  const sections = useMemo(() => buildSections(), []);
  const totalSections = sections.length;
  const [scrollProgress, setScrollProgress] = useState(0);
  const [currentSection, setCurrentSection] = useState(0);
  const [isReady, setIsReady] = useState(false);

  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);
  const scrollProgressRef = useRef(null);
  const tileRef = useRef(null);
  const cardsRef = useRef(null);

  const smoothCameraPos = useRef({ x: 0, y: 30, z: 300 });
  const threeRefs = useRef({
    scene: null,
    camera: null,
    renderer: null,
    composer: null,
    stars: [],
    sun: null,
    nebula: null,
    mountains: [],
    atmosphere: null,
    animationId: null,
    sceneProgress: 0,
    targetCameraX: 0,
    targetCameraY: 30,
    targetCameraZ: 300,
    locations: [],
  });

  useEffect(() => {
    const refs = threeRefs.current;

    refs.scene = new THREE.Scene();
    refs.scene.fog = new THREE.FogExp2(0x000000, 0.00028);

    refs.camera = new THREE.PerspectiveCamera(
      70,
      window.innerWidth / window.innerHeight,
      0.1,
      2400
    );
    refs.camera.position.set(0, 20, 300);

    refs.renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: true,
    });
    refs.renderer.setSize(window.innerWidth, window.innerHeight);
    refs.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    refs.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    refs.renderer.toneMappingExposure = 0.56;

    refs.composer = new EffectComposer(refs.renderer);
    refs.composer.addPass(new RenderPass(refs.scene, refs.camera));

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.55,
      0.28,
      0.92
    );
    refs.composer.addPass(bloomPass);

    const createStarField = () => {
      const starCount = 1600;

      for (let layerIndex = 0; layerIndex < 3; layerIndex += 1) {
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(starCount * 3);
        const colors = new Float32Array(starCount * 3);
        const sizes = new Float32Array(starCount);

        for (let i = 0; i < starCount; i += 1) {
          const radius = 220 + Math.random() * 900;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(Math.random() * 2 - 1);

          positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
          positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
          positions[i * 3 + 2] = radius * Math.cos(phi);

          const color = new THREE.Color();
          const colorChoice = Math.random();

          if (colorChoice < 0.72) {
            color.setHSL(0, 0, 0.85 + Math.random() * 0.15);
          } else if (colorChoice < 0.9) {
            color.setHSL(0.08, 0.4, 0.75);
          } else {
            color.setHSL(0.55, 0.5, 0.8);
          }

          colors[i * 3] = color.r;
          colors[i * 3 + 1] = color.g;
          colors[i * 3 + 2] = color.b;
          sizes[i] = Math.random() * 1.6 + 0.35;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const material = new THREE.ShaderMaterial({
          uniforms: {
            time: { value: 0 },
            depth: { value: layerIndex },
          },
          vertexShader: `
            attribute float size;
            attribute vec3 color;
            varying vec3 vColor;
            uniform float time;
            uniform float depth;

            void main() {
              vColor = color;
              vec3 pos = position;
              float angle = time * 0.05 * (1.0 - depth * 0.22);
              mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
              pos.xy = rot * pos.xy;
              vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
              gl_PointSize = size * (280.0 / -mvPosition.z);
              gl_Position = projectionMatrix * mvPosition;
            }
          `,
          fragmentShader: `
            varying vec3 vColor;

            void main() {
              float dist = length(gl_PointCoord - vec2(0.5));
              if (dist > 0.5) discard;
              float opacity = 1.0 - smoothstep(0.0, 0.5, dist);
              gl_FragColor = vec4(vColor, opacity);
            }
          `,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });

        const stars = new THREE.Points(geometry, material);
        refs.scene.add(stars);
        refs.stars.push(stars);
      }
    };

    const createNebula = () => {
      const geometry = new THREE.PlaneGeometry(8000, 4000, 100, 100);
      const material = new THREE.ShaderMaterial({
        uniforms: {
          time: { value: 0 },
          color1: { value: new THREE.Color(0x5e5cff) },
          color2: { value: new THREE.Color(0xff0070) },
          opacity: { value: 0.18 },
        },
        vertexShader: `
          varying vec2 vUv;
          varying float vElevation;
          uniform float time;

          void main() {
            vUv = uv;
            vec3 pos = position;
            float elevation = sin(pos.x * 0.008 + time) * cos(pos.y * 0.008 + time) * 20.0;
            pos.z += elevation;
            vElevation = elevation;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 color1;
          uniform vec3 color2;
          uniform float opacity;
          uniform float time;
          varying vec2 vUv;
          varying float vElevation;

          void main() {
            float mixFactor = sin(vUv.x * 10.0 + time) * cos(vUv.y * 10.0 + time);
            vec3 color = mix(color1, color2, mixFactor * 0.5 + 0.5);
            float alpha = opacity * (1.0 - length(vUv - 0.5) * 1.8);
            alpha *= 1.0 + vElevation * 0.008;
            gl_FragColor = vec4(color, alpha);
          }
        `,
        transparent: true,
        blending: THREE.NormalBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      });

      const nebula = new THREE.Mesh(geometry, material);
      nebula.position.z = -1050;
      refs.scene.add(nebula);
      refs.nebula = nebula;
    };

    const createSun = () => {
      const geometry = new THREE.PlaneGeometry(700, 700, 1, 1);
      const material = new THREE.ShaderMaterial({
        uniforms: {
          finalBoost: { value: 0 },
        },
        vertexShader: `
          varying vec2 vUv;

          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float finalBoost;
          varying vec2 vUv;

          void main() {
            vec2 center = vUv - vec2(0.5);
            float dist = length(center);
            float core = 1.0 - smoothstep(0.0, mix(0.17, 0.28, finalBoost), dist);
            float disk = 1.0 - smoothstep(0.1, mix(0.32, 0.43, finalBoost), dist);
            float halo = 1.0 - smoothstep(0.18, 0.5, dist);
            vec3 diskColor = mix(vec3(0.95, 0.74, 1.05), vec3(1.45, 1.36, 1.22), finalBoost);
            vec3 haloColor = mix(vec3(0.36, 0.62, 1.0), vec3(0.62, 0.9, 1.0), finalBoost);
            vec3 color = vec3(1.75, 1.42, 1.08) * core
              + diskColor * disk * mix(0.32, 1.0, finalBoost)
              + haloColor * halo * mix(0.22, 0.38, finalBoost);
            float alpha = core * mix(0.54, 0.94, finalBoost)
              + disk * mix(0.16, 0.92, finalBoost)
              + halo * mix(0.1, 0.24, finalBoost);
            gl_FragColor = vec4(color, alpha);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthTest: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
      });

      const sun = new THREE.Mesh(geometry, material);
      sun.position.set(0, 10, -540);
      sun.renderOrder = -20;
      refs.scene.add(sun);
      refs.sun = sun;
    };

    const createMountains = () => {
      const layers = [
        { distance: -50, height: 65, color: 0x11172a, opacity: 1 },
        { distance: -110, height: 90, color: 0x102245, opacity: 0.84 },
        { distance: -180, height: 120, color: 0x0c3255, opacity: 0.64 },
        { distance: -260, height: 150, color: 0x0a4668, opacity: 0.46 },
      ];

      layers.forEach((layer, index) => {
        const points = [];
        const segments = 56;

        for (let i = 0; i <= segments; i += 1) {
          const x = (i / segments - 0.5) * 1100;
          const y = Math.sin(i * 0.11) * layer.height
            + Math.sin(i * 0.05) * layer.height * 0.52
            + Math.random() * layer.height * 0.15
            - 110;
          points.push(new THREE.Vector2(x, y));
        }

        points.push(new THREE.Vector2(5000, -340));
        points.push(new THREE.Vector2(-5000, -340));

        const shape = new THREE.Shape(points);
        const geometry = new THREE.ShapeGeometry(shape);
        const material = new THREE.MeshBasicMaterial({
          color: layer.color,
          transparent: true,
          opacity: layer.opacity,
          side: THREE.DoubleSide,
        });

        const mountain = new THREE.Mesh(geometry, material);
        mountain.position.z = layer.distance;
        mountain.position.y = layer.distance;
        mountain.renderOrder = 20;
        mountain.userData = { baseOpacity: layer.opacity, baseZ: layer.distance, index };
        refs.scene.add(mountain);
        refs.mountains.push(mountain);
      });
    };

    const createAtmosphere = () => {
      const geometry = new THREE.SphereGeometry(620, 32, 32);
      const material = new THREE.ShaderMaterial({
        uniforms: {
          time: { value: 0 },
        },
        vertexShader: `
          varying vec3 vNormal;
          uniform float time;

          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec3 vNormal;
          uniform float time;

          void main() {
            float intensity = pow(0.72 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
            vec3 atmosphere = vec3(0.34, 0.36, 0.78) * intensity;
            float pulse = sin(time * 2.0) * 0.08 + 0.92;
            atmosphere *= pulse;
            gl_FragColor = vec4(atmosphere, intensity * 0.24);
          }
        `,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
      });

      const atmosphere = new THREE.Mesh(geometry, material);
      refs.scene.add(atmosphere);
      refs.atmosphere = atmosphere;
    };

    const captureMountainLocations = () => {
      refs.locations = refs.mountains.map((mountain) => mountain.position.z);
    };

    const cameraTarget = new THREE.Vector3(0, 10, -600);
    const sunTarget = new THREE.Vector3(0, 66, -600);
    const sunDirection = new THREE.Vector3();

    const animate = () => {
      refs.animationId = window.requestAnimationFrame(animate);
      const time = Date.now() * 0.001;
      const smoothingFactor = 0.05;

      refs.stars.forEach((starField) => {
        if (starField.material.uniforms) {
          starField.material.uniforms.time.value = time;
        }
      });

      if (refs.nebula && refs.nebula.material.uniforms) {
        refs.nebula.material.uniforms.time.value = time * 0.45;
      }

      if (refs.atmosphere && refs.atmosphere.material.uniforms) {
        refs.atmosphere.material.uniforms.time.value = time;
      }

      smoothCameraPos.current.x += (refs.targetCameraX - smoothCameraPos.current.x) * smoothingFactor;
      smoothCameraPos.current.y += (refs.targetCameraY - smoothCameraPos.current.y) * smoothingFactor;
      smoothCameraPos.current.z += (refs.targetCameraZ - smoothCameraPos.current.z) * smoothingFactor;

      const floatX = Math.sin(time * 0.1) * 2;
      const floatY = Math.cos(time * 0.15) * 1;

      refs.camera.position.x = smoothCameraPos.current.x + floatX;
      refs.camera.position.y = smoothCameraPos.current.y + floatY;
      refs.camera.position.z = smoothCameraPos.current.z;
      refs.camera.lookAt(cameraTarget);

      if (refs.sun) {
        const finalSunProgress = Math.max(0, Math.min(1, refs.sceneProgress - 1));
        sunDirection.copy(sunTarget).sub(refs.camera.position).normalize();
        refs.sun.position.copy(refs.camera.position).addScaledVector(sunDirection, 760);
        refs.sun.lookAt(refs.camera.position);
        refs.sun.scale.setScalar(1 + finalSunProgress * 1.55);
        refs.sun.material.uniforms.finalBoost.value = finalSunProgress;
      }

      refs.mountains.forEach((mountain, index) => {
        const parallaxFactor = 1 + index * 0.45;
        const middleSectionProgress = Math.max(0, Math.min(1, (refs.sceneProgress - 0.55) / 0.45));
        const finalSectionProgress = Math.max(0, Math.min(1, (refs.sceneProgress - 1.12) / 0.38));
        const middleDrop = middleSectionProgress * 170;
        const horizonDrop = finalSectionProgress * 900;
        const mountainOpacity = mountain.userData.baseOpacity * (1 - finalSectionProgress);

        mountain.position.x = Math.sin(time * 0.11) * 2 * parallaxFactor;
        mountain.position.y = 52 - middleDrop - horizonDrop + Math.cos(time * 0.15) * 1.2 * parallaxFactor;
        mountain.visible = finalSectionProgress < 0.98;
        mountain.material.opacity = mountainOpacity;
      });

      refs.composer.render();
    };

    createStarField();
    createNebula();
    createSun();
    createMountains();
    createAtmosphere();
    captureMountainLocations();

    refs.targetCameraX = 0;
    refs.targetCameraY = 30;
    refs.targetCameraZ = 300;

    animate();
    setIsReady(true);

    const handleResize = () => {
      if (!refs.camera || !refs.renderer || !refs.composer) {
        return;
      }

      refs.camera.aspect = window.innerWidth / window.innerHeight;
      refs.camera.updateProjectionMatrix();
      refs.renderer.setSize(window.innerWidth, window.innerHeight);
      refs.composer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);

      if (refs.animationId) {
        window.cancelAnimationFrame(refs.animationId);
      }

      refs.stars.forEach((starField) => {
        starField.geometry.dispose();
        starField.material.dispose();
      });

      refs.mountains.forEach((mountain) => {
        mountain.geometry.dispose();
        mountain.material.dispose();
      });

      if (refs.nebula) {
        refs.nebula.geometry.dispose();
        refs.nebula.material.dispose();
      }

      if (refs.sun) {
        refs.sun.geometry.dispose();
        refs.sun.material.dispose();
      }

      if (refs.atmosphere) {
        refs.atmosphere.geometry.dispose();
        refs.atmosphere.material.dispose();
      }

      if (refs.composer) {
        refs.composer.dispose();
      }

      if (refs.renderer) {
        refs.renderer.dispose();
      }
    };
  }, []);

  useEffect(() => {
    if (!isReady) {
      return undefined;
    }

    const initialTargets = [tileRef.current, titleRef.current, subtitleRef.current, scrollProgressRef.current]
      .filter(Boolean);

    if (cardsRef.current) {
      initialTargets.push(cardsRef.current);
    }

    gsap.set(initialTargets, { autoAlpha: 1 });

    const timeline = gsap.timeline();

    timeline.from(tileRef.current, {
      x: -28,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
    });

    if (titleRef.current) {
      timeline.from(
        titleRef.current.querySelectorAll('.title-char'),
        {
          y: 140,
          opacity: 0,
          duration: 1.2,
          stagger: 0.035,
          ease: 'power4.out',
        },
        '-=0.4'
      );
    }

    if (subtitleRef.current) {
      timeline.from(
        subtitleRef.current.querySelectorAll('.subtitle-line'),
        {
          y: 35,
          opacity: 0,
          duration: 0.8,
          stagger: 0.18,
          ease: 'power3.out',
        },
        '-=0.75'
      );
    }

    if (cardsRef.current) {
      timeline.from(
        cardsRef.current.querySelectorAll('.launch-link'),
        {
          y: 24,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power2.out',
        },
        '-=0.4'
      );
    }

    timeline.from(
      scrollProgressRef.current,
      {
        opacity: 0,
        y: 24,
        duration: 0.8,
        ease: 'power2.out',
      },
      '-=0.5'
    );

    ScrollTrigger.refresh();

    return () => {
      timeline.kill();
    };
  }, [isReady]);

  useEffect(() => {
    const refs = threeRefs.current;

    if (!refs.camera) {
      return undefined;
    }

    const handleScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(window.scrollY / maxScroll, 1) : 0;
      const totalProgress = progress * (totalSections - 1);
      const nextSection = Math.min(totalSections - 1, Math.floor(totalProgress + 0.0001));
      const sectionProgress = totalProgress - nextSection;

      setScrollProgress(progress);
      setCurrentSection(Math.min(totalSections - 1, Math.round(totalProgress)));
      refs.sceneProgress = totalProgress;

      const cameraPositions = [
        { x: 0, y: 30, z: 300 },
        { x: 0, y: 38, z: -60 },
        { x: 0, y: 48, z: -680 },
      ];

      const currentPos = cameraPositions[nextSection] || cameraPositions[0];
      const nextPos = cameraPositions[nextSection + 1] || currentPos;

      refs.targetCameraX = currentPos.x + (nextPos.x - currentPos.x) * sectionProgress;
      refs.targetCameraY = currentPos.y + (nextPos.y - currentPos.y) * sectionProgress;
      refs.targetCameraZ = currentPos.z + (nextPos.z - currentPos.z) * sectionProgress;

      refs.mountains.forEach((mountain, index) => {
        const speed = 1 + index * 0.9;
        const targetZ = mountain.userData.baseZ + window.scrollY * speed * 0.45;

        mountain.position.z = refs.locations[index];

        if (refs.nebula) {
          refs.nebula.position.z = targetZ - 120;
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [totalSections]);

  useEffect(() => {
    if (!isReady) {
      return undefined;
    }

    const timeline = gsap.timeline();

    if (titleRef.current) {
      timeline.fromTo(
        titleRef.current.querySelectorAll('.title-char'),
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.018,
          ease: 'power3.out',
        }
      );
    }

    if (subtitleRef.current) {
      timeline.fromTo(
        subtitleRef.current.querySelectorAll('.subtitle-line'),
        { opacity: 0.25, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.1,
          ease: 'power2.out',
        },
        0.02
      );
    }

    if (cardsRef.current) {
      gsap.set(cardsRef.current, { autoAlpha: 1 });

      timeline.fromTo(
        cardsRef.current.querySelectorAll('.launch-link'),
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.06,
          ease: 'power2.out',
        },
        0.08
      );
    }

    return () => {
      timeline.kill();
    };
  }, [currentSection, isReady]);

  const activeSection = sections[currentSection] || sections[0];
  const showLaunchGrid = activeSection.sites.length > 0;
  const handleCosmosClick = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <div ref={containerRef} className="hero-container cosmos-style" data-section={activeSection.key}>
      <canvas ref={canvasRef} className="hero-canvas" />
      <div className="hero-vignette" aria-hidden="true" />
      <div className="hero-sun" aria-hidden="true" />
      <div className="hero-horizon" aria-hidden="true" />
      <div className="hero-beam" aria-hidden="true" />

      <button
        ref={tileRef}
        type="button"
        className="corner-tile"
        style={{ visibility: 'hidden' }}
        onClick={handleCosmosClick}
        aria-label="Go to first page"
      >
        <div className="corner-mark" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="corner-title" aria-label="Cosmos">
          <span>C</span>
          <span>O</span>
          <span>S</span>
          <span>M</span>
          <span>O</span>
          <span>S</span>
        </span>
      </button>

      <div className="hero-overlay">
        <div className="hero-content cosmos-content">
          {showLaunchGrid && (
            <div
              ref={cardsRef}
              className="launch-links"
              data-site-count={activeSection.sites.length}
            >
              {activeSection.sites.map((site) => (
                <a
                  key={site.id}
                  className="launch-link"
                  data-site-id={site.id}
                  href={site.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>{site.title}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      <div ref={scrollProgressRef} className="scroll-progress" style={{ visibility: 'hidden' }}>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${scrollProgress * 100}%` }}
          />
        </div>
      </div>

      <div className="scroll-sections" aria-hidden="true">
        {sections.map((section) => (
          <section key={section.key} className="content-section" data-section={section.key} />
        ))}
      </div>
    </div>
  );
}

export default HorizonHeroSection;
