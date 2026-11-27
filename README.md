# YOLU website + Voice-to-Content Studio

Files:
- index.html          the whole website (includes the Studio at #studio)
- api/transcribe.js   Vercel function: audio -> text (OpenAI)
- api/generate.js     Vercel function: text -> article, carousel, headline (OpenAI)

## Deploy
1. Upload all three files to your GitHub repository (keep the `api` folder name exactly). Commit.
2. Vercel > your project > Settings > Environment Variables. Add:
   - OPENAI_API_KEY = your key (required, never put it in index.html)
   - OPENAI_MODEL = gpt-4o-mini (optional)
   - OPENAI_TRANSCRIBE_MODEL = gpt-4o-mini-transcribe (optional)
3. Deployments > Redeploy (variables only apply to new deployments).
4. At platform.openai.com set a monthly spend limit, because the Studio is public.
5. Open yourdomain/#studio, record a short note and test.

## Limits (first version)
- 3 MB audio and 2.5 minutes, because Vercel functions accept about 4.5 MB per request.
- Nothing is stored. Supabase is not used yet; it is only needed for larger files or saved projects.
- Video is created in the visitor's browser (MP4 where supported, otherwise WebM). Creatomate MP4 export is not connected.
- Prices: edit the USD numbers in the S, PACKS and MONTHLY lists; CONFIG holds UK factor and fallback exchange rates.
- 3D hero: loads Three.js r128 from cdnjs; falls back to the flat icon if WebGL is unavailable.
- Canva: the carousel templates are data (TPL, canvaPayload in index.html), ready for a future /api/canva function.
