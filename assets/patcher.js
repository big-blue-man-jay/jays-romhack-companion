/* In-browser patcher: applies a BPS patch to the player's own HeartGold ROM.
   Nothing is uploaded; the ROM never leaves the browser. */
(function () {
  'use strict';

  var CRC_TABLE = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes, end) {
    var c = 0xFFFFFFFF, n = end === undefined ? bytes.length : end;
    for (var i = 0; i < n; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function readU32(bytes, at) {
    return (bytes[at] | (bytes[at + 1] << 8) | (bytes[at + 2] << 16) | (bytes[at + 3] << 24)) >>> 0;
  }

  // BPS spec (byuu / Flips). Returns the patched ROM or throws an Error with a readable message.
  function applyBps(source, patch) {
    if (patch.length < 19 || String.fromCharCode(patch[0], patch[1], patch[2], patch[3]) !== 'BPS1') {
      throw new Error('The patch file is damaged (not a BPS patch).');
    }
    var pos = 4;
    function decode() {
      var data = 0, shift = 1;
      for (;;) {
        var x = patch[pos++];
        data += (x & 0x7F) * shift;
        if (x & 0x80) break;
        shift *= 128;
        data += shift;
      }
      return data;
    }
    var sourceSize = decode(), targetSize = decode(), metaSize = decode();
    pos += metaSize;

    var footer = patch.length - 12;
    var sourceCrc = readU32(patch, footer), targetCrc = readU32(patch, footer + 4), patchCrc = readU32(patch, footer + 8);
    if (crc32(patch, footer + 8) !== patchCrc) throw new Error('The patch file is damaged (checksum).');
    if (source.length !== sourceSize || crc32(source) !== sourceCrc) {
      throw new Error('This is not a clean US HeartGold ROM. Use an unmodified dump (game code IPKE).');
    }

    var target = new Uint8Array(targetSize);
    var out = 0, sourceRel = 0, targetRel = 0;
    while (pos < footer) {
      var data = decode(), command = data % 4, length = Math.floor(data / 4) + 1, d;
      if (command === 0) {            // SourceRead
        target.set(source.subarray(out, out + length), out); out += length;
      } else if (command === 1) {     // TargetRead
        target.set(patch.subarray(pos, pos + length), out); out += length; pos += length;
      } else if (command === 2) {     // SourceCopy
        d = decode(); sourceRel += (d % 2 ? -1 : 1) * Math.floor(d / 2);
        target.set(source.subarray(sourceRel, sourceRel + length), out); out += length; sourceRel += length;
      } else {                        // TargetCopy (may overlap, copy byte by byte)
        d = decode(); targetRel += (d % 2 ? -1 : 1) * Math.floor(d / 2);
        while (length--) target[out++] = target[targetRel++];
      }
    }
    if (crc32(target) !== targetCrc) throw new Error('Patching failed (result checksum). Please report this.');
    return target;
  }

  function init(root) {
    var release = (window.JRH_RELEASES || [])[0];
    var input = root.querySelector('[data-patcher-input]');
    var drop = root.querySelector('[data-patcher-drop]');
    var status = root.querySelector('[data-patcher-status]');
    var version = root.querySelector('[data-patcher-version]');
    if (version && release) version.textContent = release.version + (release.date ? ' · ' + release.date : ' · ' + release.status);

    function say(text, kind) {
      status.textContent = text;
      status.setAttribute('data-kind', kind || 'info');
    }

    function handle(file) {
      if (!file) return;
      if (!release || !release.patch) {
        say('The first release (' + (release ? release.version : 'v0.1 Beta') + ') is not out yet. The patcher works as soon as it is.', 'warn');
        return;
      }
      say('Reading your ROM…');
      file.arrayBuffer().then(function (buf) {
        var rom = new Uint8Array(buf);
        var code = String.fromCharCode(rom[12], rom[13], rom[14], rom[15]);
        if (code !== 'IPKE') throw new Error('This is not a US HeartGold ROM (game code ' + code.replace(/[^ -~]/g, '?') + ', expected IPKE).');
        say('Downloading the patch…');
        return fetch(release.patch).then(function (r) {
          if (!r.ok) throw new Error('Could not download the patch (' + r.status + ').');
          return r.arrayBuffer();
        }).then(function (patchBuf) {
          say('Patching… this takes a few seconds.');
          return new Promise(function (resolve) { setTimeout(resolve, 30); }).then(function () {
            return applyBps(rom, new Uint8Array(patchBuf));
          });
        });
      }).then(function (result) {
        var url = URL.createObjectURL(new Blob([result], { type: 'application/octet-stream' }));
        var a = document.createElement('a');
        a.href = url; a.download = release.file || 'Jays-Romhack.nds';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
        say('Done. Your patched ROM is downloading as ' + a.download + '.', 'ok');
      }).catch(function (err) {
        say(err && err.message ? err.message : 'Something went wrong.', 'error');
      });
    }

    input.addEventListener('change', function () { handle(input.files[0]); });
    ['dragenter', 'dragover'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('is-over'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('is-over'); });
    });
    drop.addEventListener('drop', function (e) { handle(e.dataTransfer.files[0]); });
  }

  window.JRH_PATCHER = { init: init, applyBps: applyBps, crc32: crc32 };
})();
