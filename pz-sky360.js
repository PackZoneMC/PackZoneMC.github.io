/* PackZone MC — 360° cubemap sky viewer (same face math as the pack pages) */
(function () {
    'use strict';

    var VERT = 'attribute vec2 a;varying vec2 q;void main(){q=a;gl_Position=vec4(a,0.,1.);}';
    var FRAG =
        'precision mediump float;varying vec2 q;uniform float yaw,pitch,asp;uniform sampler2D t0,t1,t2,t3,t4,t5;' +
        'void main(){vec3 d=normalize(vec3(q.x*asp,q.y,-1.));float c=cos(pitch),s=sin(pitch);' +
        'd=vec3(d.x,d.y*c-d.z*s,d.y*s+d.z*c);c=cos(yaw);s=sin(yaw);d=vec3(d.x*c-d.z*s,d.y,d.x*s+d.z*c);' +
        'vec3 a2=abs(d);vec2 u;' +
        'if(a2.y>=a2.x&&a2.y>=a2.z){u=d.xz/a2.y;if(d.y>0.)gl_FragColor=texture2D(t4,vec2(u.x+1.,1.-u.y)*.5);' +
        'else gl_FragColor=texture2D(t5,vec2(u.x+1.,u.y+1.)*.5);}' +
        'else if(a2.x>=a2.z){u=d.zy/a2.x;if(d.x>0.)gl_FragColor=texture2D(t1,vec2(u.x+1.,1.-u.y)*.5);' +
        'else gl_FragColor=texture2D(t3,vec2(1.-u.x,1.-u.y)*.5);}' +
        'else{u=d.xy/a2.z;if(d.z<0.)gl_FragColor=texture2D(t0,vec2(u.x+1.,1.-u.y)*.5);' +
        'else gl_FragColor=texture2D(t2,vec2(1.-u.x,1.-u.y)*.5);}}';

    function loadImg(src) {
        return new Promise(function (ok, bad) {
            var im = new Image();
            im.onload = function () { ok(im); };
            im.onerror = function () { bad(new Error('img')); };
            im.src = src;
        });
    }

    /* procedural default sky (same gradients as the old CSS box) */
    function defaultFaces() {
        function grad(stops, vertical) {
            var c = document.createElement('canvas');
            c.width = 256; c.height = 256;
            var x = c.getContext('2d');
            var g = vertical ? x.createLinearGradient(0, 0, 0, 256) : x.createLinearGradient(0, 0, 0, 256);
            stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
            x.fillStyle = g;
            x.fillRect(0, 0, 256, 256);
            return c;
        }
        var side = grad([[0, '#0b2a5b'], [.34, '#1e63c4'], [.62, '#5aa7e8'], [.84, '#a8d8f8'], [1, '#e8f4fd']], true);
        var front = grad([[0, '#0b2a5b'], [.34, '#1e63c4'], [.62, '#5aa7e8'], [.84, '#a8d8f8'], [1, '#e8f4fd']], true);
        var fx = front.getContext('2d');
        var sun = fx.createRadialGradient(160, 96, 0, 160, 96, 96);
        sun.addColorStop(0, 'rgba(255,244,214,.95)');
        sun.addColorStop(.35, 'rgba(255,240,190,.35)');
        sun.addColorStop(1, 'rgba(255,240,190,0)');
        fx.fillStyle = sun;
        fx.fillRect(0, 0, 256, 256);
        var top = grad([[0, '#8fc7ee'], [1, '#2e7ad0']], false);
        var tx = top.getContext('2d');
        var glow = tx.createRadialGradient(128, 128, 0, 128, 128, 128);
        glow.addColorStop(0, 'rgba(214,236,255,.9)');
        glow.addColorStop(.5, 'rgba(160,205,250,.45)');
        glow.addColorStop(1, 'rgba(160,205,250,0)');
        tx.fillStyle = glow;
        tx.fillRect(0, 0, 256, 256);
        var bottom = grad([[0, '#123a2e'], [.6, '#1d5e46'], [1, '#2a7a58']], false);
        return [front, side, side, side, top, bottom];
    }

    /* container: element; height: css px; spinSpeed: rad/frame */
    window.pzSky360 = function (opts) {
        var host = typeof opts.container === 'string' ? document.getElementById(opts.container) : opts.container;
        if (!host) return null;
        var L = (document.documentElement.lang || 'fa').toLowerCase().indexOf('en') === 0 ? 'en' : 'fa';
        var TXT = opts.labels || (L === 'fa'
            ? { gl: 'مرورگرت WebGL رو پشتیبانی نمی‌کنه.', fail: 'اسکای لود نشد.' }
            : { gl: 'Your browser does not support WebGL.', fail: 'Could not load the sky.' });

        host.style.position = host.style.position || 'relative';
        host.style.overflow = 'hidden';
        var cv = document.createElement('canvas');
        cv.style.cssText = 'width:100%;height:100%;display:block;touch-action:none;cursor:grab';
        cv.addEventListener('pointerdown', function () { cv.style.cursor = 'grabbing'; });
        window.addEventListener('pointerup', function () { cv.style.cursor = 'grab'; });
        host.appendChild(cv);

        var gl = cv.getContext('webgl', { preserveDrawingBuffer: true });
        if (!gl) {
            var msg = document.createElement('div');
            msg.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#9fc6ff;font-size:.9rem;background:rgba(3,7,16,.55)';
            msg.textContent = TXT.gl;
            host.appendChild(msg);
            return { open: function () { }, reset: function () { }, toggleSpin: function () { }, setSpin: function () { } };
        }

        function shader(type, src) {
            var s = gl.createShader(type);
            gl.shaderSource(s, src);
            gl.compileShader(s);
            return s;
        }
        var prog = gl.createProgram();
        gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
        gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
        gl.linkProgram(prog);
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        var a = gl.getAttribLocation(prog, 'a');
        gl.enableVertexAttribArray(a);
        gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
        var loc = { yaw: gl.getUniformLocation(prog, 'yaw'), pitch: gl.getUniformLocation(prog, 'pitch'), asp: gl.getUniformLocation(prog, 'asp') };
        var tex = [0, 1, 2, 3, 4, 5].map(function (i) {
            var t = gl.createTexture();
            gl.activeTexture(gl.TEXTURE0 + i);
            gl.bindTexture(gl.TEXTURE_2D, t);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.uniform1i(gl.getUniformLocation(prog, 't' + i), i);
            return t;
        });

        var yaw = 0, pitch = 0, spin = opts.spin !== false, drag = null, idle = 0;
        var spinSpeed = opts.spinSpeed || .005;

        function bind(unit, im) {
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, tex[unit]);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
        }

        function render() {
            var w = cv.clientWidth, h = cv.clientHeight;
            if (!w || !h) return;
            if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
            gl.viewport(0, 0, w, h);
            gl.uniform1f(loc.yaw, yaw);
            gl.uniform1f(loc.pitch, pitch);
            gl.uniform1f(loc.asp, w / h);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }

        cv.addEventListener('pointerdown', function (e) {
            drag = { x: e.clientX, y: e.clientY, y0: yaw, p0: pitch };
            idle = Date.now();
            cv.setPointerCapture(e.pointerId);
        });
        cv.addEventListener('pointermove', function (e) {
            if (!drag) return;
            yaw = drag.y0 - (e.clientX - drag.x) * .005;
            pitch = Math.max(-1.5, Math.min(1.5, drag.p0 + (e.clientY - drag.y) * .005));
            idle = Date.now();
            render();
        });
        ['pointerup', 'pointercancel'].forEach(function (ev) {
            cv.addEventListener(ev, function () { drag = null; idle = Date.now(); });
        });

        (function loop() {
            if (!drag && spin && Date.now() - idle > 1500) yaw += spinSpeed;
            render();
            requestAnimationFrame(loop);
        })();

        /* start with the procedural sky */
        defaultFaces().forEach(function (c, i) { bind(i, c); });
        render();

        return {
            open: function (faces) {
                var imgs = faces.map(function (f) { return (f && f.tagName === 'CANVAS') ? Promise.resolve(f) : loadImg(f); });
                return Promise.all(imgs).then(function (im) {
                    for (var f = 0; f < 6; f++) bind(f, im[f]);
                    render();
                    return true;
                }).catch(function () {
                    return false;
                });
            },
            reset: function () {
                yaw = 0; pitch = 0;
                if (spin) {
                    spin = false;
                    try { window.dispatchEvent(new CustomEvent('pzsky-spin', { detail: false })); } catch (e) { }
                }
                idle = Date.now();
                render();
            },
            toggleSpin: function () {
                spin = !spin;
                try { window.dispatchEvent(new CustomEvent('pzsky-spin', { detail: spin })); } catch (e) { }
                return spin;
            },
            setSpin: function (v) { spin = !!v; },
            setSpeed: function (v) { spinSpeed = v; },
            canvas: cv
        };
    };
})();
