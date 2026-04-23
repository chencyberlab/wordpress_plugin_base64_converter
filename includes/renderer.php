<?php
if ( ! defined( 'ABSPATH' ) ) exit;

function b64c_render_html( $context = 'admin' ) {
    $wrap_class = 'b64c-wrap b64c-context-' . esc_attr( $context );
    ?>
    <div id="b64c-app" class="<?php echo $wrap_class; ?>">

        <header class="b64c-header">
            <div class="b64c-header-inner">
                <div class="b64c-logo">
                    <span class="b64c-logo-icon">⬡</span>
                    <span class="b64c-logo-text">Base64 <em>Converter</em></span>
                </div>
                <div class="b64c-tabs">
                    <button class="b64c-tab active" data-tab="decode">
                        <span class="tab-icon">↓</span> Decode → File
                    </button>
                    <button class="b64c-tab" data-tab="encode">
                        <span class="tab-icon">↑</span> File → Base64
                    </button>
                </div>
            </div>
        </header>

        <!-- DECODE TAB -->
        <div class="b64c-panel active" id="tab-decode">
            <div class="b64c-section">
                <div class="b64c-input-header">
                    <label>Base64 Input</label>
                    <div class="b64c-input-actions">
                        <button class="b64c-btn-ghost" id="decode-paste-btn">Paste</button>
                        <button class="b64c-btn-ghost" id="decode-clear-btn">Clear</button>
                    </div>
                </div>
                <textarea
                    id="decode-input"
                    class="b64c-textarea"
                    placeholder="Paste Base64 string here — data URI or raw (e.g. data:application/pdf;base64,JVBERi0x... or just the raw string)"
                    spellcheck="false"
                ></textarea>

                <div id="decode-detection" class="b64c-detection hidden">
                    <div class="b64c-detection-inner">
                        <span class="b64c-detect-icon" id="detect-icon">📄</span>
                        <div class="b64c-detect-info">
                            <span class="b64c-detect-label">Detected</span>
                            <span class="b64c-detect-type" id="detect-type">Unknown</span>
                        </div>
                        <div class="b64c-detect-size" id="detect-size">—</div>
                    </div>
                </div>

                <div class="b64c-filename-row">
                    <div class="b64c-field">
                        <label>Filename</label>
                        <input type="text" id="decode-filename" class="b64c-input" placeholder="output" />
                    </div>
                    <div class="b64c-field b64c-field-ext">
                        <label>Extension</label>
                        <input type="text" id="decode-ext" class="b64c-input" placeholder="auto" readonly />
                    </div>
                </div>

                <div class="b64c-actions">
                    <button class="b64c-btn-primary" id="decode-download-btn" disabled>
                        <span>↓</span> Download File
                    </button>
                    <button class="b64c-btn-secondary" id="decode-preview-btn" disabled>
                        Preview
                    </button>
                </div>

                <div id="decode-preview-area" class="b64c-preview hidden"></div>
                <div id="decode-error" class="b64c-error hidden"></div>
            </div>
        </div>

        <!-- ENCODE TAB -->
        <div class="b64c-panel" id="tab-encode">
            <div class="b64c-section">

                <div class="b64c-dropzone" id="encode-dropzone">
                    <div class="b64c-dropzone-inner">
                        <div class="b64c-drop-icon">⬡</div>
                        <p class="b64c-drop-title">Drop any file here</p>
                        <p class="b64c-drop-sub">or click to browse</p>
                        <input type="file" id="encode-file-input" style="display:none" />
                    </div>
                </div>

                <div id="encode-file-info" class="b64c-file-info hidden">
                    <span class="b64c-file-icon" id="encode-file-icon">📄</span>
                    <div class="b64c-file-meta">
                        <span class="b64c-file-name" id="encode-file-name">—</span>
                        <span class="b64c-file-size" id="encode-file-size">—</span>
                    </div>
                    <button class="b64c-btn-ghost" id="encode-clear-file">✕</button>
                </div>

                <div class="b64c-output-header">
                    <label>Base64 Output</label>
                    <div class="b64c-output-toggles">
                        <label class="b64c-toggle-label">
                            <input type="checkbox" id="encode-data-uri" checked />
                            <span>Include data URI prefix</span>
                        </label>
                    </div>
                </div>
                <div class="b64c-output-box" id="encode-output-box">
                    <div class="b64c-output-placeholder">Encoded output will appear here…</div>
                    <textarea id="encode-output" class="b64c-textarea b64c-output-textarea" readonly spellcheck="false"></textarea>
                </div>

                <div class="b64c-actions">
                    <button class="b64c-btn-primary" id="encode-copy-btn" disabled>
                        <span>⎘</span> Copy to Clipboard
                    </button>
                    <div class="b64c-encode-stats hidden" id="encode-stats">
                        <span id="encode-original-size">—</span>
                        <span class="b64c-stats-arrow">→</span>
                        <span id="encode-encoded-size">—</span>
                        <span class="b64c-stats-ratio" id="encode-ratio">—</span>
                    </div>
                </div>

                <div id="encode-copy-toast" class="b64c-toast hidden">Copied to clipboard!</div>
            </div>
        </div>

    </div>
    <?php
}
