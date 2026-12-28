// ../../../.gemini/antigravity/brain/cf2d3203-3520-4742-b236-845637dba62c/scratch/cf-edge-tts/src/lib/http.ts
var CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type, X-Request-Id, X-Admin-Password, Accept, *",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer"
};
function buildHeaders(headers = {}, defaults = {}) {
  const merged = new Headers(defaults);
  new Headers(headers).forEach((value, key) => {
    merged.set(key, value);
  });
  return merged;
}
function json(data, init = {}) {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: buildHeaders(init.headers, {
      ...CORS_HEADERS,
      "Content-Type": "application/json; charset=utf-8"
    })
  });
}
function errorResponse(status, code, message) {
  return json(
    {
      error: { code, message }
    },
    { status }
  );
}
function noContent() {
  return new Response(null, {
    status: 204,
    headers: CORS_HEADERS
  });
}
function withCors(response) {
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: buildHeaders(response.headers, CORS_HEADERS)
  });
}

// ../../../.gemini/antigravity/brain/cf2d3203-3520-4742-b236-845637dba62c/scratch/cf-edge-tts/src/handlers/health.ts
function handleHealth() {
  return json({ ok: true });
}

// ../../../.gemini/antigravity/brain/cf2d3203-3520-4742-b236-845637dba62c/scratch/cf-edge-tts/src/lib/sec-ms-gec.ts
var WIN_EPOCH_SECONDS = 11644473600;
var TOKEN_WINDOW_SECONDS = 300;
var SHA256_INITIAL = [
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
];
var SHA256_PREFIX_STATE = [
  4255104674,
  2435071207,
  3192492180,
  3442351626,
  1811967817,
  79508907,
  4272990180,
  66059218
];
var SHA256_PREFIX_SCHEDULE = [
  3945054110,
  358115615,
  2696978146,
  217723578,
  2787307148,
  3520959633,
  3235718560,
  4192668342,
  4039316851,
  1884868174,
  1904797190,
  15051571,
  3529027680,
  1920361828
];
var SHA256_ROUND_CONSTANTS = [
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
];
var SHA256_ROUND_14_ADJUSTMENT = 3386640039;
var SHA256_PREFIX_BLOCK_CONSTANTS = SHA256_ROUND_CONSTANTS.map(
  (constant, index) => index === 14 ? SHA256_ROUND_14_ADJUSTMENT : constant
);
var SHA256_SIGMA0_ADJUSTMENT = 94112640;
var SHA256_SIGMA1_ADJUSTMENT = 758464;
var CS64_COEFFICIENTS = [
  [3895366065, 3005677776],
  [1155409094, 2296378653],
  [1005282748, 693190712],
  [3365689651, 3005795295],
  [2367603217, 3557143765],
  [827258325, 652566332],
  [3911487921, 1618477510],
  [4037392853, 2192753147],
  [101076211, 4199654362],
  [3665427040, 545047652],
  [3201434976, 1010595059],
  [2314848760, 3536931681],
  [905590982, 3137643201],
  [3410617286, 3311559015]
];
var CS64_FACTOR = 2190031155;
var CS64_ADJUSTMENT0 = 4076407578;
var CS64_ADJUSTMENT1 = 186253312;
function rotr(value, bits) {
  return (value >>> bits | value << 32 - bits) >>> 0;
}
function rol16(value) {
  return (value << 16 | value >>> 16) >>> 0;
}
function sigma0(value) {
  return (rotr(value, 7) ^ rotr(value, 18) ^ value >>> 3) >>> 0;
}
function sigma1(value) {
  return (rotr(value, 17) ^ rotr(value, 19) ^ value >>> 10) >>> 0;
}
function expandSchedule(words, firstWord = 16) {
  for (let index = firstWord; index < 64; index += 1) {
    words[index] = sigma1(words[index - 2]) + words[index - 7] + sigma0(words[index - 15]) + words[index - 16] >>> 0;
  }
}
function compress(state, words, firstRound = 0) {
  const constants = firstRound === 14 ? SHA256_PREFIX_BLOCK_CONSTANTS : SHA256_ROUND_CONSTANTS;
  let [a, b, c, d, e, f, g, h] = state;
  for (let index = firstRound; index < 64; index += 1) {
    const t1 = h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + (g ^ e & (f ^ g)) + constants[index] + words[index] >>> 0;
    const t2 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + (a & b | c & (a | b)) >>> 0;
    h = g;
    g = f;
    f = e;
    e = d + t1 >>> 0;
    d = c;
    c = b;
    b = a;
    a = t1 + t2 >>> 0;
  }
  return [a, b, c, d, e, f, g, h];
}
function prefixBlockState(payload) {
  const words = new Array(14).fill(0);
  words.push(payload[0] << 16 | payload[1] << 8 | payload[2]);
  words.push(
    (payload[3] << 24 | payload[4] << 16 | payload[5] << 8 | payload[6]) >>> 0
  );
  for (let index = 16; index < 30; index += 1) {
    let value = SHA256_PREFIX_SCHEDULE[index - 16] + (index === 16 ? (sigma1(words[14]) ^ SHA256_SIGMA1_ADJUSTMENT) >>> 0 : sigma1(words[index - 2]));
    if (index >= 21) {
      value += words[index - 7];
    }
    if (index === 29) {
      value += (sigma0(words[14]) ^ SHA256_SIGMA0_ADJUSTMENT) >>> 0;
    }
    words.push(value >>> 0);
  }
  words.push(
    sigma1(words[28]) + words[23] + sigma0(words[15]) + words[14] + SHA256_ROUND_14_ADJUSTMENT - SHA256_ROUND_CONSTANTS[14] >>> 0
  );
  expandSchedule(words, 31);
  const working = compress(SHA256_PREFIX_STATE, words, 14);
  return SHA256_INITIAL.map((value, index) => value + working[index] >>> 0);
}
function sha256Digest(payload) {
  if (payload.length < 7) {
    throw new Error("Sec-MS-GEC payload must contain at least seven bytes");
  }
  const messageLength = 57 + payload.length;
  const zeroPadding = ((55 - messageLength) % 64 + 64) % 64;
  const tail = new Uint8Array(payload.length - 7 + 1 + zeroPadding + 8);
  tail.set(payload.subarray(7));
  tail[payload.length - 7] = 128;
  const tailView = new DataView(tail.buffer);
  const bitLength = messageLength * 8;
  tailView.setUint32(tail.length - 8, Math.floor(bitLength / 2 ** 32));
  tailView.setUint32(tail.length - 4, bitLength >>> 0);
  let state = prefixBlockState(payload);
  for (let offset = 0; offset < tail.length; offset += 64) {
    const words = [];
    for (let index = 0; index < 16; index += 1) {
      words.push(tailView.getUint32(offset + index * 4));
    }
    expandSchedule(words);
    const working = compress(state, words);
    state = state.map((value, index) => value + working[index] >>> 0);
  }
  const digest = new Uint8Array(32);
  const digestView = new DataView(digest.buffer);
  state.forEach((value, index) => digestView.setUint32(index * 4, value));
  return digest;
}
function cs64Words(payload) {
  const byteLength = Math.ceil((payload.length + 1) / 8) * 8;
  const bytes = new Uint8Array(byteLength);
  bytes.set(payload, 1);
  const view = new DataView(bytes.buffer);
  const words = [];
  for (let offset = 0; offset < byteLength; offset += 4) {
    words.push(view.getUint32(offset, true));
  }
  return words;
}
function cs64Digest(payload, digest) {
  const digestView = new DataView(
    digest.buffer,
    digest.byteOffset,
    digest.byteLength
  );
  const keyA = (digestView.getUint32(0, true) | 1) >>> 0;
  const keyB = (digestView.getUint32(4, true) | 1) >>> 0;
  const factors = [
    Math.imul(keyA, CS64_FACTOR) >>> 0,
    Math.imul(keyB, CS64_FACTOR) >>> 0
  ];
  const terms = CS64_COEFFICIENTS.map(
    ([coefficient], index) => Math.imul(coefficient, factors[index % 2]) >>> 0
  );
  const offsets = CS64_COEFFICIENTS.map(([, offset]) => offset);
  cs64Words(payload).forEach((word, index) => {
    const even = index % 2 === 0;
    let term = Math.imul(word, even ? keyA : keyB);
    let offset = Math.imul(rol16(word), even ? 4010109435 : 3273069531);
    if (index === 0) {
      term += Math.imul(CS64_ADJUSTMENT0, factors[0]);
      offset += CS64_ADJUSTMENT1;
    }
    terms.push(term >>> 0);
    offsets.push(offset >>> 0);
  });
  let swapAcc = 0;
  let swapLast = 0;
  let state = 0;
  let acc = 0;
  for (let index = 0; index < terms.length; index += 2) {
    const x = terms[index];
    const y = terms[index + 1];
    let q = Math.imul(rol16(offsets[index] + x >>> 0), 1995771700) >>> 0;
    swapAcc = swapAcc + Math.imul(rol16(q), 3287280279) + q >>> 0;
    q = Math.imul(rol16(offsets[index + 1] + y >>> 0), 411160124) >>> 0;
    swapLast = Math.imul(rol16(q), 901586633) + q >>> 0;
    swapAcc = swapAcc + swapLast >>> 0;
    state = Math.imul(state, keyA) + x >>> 0;
    state = Math.imul(rol16(state), 3482890513) >>> 0;
    state = Math.imul(rol16(state), 2265471903) >>> 0;
    state = Math.imul(rol16(state), 315537773) >>> 0;
    state = Math.imul(rol16(state), 629022083) >>> 0;
    acc = acc + state >>> 0;
    let t = Math.imul(state, keyB) + y >>> 0;
    t = Math.imul(rol16(t), 2725517045) >>> 0;
    t = Math.imul(rol16(t), 3548616447) >>> 0;
    t = Math.imul(rol16(t), 2090019721) >>> 0;
    state = Math.imul(rol16(t), 3215236969) >>> 0;
    acc = acc + state >>> 0;
  }
  return [(swapLast ^ state) >>> 0, (swapAcc ^ acc) >>> 0];
}
function toHex(bytes) {
  return Array.from(bytes).map((byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase();
}
function hashSecMsGecPayload(payload) {
  const bytes = new TextEncoder().encode(payload);
  const digest = sha256Digest(bytes);
  const checksum = new Uint8Array(8);
  const checksumView = new DataView(checksum.buffer);
  cs64Digest(bytes, digest).forEach(
    (word, index) => checksumView.setUint32(index * 4, word, true)
  );
  return `${toHex(checksum)}-${toHex(digest)}`;
}
function generateSecMsGec(trustedClientToken, unixSeconds = Date.now() / 1e3) {
  let ticks = unixSeconds + WIN_EPOCH_SECONDS;
  ticks -= ticks % TOKEN_WINDOW_SECONDS;
  ticks *= 1e7;
  return hashSecMsGecPayload(`${ticks.toFixed(0)}${trustedClientToken}`);
}

// ../../../.gemini/antigravity/brain/cf2d3203-3520-4742-b236-845637dba62c/scratch/cf-edge-tts/src/lib/tts.ts
var DEFAULT_VOICE = "en-US-AvaMultilingualNeural";
var READALOUD_BASE = "speech.platform.bing.com/consumer/speech/synthesize/readaloud";
var TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
var VOICE_LIST_URL = `https://${READALOUD_BASE}/voices/list?trustedclienttoken=${TRUSTED_CLIENT_TOKEN}`;
var SYNTHESIS_URL = `https://${READALOUD_BASE}/edge/v1`;
var CHROMIUM_FULL_VERSION = "143.0.3650.75";
var CHROMIUM_MAJOR_VERSION = CHROMIUM_FULL_VERSION.split(".")[0];
var SEC_MS_GEC_VERSION = `2-${CHROMIUM_FULL_VERSION}`;
var BASE_HEADERS = {
  "User-Agent": `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROMIUM_MAJOR_VERSION}.0.0.0 Safari/537.36 Edg/${CHROMIUM_MAJOR_VERSION}.0.0.0`,
  "Accept-Language": "en-US,en;q=0.9"
};
var UPGRADE_HEADERS = {
  ...BASE_HEADERS,
  "Accept-Encoding": "gzip, deflate, br, zstd",
  Pragma: "no-cache",
  "Cache-Control": "no-cache",
  "Sec-WebSocket-Version": "13",
  Upgrade: "websocket"
};
var VOICE_HEADERS = {
  ...BASE_HEADERS,
  Authority: "speech.platform.bing.com",
  "Sec-CH-UA": `" Not;A Brand";v="99", "Microsoft Edge";v="${CHROMIUM_MAJOR_VERSION}", "Chromium";v="${CHROMIUM_MAJOR_VERSION}"`,
  "Sec-CH-UA-Mobile": "?0",
  Accept: "*/*",
  "Sec-Fetch-Site": "none",
  "Sec-Fetch-Mode": "cors",
  "Sec-Fetch-Dest": "empty"
};
function defaultRuntime() {
  return {
    fetch: (input, init) => fetch(input, init),
    crypto: globalThis.crypto
  };
}
function normalizeVoiceName(voice) {
  const trimmed = voice.trim();
  const providerMatch = /^([a-z]{2,}-[A-Z]{2,})-([^:]+):.+Neural$/.exec(trimmed);
  if (providerMatch) {
    const [, locale, baseName] = providerMatch;
    return normalizeVoiceName(`${locale}-${baseName}Neural`);
  }
  const shortMatch = /^([a-z]{2,})-([A-Z]{2,})-(.+Neural)$/.exec(trimmed);
  if (!shortMatch) {
    return trimmed;
  }
  const [, lang] = shortMatch;
  let [, , region, name] = shortMatch;
  if (name.includes("-")) {
    const [regionSuffix, ...nameParts] = name.split("-");
    region += `-${regionSuffix}`;
    name = nameParts.join("-");
  }
  return `Microsoft Server Speech Text to Speech Voice (${lang}-${region}, ${name})`;
}
function escapeXml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function removeInvalidXmlCharacters(text) {
  return text.replace(
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g,
    " "
  );
}
function makeConnectionId(runtime) {
  return runtime.crypto.randomUUID().replace(/-/g, "");
}
function makeMuid(runtime) {
  const bytes = new Uint8Array(16);
  runtime.crypto.getRandomValues(bytes);
  return Array.from(bytes).map((byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase();
}
function buildSynthesisUrl(secMsGec, connectionId) {
  const url = new URL(SYNTHESIS_URL);
  url.searchParams.set("TrustedClientToken", TRUSTED_CLIENT_TOKEN);
  url.searchParams.set("Sec-MS-GEC", secMsGec);
  url.searchParams.set("Sec-MS-GEC-Version", SEC_MS_GEC_VERSION);
  url.searchParams.set("ConnectionId", connectionId);
  return url.toString();
}
function buildSpeechConfigMessage() {
  return `X-Timestamp:${timestamp()}\r
Content-Type:application/json; charset=utf-8\r
Path:speech.config\r
\r
{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"true"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}\r
`;
}
function buildSsmlMessage(requestId, voice, text) {
  const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='${voice}'><prosody pitch='+0Hz' rate='+0%' volume='+0%'>${escapeXml(
    removeInvalidXmlCharacters(text)
  )}</prosody></voice></speak>`;
  return `X-RequestId:${requestId}\r
Content-Type:application/ssml+xml\r
X-Timestamp:${timestamp()}Z\r
Path:ssml\r
\r
` + ssml;
}
function timestamp() {
  return (/* @__PURE__ */ new Date()).toISOString().replace(/[-:.]/g, "").slice(0, -1);
}
function parseTextHeaders(message) {
  const separator = message.indexOf("\r\n\r\n");
  const headerText = separator >= 0 ? message.slice(0, separator) : message;
  const headers = {};
  for (const line of headerText.split("\r\n")) {
    const colonIndex = line.indexOf(":");
    if (colonIndex <= 0) {
      continue;
    }
    const key = line.slice(0, colonIndex);
    const value = line.slice(colonIndex + 1).trim();
    headers[key] = value;
  }
  return headers;
}
function parseBinaryAudioFrame(data) {
  if (data.length < 2) {
    throw new Error("binary websocket frame missing header length");
  }
  const headerLength = data[0] << 8 | data[1];
  if (data.length < 2 + headerLength) {
    throw new Error("binary websocket frame truncated");
  }
  const headerText = new TextDecoder().decode(
    data.slice(2, 2 + headerLength)
  );
  const headers = {};
  for (const line of headerText.split("\r\n")) {
    const colonIndex = line.indexOf(":");
    if (colonIndex <= 0) {
      continue;
    }
    const key = line.slice(0, colonIndex);
    const value = line.slice(colonIndex + 1).trim();
    headers[key] = value;
  }
  return {
    headers,
    body: data.slice(2 + headerLength)
  };
}
function toUint8Array(data) {
  if (data instanceof Uint8Array) {
    return data;
  }
  if (data instanceof ArrayBuffer) {
    return new Uint8Array(data);
  }
  if (typeof Blob !== "undefined" && data instanceof Blob) {
    return data.arrayBuffer().then((buffer) => new Uint8Array(buffer));
  }
  return null;
}
function toError(error) {
  if (error instanceof Error) {
    return error;
  }
  if (typeof error === "object" && error !== null && "message" in error && typeof error.message === "string") {
    return new Error(error.message);
  }
  return new Error(String(error));
}
function createReadableAudioStream(socket, text, voice, requestId) {
  let controllerRef = null;
  let audioReceived = false;
  let settled = false;
  const cleanup = () => {
    socket.removeEventListener("message", onMessage);
    socket.removeEventListener("close", onClose);
    socket.removeEventListener("error", onError);
  };
  const finishWithError = (error) => {
    if (settled) {
      return;
    }
    settled = true;
    cleanup();
    controllerRef?.error(toError(error));
  };
  const finish = () => {
    if (settled) {
      return;
    }
    settled = true;
    cleanup();
    controllerRef?.close();
  };
  const onMessage = (event) => {
    if (settled) {
      return;
    }
    const data = event.data;
    if (typeof data === "string") {
      const headers = parseTextHeaders(data);
      const path = headers.Path;
      if (path === "turn.end") {
        try {
          socket.close();
        } catch {
          finish();
        }
        return;
      }
      if (path === "response" || path === "turn.start" || path === "audio.metadata") {
        return;
      }
      finishWithError(new Error(`unexpected websocket text path: ${path}`));
      return;
    }
    const maybeBinary = toUint8Array(data);
    if (!maybeBinary) {
      finishWithError(new Error("unsupported websocket message type"));
      return;
    }
    const handleBinary = (binary) => {
      if (settled) {
        return;
      }
      const { headers, body } = parseBinaryAudioFrame(binary);
      if (headers.Path !== "audio") {
        throw new Error(`unexpected websocket binary path: ${headers.Path}`);
      }
      if (headers["Content-Type"] !== "audio/mpeg") {
        if (body.length === 0) {
          return;
        }
        throw new Error(
          `unexpected websocket binary content type: ${headers["Content-Type"]}`
        );
      }
      audioReceived = true;
      controllerRef?.enqueue(body);
    };
    if (maybeBinary instanceof Promise) {
      maybeBinary.then(handleBinary).catch((error) => {
        finishWithError(error);
      });
      return;
    }
    try {
      handleBinary(maybeBinary);
    } catch (error) {
      finishWithError(error);
    }
  };
  const onClose = () => {
    if (!audioReceived) {
      finishWithError(new Error("no audio received"));
      return;
    }
    finish();
  };
  const onError = (event) => {
    finishWithError(event);
  };
  return new ReadableStream({
    start(controller) {
      controllerRef = controller;
      socket.addEventListener("message", onMessage);
      socket.addEventListener("close", onClose);
      socket.addEventListener("error", onError);
      socket.accept();
      socket.send(buildSpeechConfigMessage());
      socket.send(buildSsmlMessage(requestId, voice, text));
    },
    cancel(reason) {
      cleanup();
      settled = true;
      try {
        socket.close(1e3, typeof reason === "string" ? reason : "cancelled");
      } catch {
      }
    }
  });
}
async function createAudioStream({ text, voice }, runtime = defaultRuntime()) {
  const secMsGec = generateSecMsGec(TRUSTED_CLIENT_TOKEN);
  const connectionId = makeConnectionId(runtime);
  const websocketUrl = buildSynthesisUrl(secMsGec, connectionId);
  const response = await runtime.fetch(websocketUrl, {
    headers: {
      ...UPGRADE_HEADERS,
      Cookie: `muid=${makeMuid(runtime)};`
    }
  });
  if (response.status !== 101 || !response.webSocket) {
    throw new Error(`WebSocket upgrade failed with status ${response.status}`);
  }
  return createReadableAudioStream(
    response.webSocket,
    text,
    normalizeVoiceName(voice ?? DEFAULT_VOICE),
    makeConnectionId(runtime)
  );
}
async function getVoices(runtime = defaultRuntime()) {
  const secMsGec = generateSecMsGec(TRUSTED_CLIENT_TOKEN);
  const url = `${VOICE_LIST_URL}&Sec-MS-GEC=${secMsGec}&Sec-MS-GEC-Version=${SEC_MS_GEC_VERSION}`;
  let response;
  try {
    response = await runtime.fetch(url, {
      headers: VOICE_HEADERS
    });
  } catch (error) {
    throw error;
  }
  if (!response.ok) {
    throw new Error(`Voice list request failed with status ${response.status}`);
  }
  return await response.json();
}

// ../../../.gemini/antigravity/brain/cf2d3203-3520-4742-b236-845637dba62c/scratch/cf-edge-tts/src/handlers/tts.ts
function isJsonContentType(value) {
  const mediaType = value.split(";")[0]?.trim().toLowerCase();
  return mediaType === "application/json";
}
function parseBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new Error("request body must be an object");
  }
  const { text, voice } = body;
  if (typeof text !== "string" || text.trim().length === 0) {
    throw new Error("text is required");
  }
  if (voice !== void 0) {
    if (typeof voice !== "string") {
      throw new Error("voice must be a string");
    }
    if (voice.trim().length === 0) {
      throw new Error("voice must be a non-empty string");
    }
  }
  return {
    text: text.trim(),
    voice: typeof voice === "string" ? voice.trim() : voice
  };
}
async function primeAudioStream(stream) {
  const reader = stream.getReader();
  const firstChunk = await reader.read();
  let firstChunkConsumed = false;
  return new ReadableStream({
    async pull(controller) {
      try {
        if (!firstChunkConsumed) {
          firstChunkConsumed = true;
          if (firstChunk.done) {
            controller.close();
            return;
          }
          controller.enqueue(firstChunk.value);
          return;
        }
        const chunk = await reader.read();
        if (chunk.done) {
          controller.close();
          return;
        }
        controller.enqueue(chunk.value);
      } catch (error) {
        controller.error(error);
      }
    },
    async cancel(reason) {
      await reader.cancel(reason);
    }
  });
}
async function handleTts(request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!isJsonContentType(contentType)) {
    return errorResponse(
      400,
      "INVALID_CONTENT_TYPE",
      "content-type must be application/json"
    );
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return errorResponse(
      400,
      "INVALID_REQUEST",
      "request body must be valid json"
    );
  }
  let parsed;
  try {
    parsed = parseBody(body);
  } catch (error) {
    return errorResponse(
      400,
      "INVALID_REQUEST",
      error instanceof Error ? error.message : "request body must be valid json"
    );
  }
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const stream = await createAudioStream(parsed);
      const primedStream = await primeAudioStream(stream);
      return new Response(primedStream, {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          "Content-Type": "audio/mpeg"
        }
      });
    } catch (error) {
      lastErr = error;
      if (attempt < 2) {
        await new Promise((resolve) => setTimeout(resolve, 350 * (attempt + 1)));
      }
    }
  }
  console.error("tts synthesis failed after 3 attempts", lastErr);
  return errorResponse(502, "TTS_UPSTREAM_ERROR", lastErr instanceof Error ? lastErr.message : "failed to synthesize audio");
}

// ../../../.gemini/antigravity/brain/cf2d3203-3520-4742-b236-845637dba62c/scratch/cf-edge-tts/src/handlers/tts-health.ts
var DEFAULT_PROBES = [
  { voice: "en-US-AvaMultilingualNeural", text: "health check" },
  { voice: "zh-CN-XiaoxiaoNeural", text: "\u5065\u5EB7\u68C0\u67E5" }
];
var PROBE_TIMEOUT_MS = 15e3;
async function runProbe(url, { voice, text }, timeoutMs) {
  const startedAt = Date.now();
  const result = {
    voice,
    ok: false,
    status: 0,
    contentType: "",
    bytes: 0,
    durationMs: 0
  };
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`timed out after ${timeoutMs} ms`)),
      timeoutMs
    );
  });
  try {
    const response = await Promise.race([
      handleTts(
        new Request(new URL("/tts", url), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, voice })
        })
      ),
      timeout
    ]);
    result.status = response.status;
    result.contentType = response.headers.get("content-type") ?? "";
    result.bytes = (await Promise.race([response.arrayBuffer(), timeout])).byteLength;
    result.ok = result.status === 200 && result.contentType.startsWith("audio/mpeg") && result.bytes > 0;
  } catch (error) {
    result.error = error instanceof Error ? error.message : String(error);
  } finally {
    clearTimeout(timer);
  }
  result.durationMs = Date.now() - startedAt;
  if (!result.ok) {
    console.error("tts health probe failed", result);
  }
  return result;
}
async function handleTtsHealth(request, timeoutMs = PROBE_TIMEOUT_MS) {
  const url = new URL(request.url);
  const voice = url.searchParams.get("voice")?.trim();
  const probes = voice ? [{ voice, text: "health check" }] : DEFAULT_PROBES;
  const checks = await Promise.all(
    probes.map((probe) => runProbe(url, probe, timeoutMs))
  );
  const ok = checks.every((check) => check.ok);
  return json(
    { ok, checks },
    {
      status: ok ? 200 : 503,
      headers: { "Cache-Control": "no-store" }
    }
  );
}

// ../../../.gemini/antigravity/brain/cf2d3203-3520-4742-b236-845637dba62c/scratch/cf-edge-tts/src/handlers/voices.ts
async function handleVoices() {
  try {
    const voices = await getVoices();
    return json({ voices });
  } catch (error) {
    console.error("voice list fetch failed", error);
    return errorResponse(502, "TTS_UPSTREAM_ERROR", "failed to fetch voices");
  }
}

// --- Security Helpers (Origin Guard, Rate Limiting, Constant-Time Auth, Anti-Brute-Force) ---
var SEC_RATE_BUCKETS = new Map();
var LIVE_PRESENCE_MAP = new Map();
var LIVE_WINDOW_MS = 5000;

function pruneAndRecordPresence(deviceId, info, leave = false) {
  const now = Date.now();
  for (const [k, v] of LIVE_PRESENCE_MAP) {
    if (!v || (now - v.lastPing) > LIVE_WINDOW_MS) {
      LIVE_PRESENCE_MAP.delete(k);
    }
  }
  const cleanDev = String(deviceId || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
  if (!cleanDev) return now;
  if (leave) {
    LIVE_PRESENCE_MAP.delete(cleanDev);
    return now;
  }
  LIVE_PRESENCE_MAP.set(cleanDev, {
    deviceId: cleanDev,
    isVip: !!(info && info.isVip),
    vipId: String((info && info.vipId) || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80),
    plan: String((info && info.plan) || "").slice(0, 40),
    device: String((info && info.device) || "Browser").slice(0, 80),
    lastPing: now
  });
  return now;
}

function getClientIp(request) {
  return (request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim().slice(0, 64);
}

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(String(text || ""));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function timingSafeEqualText(a, b) {
  const [da, db] = await Promise.all([
    crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(a || ""))),
    crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(b || "")))
  ]);
  const ua = new Uint8Array(da);
  const ub = new Uint8Array(db);
  let diff = ua.length ^ ub.length;
  for (let i = 0; i < ua.length; i++) {
    diff |= ua[i] ^ ub[i];
  }
  return diff === 0;
}

function isAllowedBrowserOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") return true;
  try {
    const u = new URL(origin);
    const h = u.hostname.toLowerCase();
    if (h === "localhost" || h === "127.0.0.1" || h === "[::1]") return true;
    if (h === "chendatola338-arch.github.io") return true;
    if (/^tola-dubber-pro(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(h)) return true;
    if (h.endsWith(".pages.dev") && h.includes("tola")) return true;
    return false;
  } catch {
    return false;
  }
}

function hasUnsafePath(pathname) {
  const lower = String(pathname || "").toLowerCase();
  return lower.includes("..") || lower.includes("\\") || lower.includes("%2e") || lower.includes("%5c") || /[\x00-\x1f]/.test(lower);
}

function checkRateLimit(scope, ip, limit, windowMs) {
  const now = Date.now();
  const key = scope + ":" + ip;
  if (SEC_RATE_BUCKETS.size > 4000) {
    for (const [k, v] of SEC_RATE_BUCKETS) {
      if (now - v.start >= windowMs) SEC_RATE_BUCKETS.delete(k);
    }
  }
  let entry = SEC_RATE_BUCKETS.get(key);
  if (!entry || now - entry.start >= windowMs) {
    entry = { start: now, count: 1 };
    SEC_RATE_BUCKETS.set(key, entry);
    return true;
  }
  entry.count++;
  return entry.count <= limit;
}

// --- Admin Member Tracking & VIP Sync (Cloudflare KV) ---
function getVipKv(env) {
  return (env && (env.VIP_KV || env.KV || env.MEMBERS_KV)) || null;
}

function parseAdminSecret(request) {
  const hdr = request.headers.get("x-admin-password") || "";
  if (hdr) return hdr.trim();
  const auth = request.headers.get("authorization") || "";
  if (auth.toLowerCase().startsWith("bearer ")) return auth.slice(7).trim();
  return "";
}

async function requireAdminAuth(request, env) {
  const expected = env && typeof env.ADMIN_PASSWORD === "string" ? env.ADMIN_PASSWORD.trim() : "";
  if (!expected) {
    return errorResponse(503, "ADMIN_PASSWORD_NOT_SET", "Please set ADMIN_PASSWORD in Cloudflare Worker Variables and Secrets.");
  }

  const kv = getVipKv(env);
  const ip = getClientIp(request);
  const lockKey = kv ? ("sec:admfail:" + (await sha256Hex(ip)).slice(0, 24)) : "";
  const now = Date.now();
  if (kv && lockKey) {
    const lockRec = await kv.get(lockKey, "json").catch(() => null);
    if (lockRec && Number(lockRec.lockedUntil || 0) > now) {
      const waitMin = Math.max(1, Math.ceil((lockRec.lockedUntil - now) / 60000));
      return errorResponse(429, "ADMIN_LOCKED", `Too many failed attempts. Please wait ${waitMin} minute(s).`);
    }
  }

  const provided = parseAdminSecret(request);
  const ok = provided && (await timingSafeEqualText(provided, expected));
  if (!ok) {
    if (kv && lockKey) {
      const prev = await kv.get(lockKey, "json").catch(() => null);
      const count = (prev && (now - Number(prev.firstFailAt || 0)) < 15 * 60 * 1000) ? (Number(prev.count || 0) + 1) : 1;
      const rec = {
        count,
        firstFailAt: (prev && prev.firstFailAt && count > 1) ? prev.firstFailAt : now,
        lockedUntil: count >= 5 ? (now + 15 * 60 * 1000) : 0
      };
      await kv.put(lockKey, JSON.stringify(rec), { expirationTtl: 900 }).catch(() => {});
    }
    return errorResponse(401, "UNAUTHORIZED", "Invalid admin password.");
  }

  if (kv && lockKey) {
    await kv.delete(lockKey).catch(() => {});
  }
  return null;
}

async function listAllKvMetadata(kv, prefix) {
  const items = [];
  let cursor;
  for (let page = 0; page < 50; page++) {
    const res = await kv.list({ prefix, cursor, limit: 1000 });
    if (res && Array.isArray(res.keys)) {
      for (const k of res.keys) {
        if (k && k.metadata) items.push({ key: k.name, ...k.metadata });
      }
    }
    if (!res || res.list_complete || !res.cursor) break;
    cursor = res.cursor;
  }
  return items;
}

async function handleVipSync(request, env) {
  const kv = getVipKv(env);
  if (!kv) {
    return json({ ok: false, skipped: true, code: "KV_NOT_BOUND", serverNow: Date.now() });
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "INVALID_JSON", "Invalid JSON body");
  }

  const now = Date.now();
  const deviceId = String(body?.deviceId || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
  const device = String(body?.device || "Unknown").slice(0, 80);
  const sub = body?.sub && typeof body.sub === "object" ? body.sub : null;

  let responsePayload = { ok: true, serverNow: now };
  let isVipActive = false;
  let vipId = "";
  let plan = "";
  let expiresAt = 0;

  if (sub && sub.tran_id && Number(sub.expires_at) > 0) {
    const cleanId = String(sub.tran_id).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80);
    const validTranFormat = /^(TOLA|PROMO|ADMIN|MASTER)_[a-zA-Z0-9_-]{4,72}$/i.test(cleanId);
    if (cleanId && validTranFormat) {
      vipId = cleanId;
      const vipKey = "vip:" + cleanId;
      const existing = await kv.get(vipKey, "json").catch(() => null);

      if (existing && existing.revoked) {
        responsePayload = { ok: true, revoked: true, serverNow: now };
      } else if (existing && existing.adminUpdatedAt) {
        // Admin adjusted this member's expiration/plan on server — sync it back to client
        isVipActive = Number(existing.expiresAt) > now;
        plan = existing.plan || "";
        expiresAt = Number(existing.expiresAt) || 0;
        responsePayload = { ok: true, overrideSub: existing, serverNow: now };
      } else if (existing) {
        // Never allow client sync to overwrite/extend expiresAt of an existing license record
        isVipActive = Number(existing.expiresAt) > now;
        plan = existing.plan || "";
        expiresAt = Number(existing.expiresAt) || 0;
        if ((now - Number(existing.lastSeen || 0)) >= 3 * 3600 * 1000) {
          const updated = { ...existing, lastSeen: now, device: device || existing.device || "Unknown" };
          await kv.put(vipKey, JSON.stringify(updated), { metadata: updated });
        }
      } else {
        // Cap new synced licenses to max ~1 year (370 days) to block spoofed 99-year expirations
        const maxAllowedExp = now + 370 * 86400000;
        const incExp = Math.min(Number(sub.expires_at), maxAllowedExp);
        const incCreated = Math.min(now, Number(sub.created_at) || now);
        isVipActive = incExp > now;
        plan = String(sub.plan || "").slice(0, 40);
        expiresAt = incExp;

        if (isVipActive) {
          const record = {
            id: cleanId,
            deviceId: deviceId || "",
            plan,
            planTitle: String(sub.plan_title || plan || "VIP").slice(0, 80),
            amount: String(sub.amount || "0.00").slice(0, 16),
            method: String(sub.method || "ABA_PAYWAY_KHQR").slice(0, 40),
            createdAt: incCreated,
            expiresAt: incExp,
            lastSeen: now,
            device,
            revoked: false
          };
          await kv.put(vipKey, JSON.stringify(record), { metadata: record });
        }
      }
    }
  }

  if (deviceId) {
    pruneAndRecordPresence(deviceId, { isVip: isVipActive, vipId, plan, device }, false);
    const seenKey = "seen:" + deviceId;
    const seenMeta = {
      deviceId,
      isVip: isVipActive,
      vipId,
      plan,
      expiresAt,
      lastSeen: now,
      device
    };
    const prevSeen = await kv.get(seenKey).catch(() => null);
    await kv.put(seenKey, "1", {
      metadata: seenMeta,
      expirationTtl: 86400
    });
    if (!prevSeen) {
      const usrKey = "usr:" + deviceId;
      const prevUsr = await kv.get(usrKey, "json").catch(() => null);
      const usrMeta = {
        deviceId,
        device,
        isVip: isVipActive,
        firstSeen: prevUsr?.firstSeen || now,
        lastSeen: now
      };
      await kv.put(usrKey, JSON.stringify(usrMeta), { metadata: usrMeta });
    }
  }

  return json(responsePayload);
}

async function handleAdminMembers(request, env) {
  const authErr = await requireAdminAuth(request, env);
  if (authErr) return authErr;

  const kv = getVipKv(env);
  if (!kv) {
    return errorResponse(503, "KV_NOT_BOUND", "Please bind a Cloudflare KV namespace named VIP_KV in Worker Settings -> Bindings.");
  }

  const now = Date.now();
  const [vipRaw, seenRaw, usrRaw] = await Promise.all([
    listAllKvMetadata(kv, "vip:"),
    listAllKvMetadata(kv, "seen:"),
    listAllKvMetadata(kv, "usr:")
  ]);

  const seenByVipId = new Map();
  const allTimeDevices = new Set();
  const activeVipDeviceIds = new Set();
  const expiredOnlyDeviceIds = new Set();
  const recentDevices = [];
  let onlineNow = 0;

  for (const m of vipRaw) {
    const devKey = m.deviceId || ("vip_only:" + m.id);
    allTimeDevices.add(devKey);
    const exp = Number(m.expiresAt || 0);
    if (!m.revoked && exp > now) {
      activeVipDeviceIds.add(devKey);
    }
  }
  for (const m of vipRaw) {
    const devKey = m.deviceId || ("vip_only:" + m.id);
    if (!activeVipDeviceIds.has(devKey)) {
      expiredOnlyDeviceIds.add(devKey);
    }
  }

  const nonExpiredUsersSet = new Set(activeVipDeviceIds);
  for (const u of usrRaw) {
    if (u.deviceId) {
      allTimeDevices.add(u.deviceId);
      if (!expiredOnlyDeviceIds.has(u.deviceId)) nonExpiredUsersSet.add(u.deviceId);
    }
  }

  const liveIds = new Set();
  for (const [k, v] of LIVE_PRESENCE_MAP) {
    if (!v || (now - v.lastPing) > LIVE_WINDOW_MS) {
      LIVE_PRESENCE_MAP.delete(k);
    } else {
      liveIds.add(k);
    }
  }
  onlineNow = liveIds.size;

  for (const s of seenRaw) {
    if (s.deviceId) {
      allTimeDevices.add(s.deviceId);
      if (!expiredOnlyDeviceIds.has(s.deviceId)) nonExpiredUsersSet.add(s.deviceId);
    }
    const lastSeen = Number(s.lastSeen || 0);
    const liveEntry = s.deviceId ? LIVE_PRESENCE_MAP.get(s.deviceId) : null;
    const isOnline = !!(liveEntry && (now - liveEntry.lastPing) <= LIVE_WINDOW_MS) || ((now - lastSeen) <= LIVE_WINDOW_MS);
    if (isOnline && s.deviceId && !liveIds.has(s.deviceId)) {
      liveIds.add(s.deviceId);
      onlineNow++;
    }
    const effectiveSeen = liveEntry ? Math.max(lastSeen, liveEntry.lastPing) : lastSeen;
    if (s.vipId) {
      const prev = seenByVipId.get(s.vipId) || 0;
      if (effectiveSeen > prev) seenByVipId.set(s.vipId, effectiveSeen);
    }
    recentDevices.push({
      deviceId: s.deviceId || "",
      isVip: !!s.isVip,
      vipId: s.vipId || "",
      plan: s.plan || "",
      expiresAt: Number(s.expiresAt || 0),
      lastSeen: effectiveSeen,
      isOnline,
      device: s.device || "Unknown"
    });
  }

  for (const [devId, liveRec] of LIVE_PRESENCE_MAP) {
    if (!recentDevices.some((d) => d.deviceId === devId)) {
      recentDevices.push({
        deviceId: devId,
        isVip: !!liveRec.isVip,
        vipId: liveRec.vipId || "",
        plan: liveRec.plan || "",
        expiresAt: 0,
        lastSeen: liveRec.lastPing,
        isOnline: true,
        device: liveRec.device || "Browser"
      });
    }
  }

  let activeVipCount = 0;
  let expiringSoonCount = 0;
  let expiredVipCount = 0;
  let revokedCount = 0;
  let paidVipCount = 0;
  let paidActiveCount = 0;
  let paidRevenue = 0;
  const members = [];

  for (const m of vipRaw) {
    allTimeDevices.add(m.deviceId || ("vip_only:" + m.id));
    const exp = Number(m.expiresAt || 0);
    const liveVipRec = m.deviceId ? LIVE_PRESENCE_MAP.get(m.deviceId) : null;
    const seen = Math.max(Number(m.lastSeen || 0), seenByVipId.get(m.id) || 0, liveVipRec ? liveVipRec.lastPing : 0);
    const isOnline = (now - seen) <= LIVE_WINDOW_MS;
    const msLeft = exp - now;
    const daysLeft = msLeft > 0 ? Math.max(1, Math.ceil(msLeft / 86400000)) : 0;
    const hoursLeft = msLeft > 0 ? Math.max(1, Math.ceil(msLeft / 3600000)) : 0;
    const amtNum = Number(m.amount) || 0;
    const isPayway = String(m.method || "").startsWith("ABA_PAYWAY");

    let status = "active";
    if (m.revoked) {
      status = "revoked";
      revokedCount++;
    } else if (msLeft <= 0) {
      status = "expired";
      expiredVipCount++;
    } else {
      activeVipCount++;
      if (daysLeft <= 5) expiringSoonCount++;
    }

    if (isPayway) {
      paidVipCount++;
      paidRevenue += amtNum;
      if (status === "active") paidActiveCount++;
    }

    members.push({
      id: m.id,
      deviceId: m.deviceId || "",
      plan: m.plan || "",
      planTitle: m.planTitle || m.plan || "VIP",
      amount: m.amount || "0.00",
      method: m.method || "",
      createdAt: Number(m.createdAt || 0),
      expiresAt: exp,
      lastSeen: seen,
      isOnline,
      daysLeft,
      hoursLeft,
      status,
      revoked: !!m.revoked,
      device: m.device || "Unknown"
    });
  }

  members.sort((a, b) => {
    const order = { active: 0, expired: 1, revoked: 2 };
    if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
    if (a.status === "active") return a.expiresAt - b.expiresAt;
    return b.lastSeen - a.lastSeen;
  });

  recentDevices.sort((a, b) => b.lastSeen - a.lastSeen);

  return json({
    ok: true,
    serverNow: now,
    stats: {
      onlineNow,
      visitors24h: seenRaw.length,
      allTimeUsers: allTimeDevices.size,
      activeTotalUsers: nonExpiredUsersSet.size,
      activeVipCount,
      expiringSoonCount,
      expiredVipCount,
      revokedCount,
      paidVipCount,
      paidActiveCount,
      paidRevenue: Number(paidRevenue.toFixed(2)),
      totalVipRecords: members.length
    },
    members,
    recentDevices: recentDevices.slice(0, 100)
  });
}

async function handleAdminMemberAction(request, env) {
  const authErr = await requireAdminAuth(request, env);
  if (authErr) return authErr;

  const kv = getVipKv(env);
  if (!kv) {
    return errorResponse(503, "KV_NOT_BOUND", "Please bind a Cloudflare KV namespace named VIP_KV in Worker Settings -> Bindings.");
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "INVALID_JSON", "Invalid JSON body");
  }

  const now = Date.now();
  const action = String(body?.action || "");
  const cleanId = String(body?.id || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80);

  if (action === "create") {
    const days = Math.max(1, Math.min(3650, Number(body?.days) || 30));
    const genId = cleanId || ("ADMIN_" + now);
    const planTitle = String(body?.planTitle || `VIP (${days} ថ្ងៃ)`).slice(0, 80);
    const amount = String(body?.amount || "0.00").slice(0, 16);
    const record = {
      id: genId,
      deviceId: "",
      plan: "admin_grant",
      planTitle,
      amount,
      method: "ADMIN_GRANT",
      createdAt: now,
      expiresAt: now + days * 86400000,
      lastSeen: 0,
      device: String(body?.note || "Created by Admin").slice(0, 80),
      revoked: false,
      adminUpdatedAt: now
    };
    await kv.put("vip:" + genId, JSON.stringify(record), { metadata: record });
    return json({ ok: true, member: record });
  }

  if (!cleanId) return errorResponse(400, "MISSING_ID", "Member ID is required");
  const vipKey = "vip:" + cleanId;

  if (action === "delete") {
    await kv.delete(vipKey);
    return json({ ok: true, deleted: cleanId });
  }

  const cur = await kv.get(vipKey, "json").catch(() => null);
  if (!cur) return errorResponse(404, "NOT_FOUND", "Member record not found");

  if (action === "revoke") {
    cur.revoked = true;
    cur.adminUpdatedAt = now;
  } else if (action === "restore") {
    cur.revoked = false;
    cur.adminUpdatedAt = now;
  } else if (action === "extend") {
    const days = Number(body?.days || 0);
    if (!Number.isFinite(days) || days === 0) {
      return errorResponse(400, "INVALID_DAYS", "Valid non-zero days required");
    }
    const base = days > 0 ? Math.max(now, Number(cur.expiresAt || now)) : Number(cur.expiresAt || now);
    cur.expiresAt = Math.max(0, base + days * 86400000);
    cur.revoked = false;
    cur.adminUpdatedAt = now;
  } else {
    return errorResponse(400, "INVALID_ACTION", "Unsupported action: " + action);
  }

  await kv.put(vipKey, JSON.stringify(cur), { metadata: cur });
  return json({ ok: true, member: cur });
}

async function handleVipLookup(request, env) {
  const kv = getVipKv(env);
  if (!kv) {
    return errorResponse(503, "KV_NOT_BOUND", "KV not bound");
  }
  const url = new URL(request.url);
  const rawId = url.searchParams.get("id") || "";
  const cleanId = String(rawId).trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80);
  if (!cleanId) return errorResponse(400, "MISSING_ID", "Transaction ID is required");

  const rec = await kv.get("vip:" + cleanId, "json").catch(() => null);
  const now = Date.now();
  if (!rec) return errorResponse(404, "NOT_FOUND", "License not found");
  if (rec.revoked) return errorResponse(403, "REVOKED", "This VIP license has been revoked");
  if (Number(rec.expiresAt || 0) <= now) return errorResponse(410, "EXPIRED", "This VIP license has expired");

  return json({
    ok: true,
    serverNow: now,
    sub: {
      active: true,
      plan: rec.plan || "vip",
      plan_title: rec.planTitle || "VIP",
      amount: rec.amount || "0.00",
      tran_id: rec.id,
      created_at: Number(rec.createdAt) || now,
      expires_at: Number(rec.expiresAt),
      method: rec.method || "ABA_PAYWAY_KHQR"
    }
  });
}

async function handleVipPing(request) {
  let body = null;
  try {
    const raw = await request.text();
    if (raw) body = JSON.parse(raw);
  } catch {
    return errorResponse(400, "INVALID_JSON", "Invalid ping payload");
  }
  const now = pruneAndRecordPresence(body?.deviceId, body, !!body?.leave);
  return json({ ok: true, liveWindowMs: LIVE_WINDOW_MS, onlineNow: LIVE_PRESENCE_MAP.size, serverNow: now });
}

// ../../../.gemini/antigravity/brain/cf2d3203-3520-4742-b236-845637dba62c/scratch/cf-edge-tts/src/index.ts
async function routeRequest(request, env) {
  const url = new URL(request.url);
  const { pathname } = url;
  if (hasUnsafePath(pathname)) {
    return errorResponse(400, "INVALID_PATH", "Invalid request path.");
  }
  if (request.method === "OPTIONS") {
    return noContent();
  }

  const clientIp = getClientIp(request);
  const isProtectedBrowserRoute = pathname.startsWith("/api/") || pathname.startsWith("/nisay/") || pathname === "/tts";
  if (isProtectedBrowserRoute && !isAllowedBrowserOrigin(request)) {
    return errorResponse(403, "FORBIDDEN_ORIGIN", "Cross-origin access is restricted.");
  }

  // Real-time 5-second live presence heartbeat (zero KV write cost)
  if (pathname === "/api/vip/ping") {
    if (request.method !== "POST") return errorResponse(405, "METHOD_NOT_ALLOWED", "method not allowed");
    if (!checkRateLimit("vip_ping", clientIp, 120, 60000)) return errorResponse(429, "RATE_LIMITED", "Too many ping requests.");
    return await handleVipPing(request);
  }

  // Member Sync & Admin Dashboard Endpoints (Cloudflare KV)
  if (pathname === "/api/vip/lookup") {
    if (request.method !== "GET") return errorResponse(405, "METHOD_NOT_ALLOWED", "method not allowed");
    if (!checkRateLimit("vip_lookup", clientIp, 20, 60000)) return errorResponse(429, "RATE_LIMITED", "Too many lookup requests. Please wait a minute.");
    return await handleVipLookup(request, env);
  }
  if (pathname === "/api/vip/sync") {
    if (request.method !== "POST") return errorResponse(405, "METHOD_NOT_ALLOWED", "method not allowed");
    if (!checkRateLimit("vip_sync", clientIp, 30, 60000)) return errorResponse(429, "RATE_LIMITED", "Too many sync requests.");
    return await handleVipSync(request, env);
  }
  if (pathname === "/api/admin/members") {
    if (request.method !== "GET") return errorResponse(405, "METHOD_NOT_ALLOWED", "method not allowed");
    if (!checkRateLimit("admin", clientIp, 60, 60000)) return errorResponse(429, "RATE_LIMITED", "Too many requests.");
    return await handleAdminMembers(request, env);
  }
  if (pathname === "/api/admin/member-action") {
    if (request.method !== "POST") return errorResponse(405, "METHOD_NOT_ALLOWED", "method not allowed");
    if (!checkRateLimit("admin", clientIp, 60, 60000)) return errorResponse(429, "RATE_LIMITED", "Too many requests.");
    return await handleAdminMemberAction(request, env);
  }

  // PayWay Proxy for ABA Payment (strictly allowlisted payment endpoints only)
  if (pathname.startsWith("/api/")) {
    const allowedPaywayPaths = ["/api/create-tran", "/api/check-payment-status"];
    if (!allowedPaywayPaths.includes(pathname)) {
      return errorResponse(404, "NOT_FOUND", "PayWay route not found");
    }
    if (!checkRateLimit("payway", clientIp, 45, 60000)) {
      return errorResponse(429, "RATE_LIMITED", "Too many payment verification requests.");
    }
    const targetUrl = "https://payway.jlastore.com" + pathname + url.search;
    const reqHeaders = new Headers(request.headers);
    reqHeaders.delete("cookie");
    reqHeaders.set("Host", "payway.jlastore.com");
    reqHeaders.set("Referer", "https://payway.jlastore.com/");
    reqHeaders.set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36");
    reqHeaders.delete("Origin");
    const body = (request.method !== "GET" && request.method !== "HEAD") ? await request.arrayBuffer() : undefined;
    return await fetch(targetUrl, {
      method: request.method,
      headers: reqHeaders,
      body: body
    });
  }

  // NISAY AI Gateway Proxy (for 4G mobile devices with DNS or carrier blocks)
  if (pathname === "/nisay/ping" || pathname === "/nisay/health") {
    return json({ ok: true, gateway: "nisay-proxy", timestamp: Date.now() });
  }

  if (pathname.startsWith("/nisay/")) {
    const allowedNisayPaths = [
      "/nisay/v1/models",
      "/nisay/v1/usage",
      "/nisay/v1/audio/transcriptions",
      "/nisay/v1/chat/completions",
      "/nisay/v1/translate"
    ];
    if (!allowedNisayPaths.includes(pathname)) {
      return errorResponse(404, "NOT_FOUND", "NISAY proxy route not allowed");
    }
    if (!checkRateLimit("nisay", clientIp, 120, 60000)) {
      return errorResponse(429, "RATE_LIMITED", "Too many AI requests.");
    }
    const targetUrl = "https://api.nisay.store" + pathname.replace(/^\/nisay/, "") + url.search;
    const reqHeaders = new Headers(request.headers);
    reqHeaders.delete("host");
    reqHeaders.delete("origin");
    reqHeaders.delete("referer");
    reqHeaders.delete("cookie");

    // Seamlessly support API key from query param ?key= or ?api_key= (avoids custom header CORS blocks)
    const queryKey = url.searchParams.get("key") || url.searchParams.get("api_key");
    if (queryKey && !reqHeaders.get("authorization")) {
      reqHeaders.set("Authorization", "Bearer " + queryKey);
    }

    try {
      const resp = await fetch(targetUrl, {
        method: request.method,
        headers: reqHeaders,
        body: (request.method !== "GET" && request.method !== "HEAD") ? request.body : undefined
      });
      const respHeaders = new Headers(resp.headers);
      respHeaders.set("Access-Control-Allow-Origin", "*");
      respHeaders.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
      respHeaders.set("Access-Control-Allow-Headers", "Authorization, Content-Type, X-Request-Id, Accept, *");
      return new Response(resp.body, {
        status: resp.status,
        statusText: resp.statusText,
        headers: respHeaders
      });
    } catch (proxyErr) {
      return json({ error: { code: "NISAY_PROXY_ERROR", message: proxyErr.message || String(proxyErr) } }, 502);
    }
  }

  if (pathname === "/ping" || pathname === "/health") {
    return json({ ok: true, voices: ["km-KH-SreymomNeural", "km-KH-PisethNeural"] });
  }
  if (request.method === "OPTIONS") {
    return noContent();
  }
  if (pathname === "/health") {
    if (request.method !== "GET") {
      return errorResponse(405, "METHOD_NOT_ALLOWED", "method not allowed");
    }
    return handleHealth();
  }
  if (pathname === "/health/tts") {
    if (request.method !== "GET") {
      return errorResponse(405, "METHOD_NOT_ALLOWED", "method not allowed");
    }
    return handleTtsHealth(request);
  }
  if (pathname === "/voices") {
    if (request.method !== "GET") {
      return errorResponse(405, "METHOD_NOT_ALLOWED", "method not allowed");
    }
    return handleVoices();
  }
  if (pathname === "/tts") {
    if (request.method !== "POST") {
      return errorResponse(405, "METHOD_NOT_ALLOWED", "method not allowed");
    }
    if (!checkRateLimit("tts", clientIp, 120, 60000)) {
      return errorResponse(429, "RATE_LIMITED", "Too many TTS requests.");
    }
    return handleTts(request);
  }
  return errorResponse(404, "NOT_FOUND", "route not found");
}
var index_default = {
  async fetch(request, env, _ctx) {
    try {
      const response = await routeRequest(request, env);
      return withCors(response);
    } catch {
      return errorResponse(500, "INTERNAL_ERROR", "unexpected internal error");
    }
  }
};
export {
  index_default as default
};
