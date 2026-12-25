/* Earth imagery: NASA/GSFC Blue Marble and NASA/NOAA DMSP night lights.
 * Sources: ../css/earth-imagery-sources.txt
 * Lighting and expanding geodesic waves are symbolic, not live conditions.
 * No location names, home address or house marker are drawn on the globe.
 */
(function () {
  const map = document.getElementById('missionWorldMap');
  if (!map) return;
  map.innerHTML = `<canvas class="mission-globe-canvas" role="img" aria-label="위성사진 질감의 지구가 천천히 회전하고 원형 빛 파동이 표면 전체로 확산됩니다. 밤의 도시 불빛에서 깊은 밤, 새벽과 낮으로 전환됩니다."></canvas>
    <div class="mission-globe-fallback" hidden><div class="mission-fallback-earth"></div><span class="mission-fallback-wave"></span><span class="mission-fallback-wave wave-two"></span><span class="mission-fallback-wave wave-three"></span></div>
    <span class="mission-imagery-credit">Earth imagery · NASA / NOAA</span>`;
  const panel = map.closest('.earth-launch-panel');
  const motion = document.getElementById('missionMotionToggle');
  const canvas = map.querySelector('canvas');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reducedMotion.matches;
  function updateMotionButton() {
    panel.classList.toggle('mission-paused', paused);
    motion.setAttribute('aria-pressed', String(paused));
    motion.textContent = paused ? '▶ 움직임 재생' : 'Ⅱ 움직임 멈춤';
  }
  motion.addEventListener('click', () => { paused = !paused; updateMotionButton(); });
  reducedMotion.addEventListener('change', event => { paused = event.matches; updateMotionButton(); });
  updateMotionButton();

  // The departure address is kept in this browser; it is not part of the source.
  const input = document.getElementById('missionDeparture');
  const earth = document.getElementById('missionEarthLink');
  const storageKey = 'ck_mission_departure_v1';
  function updateDeparture(address) {
    earth.href = 'https://earth.google.com/web/search/' + encodeURIComponent(address || '대한민국');
  }
  let departure = '';
  try { departure = localStorage.getItem(storageKey) || ''; } catch {}
  input.value = departure;
  updateDeparture(departure);
  document.getElementById('missionDepartureForm').addEventListener('submit', event => {
    event.preventDefault();
    const address = input.value.trim();
    try { localStorage.setItem(storageKey, address); } catch {}
    updateDeparture(address);
    document.getElementById('missionDepartureStatus').textContent = '저장했습니다.';
  });

  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  function fallback() {
    canvas.hidden = true;
    map.querySelector('.mission-globe-fallback').hidden = false;
    map.dataset.renderer = 'image-fallback';
  }
  if (!gl) { fallback(); return; }

  const vertex = `attribute vec2 aPosition; varying vec2 vUv;
    void main() { vUv = aPosition * .5 + .5; gl_Position = vec4(aPosition, 0., 1.); }`;
  const fragment = `
    precision highp float;
    varying vec2 vUv;
    uniform vec2 uResolution;
    uniform float uTime;
    uniform sampler2D uDay;
    uniform sampler2D uNight;
    const float PI = 3.14159265359;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
    void main() {
      float aspect = uResolution.x / uResolution.y;
      vec2 p = (vUv - .5) * 2.0 * vec2(aspect, 1.0);
      float radius = .88;
      float distanceFromCenter = length(p);
      vec3 background = vec3(.004, .009, .018);
      vec2 starCell = floor(vUv * uResolution * .55);
      float star = step(.9978, hash(starCell));
      background += star * vec3(.42,.50,.62) * (.4 + hash(starCell + 6.) * .6);
      float phase = mod(uTime / 96.0, 1.0);
      float daylight = smoothstep(.38,.70,phase) * (1.0-smoothstep(.85,1.,phase));
      float dawn = exp(-pow((phase-.54)/.075,2.));
      if (distanceFromCenter > radius) {
        float atmosphere = exp(-(distanceFromCenter-radius)*65.) * .32;
        vec3 air = mix(vec3(.08,.28,.65),vec3(.52,.32,.20),dawn*.7);
        gl_FragColor = vec4(background + air * atmosphere,1.);
        return;
      }
      vec2 xy = p / radius;
      vec3 normal = vec3(xy, sqrt(max(0.,1.-dot(xy,xy))));
      // A complete slow revolution exposes every longitude, not just one hemisphere.
      float longitude = radians(108.) + uTime * (2.*PI/240.);
      float c = cos(longitude), s = sin(longitude);
      vec3 world = vec3(c*normal.x+s*normal.z,normal.y,-s*normal.x+c*normal.z);
      vec2 uv = vec2(atan(world.x,world.z)/(2.*PI)+.5,asin(clamp(world.y,-1.,1.))/PI+.5);
      vec3 day = texture2D(uDay, uv).rgb;
      vec3 night = texture2D(uNight, uv).rgb;
      vec3 sun = normalize(vec3(-.55,.36,mix(-.85,1.35,daylight)));
      float incidence = dot(normal,sun);
      float directLight = pow(max(incidence,0.),.8);
      float dayMask = smoothstep(-.12,.16,incidence);
      float deepNight = smoothstep(.12,.34,phase)*(1.-smoothstep(.40,.56,phase));
      float ambient = mix(.045,.13,daylight)*(1.-deepNight*.7);
      float cityPower = mix(1.2,.18,smoothstep(.08,.35,phase))*(1.-smoothstep(.45,.65,phase)) + 1.2*smoothstep(.90,1.,phase);
      vec3 color = day * (ambient + directLight*1.05);
      color += night * vec3(1.25,1.02,.73) * (1.-dayMask) * cityPower;
      color += day * vec3(.24,.12,.035)*dawn*(.35+.65*(1.-normal.z));
      float water = smoothstep(.015,.1,day.b-day.r);
      float specular = pow(max(dot(reflect(-sun,normal),vec3(0.,0.,1.)),0.),40.) * water;
      color += vec3(.44,.63,.72)*specular*.26*max(incidence,0.);
      float rim = pow(1.-normal.z,3.1);
      color += mix(vec3(.035,.15,.34),vec3(.30,.16,.07),dawn*.6) * rim * (.32+.68*dayMask);

      // Angular distance on the sphere: 0..PI reaches every point on Earth.
      float sourceLat = radians(35.42), sourceLon = radians(129.28);
      vec3 source = vec3(cos(sourceLat)*sin(sourceLon),sin(sourceLat),cos(sourceLat)*cos(sourceLon));
      float angularDistance = acos(clamp(dot(world,source),-1.,1.));
      float waveLight = 0.;
      for (int i=0;i<3;i++) {
        float progress = fract(uTime/96. + float(i)/3. + .035);
        float front = progress*PI;
        float diff = abs(angularDistance-front);
        float sharp = exp(-pow(diff/.012,2.));
        float halo = exp(-pow(diff/.045,2.))*.18;
        float fade = smoothstep(0.,.055,progress)*(1.-smoothstep(.90,1.,progress));
        waveLight += (sharp+halo)*fade;
      }
      color += vec3(1.,.77,.31)*waveLight*.55*(.45+.55*normal.z);
      gl_FragColor = vec4(color,1.);
    }`;
  function shader(type, code) {
    const value = gl.createShader(type);
    gl.shaderSource(value, code); gl.compileShader(value);
    if (!gl.getShaderParameter(value, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(value));
    return value;
  }
  let program;
  try {
    program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Earth renderer could not initialize');
    gl.useProgram(program);
  } catch (error) { console.warn('Earth renderer:', error.message); fallback(); return; }
  const vertices = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'aPosition');
  gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  const timeLocation = gl.getUniformLocation(program,'uTime');
  const sizeLocation = gl.getUniformLocation(program,'uResolution');
  let ready = false, active = true, elapsed = 0, previous = 0, renderedAt = 0;
  function texture(url, unit, uniform) {
    return new Promise((resolve,reject) => {
      const image = new Image();
      image.onload = () => {
        gl.activeTexture(gl.TEXTURE0+unit);
        const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.uniform1i(gl.getUniformLocation(program,uniform),unit);
        resolve();
      };
      image.onerror = reject; image.src = url;
    });
  }
  function resize() {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio || 1,1.5);
    canvas.width = Math.max(1,Math.round(rect.width*scale));
    canvas.height = Math.max(1,Math.round(rect.height*scale));
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform2f(sizeLocation,canvas.width,canvas.height);
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(entries => { active = entries[0].isIntersecting; }).observe(map);
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); ready=false; fallback(); });
  Promise.all([texture('css/earth-day.png',0,'uDay'),texture('css/earth-night.png',1,'uNight')])
    .then(() => { ready=true; resize(); map.dataset.renderer='webgl'; })
    .catch(() => { fallback(); });
  function frame(now) {
    const delta = previous ? Math.min((now-previous)/1000,.1) : 0;
    previous = now;
    if (ready && active && !document.hidden) {
      if (!paused) elapsed += delta;
      if (now-renderedAt >= 1000/24) {
        gl.uniform1f(timeLocation,elapsed);
        gl.drawArrays(gl.TRIANGLES,0,6);
        renderedAt = now;
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
