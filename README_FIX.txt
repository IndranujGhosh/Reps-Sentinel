REPS SENTINEL UPDATE 32 - REAL AI FIX
======================================

Problem: purono model gemini-2.5-flash-lite notun API key te kaj kore na.
Fix: notun model gemini-3.5-flash-lite + backup model.

STEP A: CLOUDFLARE CODE UPDATE
1. Cloudflare > sentinel-coach > Edit code.
2. Ctrl+A > Delete.
3. CLOUDFLARE_WORKER_CODE_V2.js er sob code paste koro.
4. Deploy.
(Secret abar bosate hobe na, GEMINI_API_KEY ager tai thakbe.)

STEP B: WEBSITE UPDATE
1. index.html, style.css, images folder GitHub e drag > Commit.
2. 2 minute wait > Ctrl+Shift+R.
3. Sentinel Coach e "hyrox training" likhe test koro.

Jodi ekhono fallback ashe, chat e [AI debug: ...] lekha dekhabe.
Setar screenshot pathao, exact karon bujhe fix korbo.
