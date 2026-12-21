REPS SENTINEL UPDATE 38: CHATBOT ERROR FIX
==========================================

WHY THE ERROR CAME
------------------
Google retired the old gemini-2.5-flash model. Since 1 December 2026
it is no longer available, so requests to it return a 404 error.
The error message itself says to use gemini-3.5-flash-lite.

Our Worker already tried the new models first, but the old retired
model was still the last fallback. When the new models failed for a
moment, the old model gave the 404 and the website showed that
technical debug text to the user. That debug text should never be
shown to visitors.

WHAT CHANGED
------------
Website (this zip):
1. AI debug text is no longer shown in chat. Visitors only see a
   clean answer.
2. Anterior / Posterior split now has its own proper answer, even
   in offline fallback mode.

Cloudflare Worker (separate file CLOUDFLARE_WORKER_CODE_V3.js):
1. Retired gemini-2.5 models are removed completely.
2. temperature setting removed. It is deprecated for
   Gemini 3.5 Flash-Lite and can make requests fail.
3. Automatic retry if Google is busy (429 or server error).
4. Chat history is cleaned before sending to Google.

STEP 1: UPDATE THE WORKER (most important)
------------------------------------------
1. Open Cloudflare, Workers and Pages, sentinel-coach.
2. Click Edit code.
3. Select all old code and delete it.
4. Paste the full CLOUDFLARE_WORKER_CODE_V3.js code.
5. Click Deploy.
6. Do not change the GEMINI_API_KEY secret. It stays as it is.
   If a GEMINI_MODEL variable exists with a gemini-2.5 value,
   the new code ignores it automatically.

STEP 2: UPDATE THE WEBSITE
--------------------------
1. Open the zip.
2. Go to the GitHub repo: Reps-Sentinel.
3. Upload index.html, style.css and the images folder. Replace old files.
4. Click Commit changes.
5. Wait 1 to 2 minutes, open the website, press Ctrl+Shift+R.

HOW TO TEST
-----------
1. Sign in and open Sentinel Coach.
2. Ask: what about anterior and posterior split?
3. You should get a proper Anterior / Posterior answer with
   no [AI debug] text.
4. Ask 3 to 4 more questions one by one. All should answer normally.
