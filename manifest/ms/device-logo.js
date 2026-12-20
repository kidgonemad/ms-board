/* MS logo on the 3D device. The site's model carries the old maker mark (a dotted M over a word) as dark pieces
   (material "logo") plugging a matching cut through the shell. Called with the loaded glTF scene, this:
   1. fits the panel's curved surface around the mark from the shell's own points,
   2. lifts the cut's sunken points onto that surface and gives the rims the surface normal,
   3. presses the old plugs flat onto the surface and dresses them in the shell's material and texture mapping,
      so the circles and letters disappear into plain panel,
   4. adds the MS logo as real raised blocks in the old pieces' dark metal, following the surface.
   The new logo is a child of the old mesh, so it follows the wing when the device opens.
   three.js classes are taken from the loaded objects (the bundle doesn't expose them). */
(function () {
  // MS logo blocks in the OG logo's own units (viewBox 16 16 1324 173): [x, y, w, h], y down
  var SX = 1296 / 1324, SY = 273 / 173;
  function og(x, y, w, h) { return [x, y, w, h]; }
  var RECTS = [
    [16, 16, 366, 37], [33, 53, 67, 136], [314, 53, 68, 76], [398, 16, 292, 37], [623, 53, 67, 136],      // M
    [707, 16, 633, 37], [707, 75, 633, 47], [1264, 122, 76, 24], [707, 146, 633, 43]                      // S
  ];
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
      var p = new V(), n = new V(), nA = new V(), c = new V();
      for (var i = 0; i < pos.count; i++) { c.add(p.fromBufferAttribute(pos, i)); if (nor) nA.add(n.fromBufferAttribute(nor, i)); }
      c.multiplyScalar(1 / pos.count);
      // the face normal: the direction the old pieces spread least along
      var C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      for (var b = 0; b < pos.count; b++) { p.fromBufferAttribute(pos, b).sub(c); var d = [p.x, p.y, p.z]; for (var r = 0; r < 3; r++) for (var s = 0; s < 3; s++) C[r][s] += d[r] * d[s]; }
      var E = jacobi(C), nf = new V(E[0], E[1], E[2]).normalize();
      if (nA.lengthSq() > 1e-8 && nf.dot(nA) < 0) nf.negate();
      var up = new V(0, 1, 0).transformDirection(m.matrixWorld.clone().invert());
      up.sub(nf.clone().multiplyScalar(up.dot(nf))).normalize();
      var right = up.clone().cross(nf).normalize();
      var w = 0, h = 0, dmin = Infinity, dmax = -Infinity, umid = 0, umin = Infinity, umax = -Infinity;
      for (var k = 0; k < pos.count; k++) {
        p.fromBufferAttribute(pos, k).sub(c); var pu = p.dot(right), pv = p.dot(up), pd = p.dot(nf);
        w = Math.max(w, Math.abs(pu)); h = Math.max(h, Math.abs(pv)); dmin = Math.min(dmin, pd); dmax = Math.max(dmax, pd);
        umin = Math.min(umin, pv); umax = Math.max(umax, pv);
      }
      var span = Math.max(dmax - dmin, 1e-4);
      // 1. hide the old pieces (material only, so the new logo can live under this mesh)
      var dark = m.material.clone(); m.material = m.material.clone(); m.material.visible = false;
      // 2. fill the cut: the old mark sits at the bottom of a shallow groove; fit the panel surface around it
      //    (d = quadratic in u, v) and lift every groove point onto that surface, so the circles and letters close up
      var fitS = null, thr = dmax + span, shellMat = null, shellUV = null;
      function Z(u, v) { var k = fitS; return k[0] + k[1] * u + k[2] * v + k[3] * u * u + k[4] * v * v + k[5] * u * v; }
      function solve(Am, bv) {  // 6x6 normal equations, Gaussian elimination
        var N = bv.length, M2 = Am.map(function (r, i) { return r.concat([bv[i]]); });
        for (var col = 0; col < N; col++) {
          var piv = col; for (var r2 = col + 1; r2 < N; r2++) if (Math.abs(M2[r2][col]) > Math.abs(M2[piv][col])) piv = r2;
          var tmp = M2[col]; M2[col] = M2[piv]; M2[piv] = tmp;
          for (r2 = 0; r2 < N; r2++) if (r2 !== col) { var f = M2[r2][col] / M2[col][col]; for (var c2 = col; c2 <= N; c2++) M2[r2][c2] -= f * M2[col][c2]; }
        }
        return M2.map(function (r, i) { return r[N] / r[i]; });
      }
      m.parent.children.forEach(function (sh) {
        if (sh === m || !sh.isMesh || !sh.geometry || !sh.geometry.attributes.position) return;
        var sp = sh.geometry.attributes.position, sn = sh.geometry.attributes.normal;
        var toM = m.matrixWorld.clone().invert().multiply(sh.matrixWorld), toS = toM.clone().invert();
        var mx = w * 1.08 + span * 3, my = h * 1.08 + span * 3, U = [], Vv = [], D = [], ix = [];
        for (var a = 0; a < sp.count; a++) {
          p.fromBufferAttribute(sp, a).applyMatrix4(toM).sub(c);
          var pu = p.dot(right), pv = p.dot(up), pd = p.dot(nf);
          if (Math.abs(pu) < mx * 1.35 && Math.abs(pv) < my * 1.2 && pd > dmin - span * 8 && pd < span * 30) { U.push(pu); Vv.push(pv); D.push(pd); ix.push(a); }
        }
        var AtA = [0, 0, 0, 0, 0, 0].map(function () { return [0, 0, 0, 0, 0, 0]; }), Atb = [0, 0, 0, 0, 0, 0], nfit = 0;
        for (var q = 0; q < ix.length; q++) if (D[q] > thr) {
          var row = [1, U[q], Vv[q], U[q] * U[q], Vv[q] * Vv[q], U[q] * Vv[q]];
          for (var r3 = 0; r3 < 6; r3++) { Atb[r3] += row[r3] * D[q]; for (var c3 = 0; c3 < 6; c3++) AtA[r3][c3] += row[r3] * row[c3]; }
          nfit++;
        }
        if (nfit < 12) return;
        fitS = solve(AtA, Atb);
        // texture coordinates on the panel, as a linear map of (u, v), so the filled floor reads as the same skin
        var uvA = sh.geometry.attributes.uv, uvFit = null;
        if (uvA) {
          var B = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], bx = [0, 0, 0], by = [0, 0, 0];
          for (q = 0; q < ix.length; q++) if (D[q] > thr) {
            var rw = [1, U[q], Vv[q]], tu = uvA.getX(ix[q]), tv = uvA.getY(ix[q]);
            for (var i3 = 0; i3 < 3; i3++) { bx[i3] += rw[i3] * tu; by[i3] += rw[i3] * tv; for (var j3 = 0; j3 < 3; j3++) B[i3][j3] += rw[i3] * rw[j3]; }
          }
          uvFit = [solve(B, bx), solve(B, by)];
        }
        shellMat = sh.material; shellUV = uvFit;
        var moved = 0;
        for (q = 0; q < ix.length; q++) {
          if (Math.abs(U[q]) > mx || Math.abs(Vv[q]) > my) continue;
          var z = Z(U[q], Vv[q]), sunk = D[q] <= thr && z - D[q] >= span * .5;
          if (!sunk && Math.abs(D[q] - z) > span * 2) continue;          // the rim of each hole: same surface, needs the surface normal
          var gu = fitS[1] + 2 * fitS[3] * U[q] + fitS[5] * Vv[q], gv = fitS[2] + 2 * fitS[4] * Vv[q] + fitS[5] * U[q];
          var nrm = nf.clone().sub(right.clone().multiplyScalar(gu)).sub(up.clone().multiplyScalar(gv)).normalize();
          if (sunk) { p.fromBufferAttribute(sp, ix[q]).applyMatrix4(toM).add(nf.clone().multiplyScalar(z - D[q])).applyMatrix4(toS); sp.setXYZ(ix[q], p.x, p.y, p.z); }
          if (uvFit) uvA.setXY(ix[q], uvFit[0][0] + uvFit[0][1] * U[q] + uvFit[0][2] * Vv[q], uvFit[1][0] + uvFit[1][1] * U[q] + uvFit[1][2] * Vv[q]);
          if (sn) { var ns = nrm.transformDirection(toS); sn.setXYZ(ix[q], ns.x, ns.y, ns.z); }
          moved++;
        }
        if (moved) { sp.needsUpdate = true; if (sn) sn.needsUpdate = true; if (uvA) uvA.needsUpdate = true; sh.geometry.computeBoundingSphere(); }
        window.__msFill = (window.__msFill || 0) + moved;
      });
      if (!fitS) fitS = [dmax, 0, 0, 0, 0, 0];
      // the cut goes right through the shell: the old pieces are its plugs. Press them flat onto the panel surface
      // and dress them in the shell's own skin, so they read as plain panel
      if (shellMat) {
        var lu = g.attributes.uv; if (!lu && shellUV) { lu = new pos.constructor(new Float32Array(pos.count * 2), 2); g.setAttribute('uv', lu); }
        for (var e2 = 0; e2 < pos.count; e2++) {
          p.fromBufferAttribute(pos, e2).sub(c); var eu = p.dot(right), ev = p.dot(up), ed = p.dot(nf), ez = Z(eu, ev) - span * .02;
          p.add(nf.clone().multiplyScalar(ez - ed)).add(c); pos.setXYZ(e2, p.x, p.y, p.z);
          var gu2 = fitS[1] + 2 * fitS[3] * eu + fitS[5] * ev, gv2 = fitS[2] + 2 * fitS[4] * ev + fitS[5] * eu;
          var n2 = nf.clone().sub(right.clone().multiplyScalar(gu2)).sub(up.clone().multiplyScalar(gv2)).normalize();
          if (nor) nor.setXYZ(e2, n2.x, n2.y, n2.z);
          if (lu && shellUV) lu.setXY(e2, shellUV[0][0] + shellUV[0][1] * eu + shellUV[0][2] * ev, shellUV[1][0] + shellUV[1][1] * eu + shellUV[1][2] * ev);
        }
        pos.needsUpdate = true; if (nor) nor.needsUpdate = true; if (lu) lu.needsUpdate = true; g.computeBoundingSphere();
        m.material = shellMat;
      }
      // 3. the MS logo as raised blocks on that surface, centred on the panel
      var LW = w * 2 * 1.05, LH = LW * 173 / 1324, rise = span * 1.2, sink = span * .6;
      var ou = 0, ov = (umin + umax) / 2;
      var pa = [], nn = [];
      function P(u, v, dz) { var z = Z(ou + u, ov + v) + dz; return c.clone().add(right.clone().multiplyScalar(ou + u)).add(up.clone().multiplyScalar(ov + v)).add(nf.clone().multiplyScalar(z)); }
      function quad(a, b2, c2, d2, nrm) { [a, b2, c2, a, c2, d2].forEach(function (q) { pa.push(q.x, q.y, q.z); nn.push(nrm.x, nrm.y, nrm.z); }); }
      RECTS.forEach(function (R) {
        var u0 = (R[0] - 678) / 1324 * LW, u1 = (R[0] + R[2] - 678) / 1324 * LW;
        var v1 = -(R[1] - 102.5) / 173 * LH, v0 = -(R[1] + R[3] - 102.5) / 173 * LH;
        var t00 = P(u0, v0, rise), t10 = P(u1, v0, rise), t11 = P(u1, v1, rise), t01 = P(u0, v1, rise);
        var b00 = P(u0, v0, -sink), b10 = P(u1, v0, -sink), b11 = P(u1, v1, -sink), b01 = P(u0, v1, -sink);
        quad(t00, t10, t11, t01, nf);
        quad(b00, b10, t10, t00, up.clone().negate()); quad(b10, b11, t11, t10, right);
        quad(b11, b01, t01, t11, up); quad(b01, b00, t00, t01, right.clone().negate());
      });
      var G = g.constructor, A = pos.constructor, geo = new G();
      geo.setAttribute('position', new A(new Float32Array(pa), 3)); geo.setAttribute('normal', new A(new Float32Array(nn), 3));
      dark.name = 'ms-logo'; dark.visible = true; dark.side = 2; dark.transparent = false; dark.opacity = 1;
      var logo = new m.constructor(geo, dark); logo.name = 'ms-logo'; m.add(logo);
    });
  };
})();
