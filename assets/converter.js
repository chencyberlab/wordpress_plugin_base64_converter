/* Base64 Converter — converter.js */
(function () {
    'use strict';

    // ── MIME detection ───────────────────────────────────────
    const MIME_MAP = [
        { mime: 'application/pdf',  ext: 'pdf',  icon: '📄', sig: [0x25,0x50,0x44,0x46] },           // %PDF
        { mime: 'image/png',        ext: 'png',  icon: '🖼️', sig: [0x89,0x50,0x4E,0x47] },           // \x89PNG
        { mime: 'image/jpeg',       ext: 'jpg',  icon: '🖼️', sig: [0xFF,0xD8,0xFF] },
        { mime: 'image/gif',        ext: 'gif',  icon: '🖼️', sig: [0x47,0x49,0x46,0x38] },           // GIF8
        { mime: 'image/webp',       ext: 'webp', icon: '🖼️', sig: [0x52,0x49,0x46,0x46] },           // RIFF
        { mime: 'image/bmp',        ext: 'bmp',  icon: '🖼️', sig: [0x42,0x4D] },                     // BM
        { mime: 'image/tiff',       ext: 'tiff', icon: '🖼️', sig: [0x49,0x49,0x2A,0x00] },
        { mime: 'image/svg+xml',    ext: 'svg',  icon: '🖼️', sig: null, textSig: '<svg' },
        { mime: 'application/zip',  ext: 'zip',  icon: '🗜️', sig: [0x50,0x4B,0x03,0x04] },           // PK
        { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                                    ext: 'docx', icon: '📝', sig: [0x50,0x4B,0x03,0x04] },
        { mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                                    ext: 'xlsx', icon: '📊', sig: [0x50,0x4B,0x03,0x04] },
        { mime: 'application/vnd.ms-excel',
                                    ext: 'xls',  icon: '📊', sig: [0xD0,0xCF,0x11,0xE0] },
        { mime: 'application/msword',
                                    ext: 'doc',  icon: '📝', sig: [0xD0,0xCF,0x11,0xE0] },
        { mime: 'audio/mpeg',       ext: 'mp3',  icon: '🎵', sig: [0xFF,0xFB] },
        { mime: 'audio/wav',        ext: 'wav',  icon: '🎵', sig: [0x52,0x49,0x46,0x46] },
        { mime: 'video/mp4',        ext: 'mp4',  icon: '🎬', sig: null, offset: 4, textSig: 'ftyp' },
        { mime: 'application/json', ext: 'json', icon: '🔧', sig: null, textSig: '{' },
        { mime: 'text/xml',         ext: 'xml',  icon: '🔧', sig: null, textSig: '<?xml' },
        { mime: 'text/html',        ext: 'html', icon: '🌐', sig: null, textSig: '<html' },
        { mime: 'text/plain',       ext: 'txt',  icon: '📃', sig: null },
    ];

    function detectFromBytes(bytes) {
        for (const entry of MIME_MAP) {
            if (entry.sig) {
                const offset = entry.offset || 0;
                if (bytes.length < offset + entry.sig.length) continue;
                const match = entry.sig.every((b, i) => bytes[offset + i] === b);
                if (match) return entry;
            }
        }
        // Text-based detection
        const head = new TextDecoder('utf-8', { fatal: false }).decode(bytes.slice(0, 64)).trim().toLowerCase();
        for (const entry of MIME_MAP) {
            if (entry.textSig && head.startsWith(entry.textSig.toLowerCase())) return entry;
        }
        return { mime: 'application/octet-stream', ext: 'bin', icon: '📦' };
    }

    function parseDataUri(input) {
        const match = input.trim().match(/^data:([^;]+);base64,(.+)$/s);
        if (match) return { mime: match[1], b64: match[2].trim() };
        return { mime: null, b64: input.trim() };
    }

    function formatSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / 1048576).toFixed(2) + ' MB';
    }

    // ── DECODE TAB ───────────────────────────────────────────
    const decodeInput       = document.getElementById('decode-input');
    const decodeDetection   = document.getElementById('decode-detection');
    const detectIcon        = document.getElementById('detect-icon');
    const detectType        = document.getElementById('detect-type');
    const detectSize        = document.getElementById('detect-size');
    const decodeFilename    = document.getElementById('decode-filename');
    const decodeExt         = document.getElementById('decode-ext');
    const decodeDownloadBtn = document.getElementById('decode-download-btn');
    const decodePreviewBtn  = document.getElementById('decode-preview-btn');
    const decodePreview     = document.getElementById('decode-preview-area');
    const decodeError       = document.getElementById('decode-error');

    let currentBytes   = null;
    let currentEntry   = null;
    let previewVisible = false;

    function showError(msg) {
        decodeError.textContent = msg;
        decodeError.classList.remove('hidden');
        decodeDetection.classList.add('hidden');
        decodeDownloadBtn.disabled = true;
        decodePreviewBtn.disabled = true;
        currentBytes = null;
    }

    function clearError() {
        decodeError.classList.add('hidden');
    }

    function processDecodeInput() {
        const raw = decodeInput.value.trim();
        clearError();
        decodeDetection.classList.add('hidden');
        decodePreview.classList.add('hidden');
        previewVisible = false;

        if (!raw) {
            decodeDownloadBtn.disabled = true;
            decodePreviewBtn.disabled = true;
            currentBytes = null;
            decodeExt.value = '';
            return;
        }

        try {
            const { mime: uriMime, b64 } = parseDataUri(raw);

            // Validate base64 characters
            const cleaned = b64.replace(/\s/g, '');
            if (!/^[A-Za-z0-9+/=]+$/.test(cleaned)) {
                showError('Invalid Base64: contains characters outside the Base64 alphabet.');
                return;
            }

            const binary = atob(cleaned);
            const bytes  = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

            currentBytes = bytes;
            const entry = detectFromBytes(bytes);
            currentEntry = entry;

            // If data URI had a MIME, trust it for display but still use magic bytes ext
            const displayMime = uriMime || entry.mime;

            detectIcon.textContent = entry.icon;
            detectType.textContent = displayMime;
            detectSize.textContent = formatSize(bytes.length);
            decodeDetection.classList.remove('hidden');

            decodeExt.value = entry.ext;
            if (!decodeFilename.value) decodeFilename.placeholder = 'output';

            decodeDownloadBtn.disabled = false;
            decodePreviewBtn.disabled  = !isPreviewable(entry.mime);

        } catch (e) {
            showError('Failed to decode Base64: ' + e.message);
        }
    }

    function isPreviewable(mime) {
        return mime.startsWith('image/') ||
               mime === 'application/pdf' ||
               mime === 'text/plain'      ||
               mime === 'application/json'||
               mime === 'text/xml'        ||
               mime === 'text/html';
    }

    decodeInput.addEventListener('input', processDecodeInput);

    document.getElementById('decode-paste-btn').addEventListener('click', async () => {
        try {
            const text = await navigator.clipboard.readText();
            decodeInput.value = text;
            processDecodeInput();
        } catch(e) {
            showError('Clipboard access denied. Please paste manually with Ctrl+V.');
        }
    });

    document.getElementById('decode-clear-btn').addEventListener('click', () => {
        decodeInput.value = '';
        processDecodeInput();
        decodeFilename.value = '';
        decodeExt.value = '';
        decodePreview.innerHTML = '';
        decodePreview.classList.add('hidden');
    });

    decodeDownloadBtn.addEventListener('click', () => {
        if (!currentBytes) return;
        const name = (decodeFilename.value.trim() || 'output') + '.' + (decodeExt.value || 'bin');
        const blob = new Blob([currentBytes], { type: currentEntry ? currentEntry.mime : 'application/octet-stream' });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href     = url;
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
    });

    decodePreviewBtn.addEventListener('click', () => {
        if (!currentBytes || !currentEntry) return;

        if (previewVisible) {
            decodePreview.classList.add('hidden');
            decodePreview.innerHTML = '';
            decodePreviewBtn.textContent = 'Preview';
            previewVisible = false;
            return;
        }

        const mime = currentEntry.mime;
        decodePreview.innerHTML = '';

        if (mime.startsWith('image/')) {
            const blob = new Blob([currentBytes], { type: mime });
            const url  = URL.createObjectURL(blob);
            const img  = document.createElement('img');
            img.src    = url;
            img.onload = () => URL.revokeObjectURL(url);
            decodePreview.appendChild(img);

        } else if (mime === 'application/pdf') {
            const blob    = new Blob([currentBytes], { type: mime });
            const url     = URL.createObjectURL(blob);
            const iframe  = document.createElement('iframe');
            iframe.src    = url;
            decodePreview.appendChild(iframe);

        } else {
            const text = new TextDecoder('utf-8', { fatal: false }).decode(currentBytes);
            const pre  = document.createElement('pre');
            pre.textContent = text;
            decodePreview.appendChild(pre);
        }

        decodePreview.classList.remove('hidden');
        decodePreviewBtn.textContent = 'Hide Preview';
        previewVisible = true;
    });

    // ── ENCODE TAB ───────────────────────────────────────────
    const dropzone       = document.getElementById('encode-dropzone');
    const fileInput      = document.getElementById('encode-file-input');
    const fileInfo       = document.getElementById('encode-file-info');
    const fileIcon       = document.getElementById('encode-file-icon');
    const fileName       = document.getElementById('encode-file-name');
    const fileSize       = document.getElementById('encode-file-size');
    const clearFileBtn   = document.getElementById('encode-clear-file');
    const encodeOutput   = document.getElementById('encode-output');
    const outputBox      = document.getElementById('encode-output-box');
    const encodeCopyBtn  = document.getElementById('encode-copy-btn');
    const encodeStats    = document.getElementById('encode-stats');
    const dataUriToggle  = document.getElementById('encode-data-uri');
    const copyToast      = document.getElementById('encode-copy-toast');
    const placeholder    = outputBox.querySelector('.b64c-output-placeholder');

    let encodeFile = null;

    function encodeFileToBase64(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const dataUri = e.target.result; // data:<mime>;base64,<b64>
            const b64     = dataUri.split(',')[1];
            const mime    = file.type || 'application/octet-stream';
            const entry   = MIME_MAP.find(m => m.mime === mime) ||
                            detectFromBytes(new Uint8Array(e.target.result));

            fileIcon.textContent = (entry && entry.icon) ? entry.icon : '📦';
            fileName.textContent = file.name;
            fileSize.textContent = formatSize(file.size);
            fileInfo.classList.remove('hidden');

            const output = dataUriToggle.checked ? dataUri : b64;
            encodeOutput.value = output;
            outputBox.classList.add('has-content');
            placeholder.style.display = 'none';

            // Stats
            const encodedSize = output.length;
            document.getElementById('encode-original-size').textContent = formatSize(file.size);
            document.getElementById('encode-encoded-size').textContent  = formatSize(encodedSize);
            const ratio = ((encodedSize / file.size) * 100).toFixed(0);
            document.getElementById('encode-ratio').textContent = '+' + (ratio - 100) + '% overhead';
            encodeStats.classList.remove('hidden');

            encodeCopyBtn.disabled = false;
        };
        reader.readAsDataURL(file);
    }

    function handleFileSelect(file) {
        encodeFile = file;
        encodeFileToBase64(file);
    }

    dropzone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
        if (e.target.files[0]) handleFileSelect(e.target.files[0]);
    });

    dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('drag-over');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
    dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('drag-over');
        if (e.dataTransfer.files[0]) handleFileSelect(e.dataTransfer.files[0]);
    });

    clearFileBtn.addEventListener('click', () => {
        encodeFile = null;
        fileInput.value = '';
        fileInfo.classList.add('hidden');
        encodeOutput.value = '';
        outputBox.classList.remove('has-content');
        placeholder.style.display = '';
        encodeStats.classList.add('hidden');
        encodeCopyBtn.disabled = true;
    });

    dataUriToggle.addEventListener('change', () => {
        if (encodeFile) encodeFileToBase64(encodeFile);
    });

    encodeCopyBtn.addEventListener('click', () => {
        if (!encodeOutput.value) return;
        navigator.clipboard.writeText(encodeOutput.value).then(() => {
            copyToast.classList.remove('hidden');
            setTimeout(() => copyToast.classList.add('hidden'), 2000);
        });
    });

    // ── TABS ─────────────────────────────────────────────────
    document.querySelectorAll('.b64c-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.b64c-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.b64c-panel').forEach(p => p.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
        });
    });

})();
