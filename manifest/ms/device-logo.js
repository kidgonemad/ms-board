/* MS logo on the 3D device. The site's model carries the maker mark as raised letters (material "logo")
   sitting in a matching cut in the shell. Called with the loaded glTF scene: hides the letters and fixes a dark
   nameplate with the MS logo over the spot, as a child of that mesh, so it follows the wing when the device opens.
   three.js classes are taken from the loaded objects (the bundle doesn't expose them). */
(function () {
  var SRC = '/ms-board/manifest/ms/ms-logo.svg';
  // eigenvector of the smallest eigenvalue of a symmetric 3x3 matrix (Jacobi rotations)
  function jacobi(M) {
    var a = M.map(function (r) { return r.slice(); }), v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (var it = 0; it < 50; it++) {
      var p = 0, q = 1; if (Math.abs(a[0][2]) > Math.abs(a[p][q])) { p = 0; q = 2; } if (Math.abs(a[1][2]) > Math.abs(a[p][q])) { p = 1; q = 2; }
      if (Math.abs(a[p][q]) < 1e-12) break;
      var th = .5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]), c = Math.cos(th), s = Math.sin(th);
      for (var k = 0; k < 3; k++) { var akp = a[k][p], akq = a[k][q]; a[k][p] = c * akp - s * akq; a[k][q] = s * akp + c * akq; }
      for (k = 0; k < 3; k++) { var apk = a[p][k], aqk = a[q][k]; a[p][k] = c * apk - s * aqk; a[q][k] = s * apk + c * aqk; }
      for (k = 0; k < 3; k++) { var vkp = v[k][p], vkq = v[k][q]; v[k][p] = c * vkp - s * vkq; v[k][q] = s * vkp + c * vkq; }
    }
    var i = [0, 1, 2].sort(function (x, y) { return a[x][x] - a[y][y]; })[0];
    return [v[0][i], v[1][i], v[2][i]];
  }
  window.msDeviceLogo = function (scene) {
    if (!scene || scene.userData.msLogo) return; scene.userData.msLogo = 1;
    scene.updateMatrixWorld(true);
    var logos = [];
    scene.traverse(function (o) { if (o.isMesh && o.material && o.material.name === 'logo') logos.push(o); });
    logos.forEach(function (m) {
      var g = m.geometry, pos = g.attributes.position, nor = g.attributes.normal, V = m.position.constructor;
      var min = new V(Infinity, Infinity, Infinity), max = new V(-Infinity, -Infinity, -Infinity), p = new V(), n = new V(), nA = new V();
      for (var i = 0; i < pos.count; i++) { p.fromBufferAttribute(pos, i); min.min(p); max.max(p); if (nor) { n.fromBufferAttribute(nor, i); nA.add(n); } }
      var c = min.clone().add(max).multiplyScalar(.5), size = max.clone().sub(min), big = Math.max(size.x, size.y, size.z);
      // the face normal: the direction the letter points spread least along (smallest eigenvector of their covariance)
      var C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], mean = new V();
      for (var a = 0; a < pos.count; a++) mean.add(p.fromBufferAttribute(pos, a)); mean.multiplyScalar(1 / pos.count);
      for (var b = 0; b < pos.count; b++) { p.fromBufferAttribute(pos, b).sub(mean); var d = [p.x, p.y, p.z]; for (var r = 0; r < 3; r++) for (var s = 0; s < 3; s++) C[r][s] += d[r] * d[s]; }
      var E = jacobi(C), nf = new V(E[0], E[1], E[2]).normalize();
      if (nA.lengthSq() > 1e-8 && nf.dot(nA) < 0) nf.negate();
      nA.copy(nf);
      var up = new V(0, 1, 0).transformDirection(m.matrixWorld.clone().invert());
      up.sub(nA.clone().multiplyScalar(up.dot(nA))).normalize();
      var right = up.clone().cross(nA).normalize();
      var w = 0, h = 0, depth = -Infinity;
      for (var k = 0; k < pos.count; k++) { p.fromBufferAttribute(pos, k).sub(c); w = Math.max(w, Math.abs(p.dot(right))); h = Math.max(h, Math.abs(p.dot(up))); depth = Math.max(depth, p.dot(nA)); }
      w *= 2; h *= 2;
      var pw = w * 1.7, ph = h * 1.18;                      // the plate covers the old mark with room for the wide MS logo
      var o = c.clone().add(nA.clone().multiplyScalar(depth + big * .03));
      var cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (s) { return o.clone().add(right.clone().multiplyScalar(s[0] * pw / 2)).add(up.clone().multiplyScalar(s[1] * ph / 2)); });
      var G = g.constructor, A = pos.constructor, geo = new G(), pa = [], nn = [];
      [0, 1, 2, 0, 2, 3].forEach(function (i) { pa.push(cs[i].x, cs[i].y, cs[i].z); nn.push(nA.x, nA.y, nA.z); });
      geo.setAttribute('position', new A(new Float32Array(pa), 3)); geo.setAttribute('normal', new A(new Float32Array(nn), 3));
      geo.setAttribute('uv', new A(new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]), 2));
      var mat = m.material.clone(); mat.name = 'ms-plate'; mat.transparent = false; mat.alphaTest = .5; mat.depthWrite = true; mat.side = 2; mat.color.setRGB(1, 1, 1);
      mat.metalness = .7; mat.roughness = .3; mat.opacity = 1; mat.visible = false;
      m.material = m.material.clone(); m.material.visible = false;
      var Tex = null; scene.traverse(function (x) { if (!Tex && x.isMesh && x.material && x.material.map) Tex = x.material.map.constructor; });
      var W = 1024, H = Math.round(W * ph / pw), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var img = new Image(); img.onload = function () {
        var x = cv.getContext('2d'), r = Math.min(W, H) * .07;
        x.fillStyle = '#cfd0d2'; x.beginPath(); x.moveTo(r, 0); x.arcTo(W, 0, W, H, r); x.arcTo(W, H, 0, H, r); x.arcTo(0, H, 0, 0, r); x.arcTo(0, 0, W, 0, r); x.fill();
        x.strokeStyle = 'rgba(0,0,0,.10)'; x.lineWidth = W * .006; x.stroke();
        var lw = W * .84, lh = lw * 173 / 1324, ly = H * .5 - lh * .5;
        var t = document.createElement('canvas'); t.width = lw; t.height = lh; var tx = t.getContext('2d');
        tx.drawImage(img, 0, 0, lw, lh); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = '#161616'; tx.fillRect(0, 0, lw, lh);
        x.drawImage(t, (W - lw) / 2, ly);
        var tex = new Tex(cv); tex.colorSpace = 'srgb'; tex.anisotropy = 8; tex.needsUpdate = true;
        mat.map = tex; mat.visible = true; mat.needsUpdate = true;
      };
      img.src = SRC;
      var plate = new m.constructor(geo, mat); plate.name = 'ms-plate'; plate.renderOrder = 2; m.add(plate);
    });
  };
})();
