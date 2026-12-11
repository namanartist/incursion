import * as THREE from 'three';

export function createPortalShaderMaterial(primaryHex = '#18ff82', secondaryHex = '#b89b5e') {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPrimary: { value: new THREE.Color(primaryHex) },
      uSecondary: { value: new THREE.Color(secondaryHex) },
      uIntensity: { value: 1.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uPrimary;
      uniform vec3 uSecondary;
      uniform float uIntensity;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      void main() {
        vec2 uv = vUv * 2.0 - 1.0;
        float r = length(uv);
        float angle = atan(uv.y, uv.x);

        float swirl = angle + 4.5 / (r + 0.28) - uTime * 1.9;
        float n = noise(vec2(r * 6.0 - uTime * 1.2, swirl * 1.8));
        float n2 = noise(vec2(r * 12.0 + uTime * 0.7, swirl * 3.1));

        float ring = exp(-pow((r - 0.62) * 5.2, 2.0));
        float innerCore = (1.0 - smoothstep(0.05, 0.58, r)) * 0.65;
        float sparks = pow(n * 0.6 + n2 * 0.4, 2.2);

        vec3 color = mix(uPrimary, uSecondary, sparks * 0.85);
        float alpha = (ring * (0.7 + sparks * 1.4) + innerCore * n) * (1.0 - smoothstep(0.72, 1.0, r));
        gl_FragColor = vec4(color * (1.35 * uIntensity), clamp(alpha, 0.0, 1.0));
      }
    `,
  });
}

export function createPlanetShaderMaterial(
  crustColor = '#1b2631',
  fissureColor = '#18ff82',
  atmoColor = '#18ff82'
) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uCrust: { value: new THREE.Color(crustColor) },
      uFissure: { value: new THREE.Color(fissureColor) },
      uAtmo: { value: new THREE.Color(atmoColor) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uCrust;
      uniform vec3 uFissure;
      uniform vec3 uAtmo;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        vec2 p = vUv * vec2(10.0, 6.0);
        float n = noise(p) * 0.6 + noise(p * 2.4 + uTime * 0.03) * 0.4;
        float crack = smoothstep(0.46, 0.50, abs(n - 0.52) * -1.0 + 0.52);
        float pulse = 0.75 + 0.25 * sin(uTime * 2.0 + vUv.x * 12.0);

        vec3 lightDir = normalize(vec3(0.6, 0.5, 0.7));
        float diff = max(dot(vNormal, lightDir), 0.08);

        float fresnel = pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 3.0);

        vec3 surface = uCrust * (0.35 + diff * 0.95);
        surface += uFissure * crack * 1.9 * pulse;
        surface += uAtmo * fresnel * 0.85;

        gl_FragColor = vec4(surface, 1.0);
      }
    `,
  });
}
